import json
import subprocess
import sys
import tempfile
import unittest
from http.client import HTTPConnection
from app import validate


class Validation(unittest.TestCase):
    def test_normalization(self):
        self.assertEqual(validate(dict(title=' 燈 ',tags=['書','書 '],due_date='2028-02-29')),
                         dict(title='燈',tags=['書'],done=False,priority='中',category='',due_date='2028-02-29'))

    def test_invalid(self):
        for key, value in [('title',' '),('due_date','2027-02-29'),('tags','a'),
                           ('priority','超高'),('done',1),('id',3)]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                validate({'title':'燈',key:value})


class API(unittest.TestCase):
    def start(self):
        self.proc = subprocess.Popen([sys.executable,'app.py','--db',self.path,'--port','0'], stdout=subprocess.PIPE)
        self.addCleanup(self.proc.stdout.close)
        self.addCleanup(self.proc.wait)
        self.addCleanup(self.proc.terminate)
        self.host = self.proc.stdout.readline().decode().strip().removeprefix('http://')

    def request(self, method='GET', path='/tasks', code=200, data=None, **headers):
        conn = HTTPConnection(self.host, timeout=3)
        self.addCleanup(conn.close)
        conn.request(method,path,json.dumps(data),{'Content-Type':'application/json',**headers})
        response = conn.getresponse()
        self.assertEqual(response.status, code)
        return json.load(response)

    def test_restart(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.path = tmp+'/test.sqlite'
            self.start()
            self.assertEqual(self.request(), [])
            self.request('POST',code=403,data={'title':'錯'},Origin='https://example.invalid')
            data = dict(title='任務',category='家',tags=['甲'],priority='低',done=False,due_date=None)
            key = self.request('POST',code=201,data=data)
            path = f'/tasks/{key}'
            data.update(done=True,due_date='2030-01-01')
            self.request('PUT',path,data=data)
            self.request('PUT',path,400,dict(data,title=' '))
            self.request('PUT',path,400,dict(data,due_date='2027-02-29'))
            self.proc.terminate()
            self.proc.wait()
            self.start()
            self.assertEqual(self.request(), [dict(data,id=key)])
            self.request('DELETE',path)
            self.request('DELETE',path,404)
            self.assertEqual(self.request(), [])
