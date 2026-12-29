import {capture,add,validate} from './core.mjs'

let tail = Promise.resolve()
function queue(fn) {
  const result=tail.then(fn)
  tail=result.catch(async()=>chrome.action.setBadgeText({text:'!'}))
  return result
}
async function update({kind,name,windows,id}) {
  const {records=[]}=await chrome.storage.local.get('records')
  let next
  if (kind==='remove') next=records.filter(r=>r.id!==id)
  else {
    const data=kind==='import' ? validate(windows) : capture(
      await chrome.windows.getAll({populate:true}),await chrome.tabGroups.query({}))
    if (!data.length && kind==='save') throw Error('Open an HTTP or HTTPS tab first.')
    next=add(records,data,name?.trim().slice(0,100))
  }
  if (next!==records) {
    // Keep named sessions intact when the storage quota is near.
    while (new Blob([JSON.stringify(next)]).size > 9900000) {
      const index=next.findLastIndex(r=>!r.name)
      if (index<=0) throw Error('Storage full. Export and remove a saved session to free space.')
      next.splice(index,1)
    }
    await chrome.storage.local.set({records:next})
  }
  await chrome.action.setBadgeText({text:''})
}
function snapshot(){return queue(()=>update({kind:'auto'}))}
function soon(){chrome.alarms.create('settled',{delayInMinutes:0.5})}
function init(){
  chrome.alarms.create('periodic',{periodInMinutes:5})
  snapshot()
}
chrome.runtime.onInstalled.addListener(init)
chrome.runtime.onStartup.addListener(init)
chrome.alarms.onAlarm.addListener(snapshot)
for (const event of [chrome.tabs.onCreated,chrome.tabs.onRemoved,chrome.tabs.onMoved,chrome.tabs.onAttached,
  chrome.tabGroups.onCreated,chrome.tabGroups.onUpdated,chrome.tabGroups.onRemoved]) event.addListener(soon)
chrome.tabs.onUpdated.addListener((id,change)=>{
  if ('url' in change || 'pinned' in change || 'groupId' in change) soon()
})
chrome.action.onClicked.addListener(async()=>{
  await snapshot().catch(()=>{})
  await chrome.tabs.create({url:chrome.runtime.getURL('index.html')})
})
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if (sender.id!==chrome.runtime.id) return
  queue(()=>update(msg)).then(()=>reply({ok:true}),e=>reply({error:e.message}))
  return true
})
