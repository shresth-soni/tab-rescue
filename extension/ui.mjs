export const $ = id => document.getElementById(id)
export const demo = location.protocol !== 'chrome-extension:'
$('mode').textContent = demo ? 'Interactive demo · Sample data only' : 'Local processing'
$('get').hidden = !demo
export function node(type, text, cls) {
  const el = document.createElement(type)
  if (text != null) el.textContent = text
  if (cls) el.className = cls
  return el
}
export function status(message='',error=false) {
  $('status').textContent = message
  $('status').classList.toggle('error',error)
}
export function download(filename,data,type) {
  const url = URL.createObjectURL(new Blob([data],{type}))
  const a = node('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
export async function incoming() {
  if (demo) return null
  const id = location.hash.slice(1)
  const item = (await chrome.storage.session.get(id))[id]
  await chrome.storage.session.remove(id)
  return item
}
export async function send(payload) {
  const response = await chrome.runtime.sendMessage(payload)
  if (!response?.ok) throw Error(response?.error || 'Please reopen the extension and try again.')
  return response.value
}
export function guard(fn) {
  return async (...args) => {
    try { await fn(...args) }
    catch (e) { status(e.message,true) }
  }
}
