export const colors = ['grey','blue','red','yellow','green','pink','purple','cyan','orange']
export function web(url) {
  try { return ['http:','https:'].includes(new URL(url).protocol) } catch { return false }
}
export function capture(windows, groups) {
  return windows.filter(w=>!w.incognito && w.type==='normal').map(w=>
    w.tabs.filter(t=>web(t.pendingUrl || t.url)).map(t=>{
      const g = groups.find(g=>g.id===t.groupId)
      return {url:t.pendingUrl || t.url,title:t.title || '',pinned:t.pinned,
        group:g ? {key:g.id,title:g.title || '',color:g.color,collapsed:g.collapsed} : null}
    })
  ).filter(w=>w.length)
}
export function validate(value) {
  if (!Array.isArray(value) || !value.length) throw Error('No windows to restore.')
  return value.map(w=>{
    if (!Array.isArray(w) || !w.length) throw Error('Invalid window.')
    return w.map(t=>{
      if (!web(t?.url) || typeof t.title!=='string') throw Error('Only HTTP and HTTPS bookmarks can be imported.')
      const g=t.group
      if (g && (!Number.isInteger(g.key) || !colors.includes(g.color) || typeof g.title!=='string' || t.pinned))
        throw Error('Invalid group.')
      return {url:t.url,title:t.title,pinned:!!t.pinned,
        group:g ? {key:g.key,title:g.title.slice(0,200),color:g.color,collapsed:!!g.collapsed} : null}
    })
  })
}
export function add(records,windows,name='') {
  if (!windows.length) return records
  if (!name && JSON.stringify(records.find(r=>!r.name)?.windows)===JSON.stringify(windows)) return records
  let count=0
  return [{id:crypto.randomUUID(),date:Date.now(),name,windows},...records].filter(r=>r.name || ++count<=50)
}
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function html(windows) {
  return '<!doctype html><meta charset="utf-8"><title>Tab Rescue</title>'+windows.map((tabs,i)=>
    '<h2>Window '+(i+1)+'</h2>'+tabs.map(t=>'<p>'+escape(t.group?.title || '')+
    ' <a rel="noreferrer" href="'+escape(t.url)+'">'+escape(t.title || t.url)+'</a></p>').join('')).join('')
}
