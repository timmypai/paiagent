import argparse
import json
import re
import sqlite3
from contextlib import closing
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).parent
API = '/tasks'
ASSETS = {'/': ('index.html', 'text/html'), '/app.js': ('app.js', 'text/javascript'),
          '/style.css': ('style.css', 'text/css')}


def validate(data):
    if not isinstance(data, dict) or data.keys() - {'title','category','tags','priority','due_date','done'}:
        raise ValueError
    def text(value):
        if not isinstance(value, str) or any(c in value for c in '\r\n\0'):
            raise ValueError
        value.encode()
        return value.strip()
    title = text(data.get('title'))
    priority = data.get('priority', '中')
    done = data.get('done', False)
    tags = data.get('tags', [])
    due = data.get('due_date')
    if not title or priority not in ('高','中','低') or type(done) is not bool or not isinstance(tags, list):
        raise ValueError
    if due is not None and (not isinstance(due, str) or date.fromisoformat(due).isoformat() != due):
        raise ValueError
    tags = list(dict.fromkeys(map(text, tags)))
    if any(not t or ',' in t or '，' in t for t in tags):
        raise ValueError
    return dict(title=title, category=text(data.get('category','')), tags=tags,
                priority=priority, done=done, due_date=due)


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, value, mime='application/json'):
        body = value if isinstance(value, bytes) else json.dumps(value).encode()
        self.send_response(code)
        self.send_header('Content-Type', mime+'; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(body)

    def handle_request(self):
        host = f'127.0.0.1:{self.server.server_port}'
        if self.headers.get('Host') != host or self.headers.get('Origin', 'http://'+host) != 'http://'+host:
            return self.reply(403, '僅限本機')
        if self.command == 'GET' and self.path in ASSETS:
            name, mime = ASSETS[self.path]
            return self.reply(200, (ROOT/name).read_bytes(), mime)
        match = re.fullmatch('/tasks/([1-9][0-9]{0,17})', self.path)
        if not (match if self.command in ('PUT','DELETE') else self.path == API):
            return self.reply(404, '找不到路徑')
        try:
            if self.command in ('POST','PUT'):
                size = int(self.headers.get('Content-Length','0'))
                if not 0 < size <= 65536 or self.headers.get_content_type() != 'application/json':
                    raise ValueError
                payload = json.dumps(validate(json.loads(self.rfile.read(size))))
            with closing(sqlite3.connect(self.server.db)) as db, db:
                if self.command == 'GET':
                    rows = db.execute('SELECT id, body FROM tasks ORDER BY id DESC')
                    result = [dict(id=i, **json.loads(body)) for i, body in rows]
                elif self.command == 'POST':
                    result = db.execute('INSERT INTO tasks(body) VALUES (?)', (payload,)).lastrowid
                else:
                    key = int(match[1])
                    if self.command == 'PUT':
                        result = db.execute('UPDATE tasks SET body=? WHERE id=?', (payload,key)).rowcount
                    else:
                        result = db.execute('DELETE FROM tasks WHERE id=?', (key,)).rowcount
                    if not result:
                        return self.reply(404, '任務不存在，請重新整理')
        except (ValueError, RecursionError):
            return self.reply(400, '請確認標題、日期和欄位格式，內容上限 64 KiB')
        except sqlite3.Error:
            return self.reply(503, '資料庫無法存取')
        self.reply(201 if self.command == 'POST' else 200, result)

    do_GET = do_POST = do_PUT = do_DELETE = handle_request


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--db', default='tasks.sqlite')
    parser.add_argument('--port', type=int, default=8765)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', args.port), Handler) as server:
        server.db = args.db
        with closing(sqlite3.connect(args.db)) as db:
            db.execute('CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL)')
        print(f'http://127.0.0.1:{server.server_port}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
