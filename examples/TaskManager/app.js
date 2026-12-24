const $ = s => document.querySelector(s)
const dialog = $('dialog'), editor = $('#editor'), filters = $('#filters')
let tasks = [], editing, busy = false

function options(selector, values) {
  const select = $(selector), old = select.value
  select.replaceChildren(new Option('全部', ''))
  for (const value of new Set(values.filter(Boolean))) select.add(new Option(value, value))
  select.value = values.includes(old) ? old : ''
}

function matchesDue(task, filter, today) {
  const date = task.due_date
  switch (filter) {
    case '逾期': return !task.done && date !== null && date < today
    case '今天': return date === today
    case '未來': return date !== null && date > today
    case '無日期': return date === null
    default: return true
  }
}

let midnightTimer
function render() {
  const due = $('#due').value
  const now = new Date()
  const pad = n => String(n).padStart(2,'0')
  const today = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`
  clearTimeout(midnightTimer)
  if (due) midnightTimer = setTimeout(render, now.setHours(24,0,0,0) - Date.now())
  const keyword = $('#query').value.trim().toLowerCase()
  const rows = tasks.filter(t =>
    matchesDue(t, due, today) &&
    (!$('#state').value || String(t.done) === $('#state').value) &&
    (!$('#group').value || t.category === $('#group').value) &&
    (!$('#tag').value || t.tags.includes($('#tag').value)) &&
    (!$('#rank').value || t.priority === $('#rank').value) &&
    [t.title,t.category,...t.tags].some(s => s.toLowerCase().includes(keyword)))
  $('#status').textContent = rows.length ? `顯示 ${rows.length} / ${tasks.length} 件` :
    tasks.length ? '沒有符合的任務，試試清除篩選。' : '尚無任務，新增第一件吧！'
  $('#list').replaceChildren(...rows.map(row))
}

function row(task) {
  const {id, ...data} = task
  const article = document.createElement('article')
  article.dataset.rank = data.priority
  const info = document.createElement('div')
  const title = document.createElement(data.done ? 'del' : 'b')
  title.textContent = data.title
  const meta = document.createElement('small')
  meta.textContent = [`${data.priority}優先`, data.category, ...data.tags.map(t=>'#'+t), data.due_date].filter(Boolean).join(' · ')
  info.append(title, meta)
  article.append(info)
  function action(label, fn) {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = fn
    article.append(button)
  }
  action(data.done ? '復原' : '完成', () => save(id, {...data,done:!data.done}))
  action('編輯', () => openEditor(task))
  action('刪除', () => { if (confirm(`確定刪除「${data.title}」？`)) save(id) })
  return article
}

function openEditor(task) {
  if (busy) return
  editing = task
  editor.reset()
  $('[role=alert]').textContent = ''
  $('h2').textContent = task ? '編輯任務' : '新增任務'
  if (task) for (const field of editor.elements) {
    if (field.name) field.value = field.name === 'tags' ? task.tags.join(', ') : task[field.name] ?? ''
  }
  dialog.showModal()
}

async function load() {
  const response = await fetch('/tasks')
  if (!response.ok) throw Error('讀取失敗，請重新整理')
  tasks = await response.json()
  options('#group', tasks.map(t=>t.category))
  options('#tag', tasks.flatMap(t=>t.tags))
  render()
}

async function save(id, data) {
  if (busy) return
  busy = true
  try {
    const response = await fetch(id ? `/tasks/${id}` : '/tasks', {
      method: !data ? 'DELETE' : id ? 'PUT' : 'POST',
      headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
    })
    if (!response.ok) throw Error(await response.json())
    if (dialog.open) { dialog.close(); filters.reset() }
    await load()
  } catch (e) {
    $(dialog.open ? '[role=alert]' : '#status').textContent = '請檢查資料或連線：'+e.message
  } finally { busy = false }
}

$('#add').onclick = () => openEditor()
$('#cancel').onclick = () => dialog.close()
editor.onsubmit = event => {
  event.preventDefault()
  const data = Object.fromEntries(new FormData(editor))
  data.tags = data.tags.split(/[,，]/).map(t=>t.trim()).filter(Boolean)
  data.due_date ||= null
  data.done = editing?.done ?? false
  save(editing?.id, data)
}
$('#undated').onclick = () => {
  $('#state').value = 'false'
  $('#due').value = '無日期'
  render()
}
filters.oninput = render
filters.onsubmit = event => event.preventDefault()
filters.onreset = () => setTimeout(render, 0)
load().catch(() => $('#status').textContent = '讀取失敗，請重新整理')
