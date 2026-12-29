import {$,node,demo,guard,status,send,download} from './ui.mjs'
import {add,validate,html} from './core.mjs'

const sample=(title,host,key,color,group)=>({title,url:'https://'+host+'/',pinned:!key,
  group:key?{key,color,title:group,collapsed:false}:null})
const example=[
  [sample('GitHub','github.com'),sample('MDN Web Docs','developer.mozilla.org',1,'blue','Development'),
   sample('Web platform features','web.dev',1,'blue','Development')],
  [sample('The British Museum','www.britishmuseum.org',2,'green','London'),
   sample('Transport for London','tfl.gov.uk',2,'green','London')]]
let records=demo?add(add([],example,'Friday research'),[example[0]]):[]
let selected, current
const title=r=>r.name || 'Automatic snapshot'
function draw() {
  const q=$('search').value.trim().toLowerCase()
  const found=records.filter(r=>title(r).toLowerCase().includes(q) ||
    r.windows.flat().some(t=>(t.title+' '+t.url+' '+(t.group?.title||'')).toLowerCase().includes(q)))
  current=found.find(r=>r.id===selected) || found[0]
  const list=$('timeline'),detail=$('detail')
  list.replaceChildren()
  detail.replaceChildren()
  $('options').hidden=!current
  if (!current) {
    detail.append(node('p',q?'No sessions match this search.':'Open a web page and save a session, or import a JSON backup.','empty'))
    return
  }
  for (const r of found) {
    const b=node('button',title(r),r===current?'active':'')
    b.append(node('small',new Date(r.date).toLocaleString()),node('small',r.windows.flat().length+' tabs'))
    b.onclick=()=>{selected=r.id;draw()}
    list.append(b)
  }
  const top=node('div',null,'bar')
  const toggle=node('button','Select none')
  top.append(node('h2',title(current)),toggle)
  detail.append(top)
  const inputs=[]
  function update() {
    const n=inputs.filter(e=>e.checked).length
    $('restore').disabled=!n
    $('restore').textContent='Restore '+n+(n===1?' tab':' tabs')
    toggle.textContent=n===inputs.length?'Select none':'Select all'
  }
  toggle.onclick=()=>{const state=!inputs.every(e=>e.checked);inputs.forEach(e=>e.checked=state);update()}
  current.windows.forEach((w,i)=>{
    detail.append(node('h3','Window '+(i+1)))
    for (const t of w) {
      const label=node('label')
      const box=node('input')
      box.type='checkbox'
      box.checked=true
      box.onchange=update
      inputs.push(box)
      const name=node('span',t.title || t.url)
      name.append(node('small',t.url))
      label.append(box,name)
      if (t.group || t.pinned) {
        const mark=node('em',t.pinned?'Pinned':t.group.title || 'Group')
        mark.style.borderColor=t.group?.color || 'gray'
        label.append(mark)
      }
      detail.append(label)
    }
  })
  update()
  $('restore').onclick=guard(async()=>{
    let idx=0
    const windows=current.windows.map(w=>w.filter(()=>inputs[idx++].checked)).filter(w=>w.length)
    const count=windows.flat().length
    if (demo) return status('Preview only. '+count+' tabs would open in '+windows.length+' new window(s).')
    if (!confirm('Open '+count+' tabs in '+windows.length+' new window(s)? Existing windows will stay open.')) return
    $('restore').disabled=true
    try {
      for (const w of windows) await restoreWindow(w)
      status('Restored '+count+' tabs in new windows.')
    } catch(e) { status('Some tabs may have opened. Check the new windows. '+e.message,true) }
    finally {update()}
  })
}
export async function restoreWindow(tabs) {
  const win=await chrome.windows.create({url:tabs[0].url,focused:false})
  const grouped=new Map()
  for (const [i,t] of tabs.entries()) {
    const tab=i ? await chrome.tabs.create({windowId:win.id,url:t.url,active:false,pinned:t.pinned}) : win.tabs[0]
    if (!i && t.pinned) await chrome.tabs.update(tab.id,{pinned:true})
    if (t.group) {
      if (!grouped.has(t.group.key)) grouped.set(t.group.key,{group:t.group,ids:[]})
      grouped.get(t.group.key).ids.push(tab.id)
    }
  }
  for (const {group,ids} of grouped.values()) {
    const id=await chrome.tabs.group({tabIds:ids,createProperties:{windowId:win.id}})
    await chrome.tabGroups.update(id,{title:group.title,color:group.color,collapsed:group.collapsed})
  }
}
async function refresh(){
  if (!demo) {
    records=(await chrome.storage.local.get('records')).records || []
    if (await chrome.action.getBadgeText({})) status('A snapshot could not be saved. Check available storage and export important sessions.',true)
  }
  draw()
}
async function change(msg) {
  if (demo) records=msg.kind==='remove'?records.filter(r=>r.id!==msg.id):add(records,msg.windows || example,msg.name)
  else await send(msg)
  selected=null
  $('search').value=''
  await refresh()
  status(msg.kind==='remove'?'Session removed.':'Session saved.')
}
$('save').onclick=guard(async()=>{
  const name=prompt('Name this session','Saved session')
  if (name?.trim()) await change({kind:'save',name:name.trim()})
})
$('remove').onclick=guard(async()=>{
  if(confirm('Delete this snapshot? This cannot be undone.')) await change({kind:'remove',id:current.id})
})
$('search').oninput=draw
$('json').onclick=()=>download('tab-rescue.json',JSON.stringify({version:1,windows:current.windows},null,2),'application/json')
$('html').onclick=()=>download('tab-rescue.html',html(current.windows),'text/html')
$('import').onclick=()=>$('file').click()
$('file').onchange=guard(async()=>{
  const f=$('file').files[0]
  $('file').value=''
  if (!f || f.size>20000000) throw Error('Choose a Tab Rescue JSON file smaller than 20 MB.')
  const data=JSON.parse(await f.text())
  if (data.version!==1) throw Error('Unsupported backup version.')
  await change({kind:'import',name:'Imported session',windows:validate(data.windows)})
})
guard(refresh)()
