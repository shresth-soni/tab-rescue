import test from 'node:test'
import assert from 'node:assert/strict'
import {capture,add,validate,html} from '../extension/core.mjs'
test('only normal web tabs are saved and URLs must be safe to open',()=>{
  const w={type:'normal',tabs:[{url:'chrome://settings'},{url:'https://example.org/',title:'<script>',groupId:7}]}
  const rows=capture([w,{...w,incognito:true}],[{id:7,color:'cyan',title:'Work'}])
  assert.equal(rows.flat().length,1)
  assert.equal(validate(rows)[0][0].group.title,'Work')
  assert.ok(!html(rows).includes('<script>'))
  assert.throws(()=>validate([[{url:'javascript:void(0)',title:'x'}]]))
})
test('50 automatic records plus saved sessions, no consecutive duplicates',()=>{
  let records=add([],[[1]],'Keep')
  for (let i=0;i<60;i++) records=add(records,[[i]])
  assert.equal(records.length,51)
  assert.equal(records.at(-1).name,'Keep')
  assert.equal(add(records,[[59]]),records)
})
