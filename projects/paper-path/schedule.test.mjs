import test from 'node:test'
import assert from 'node:assert/strict'
import {example,checks,partition,readCSV,writeCSV,ordered,readable} from './schedule.mjs'
test('the sample is complete in both languages and renders a date across time zones',()=>{
 assert.deepEqual(checks(example()),[])
 assert.equal(readable('2027-01-09','en'),'January 9')
 assert.equal(readable('2027-01-09','es'),'9 de enero')
})
test('an untranslated room is flagged even when its title is complete',()=>{
 const d=example();d.rows[1].place_es='  '
 assert.deepEqual(checks(d).map(x=>[x.i,x.k]),[[1,'place_es']])
 d.langs='en';assert.equal(checks(d).length,0)
 d.rows[0].time='24:53';assert.equal(checks(d)[0].k,'time')
})
test('quoted multilingual CSV survives commas, quotes, accents, BOM and reordered columns',()=>{
 const r=example().rows;r[0].en='Learn "tools", part 1'
 assert.deepEqual(readCSV('\uFEFF'+writeCSV(r)),r)
 assert.deepEqual(readCSV('es,en,time,place,place_es\nHola,Hey,00:00,Yard,Patio'),[{time:'00:00',en:'Hey',es:'Hola',place:'Yard',place_es:'Patio'}])
})
test('malformed files do not silently discard events',()=>{
 for(const text of ['','en,time,es,place,place\n1,2,3,4,5','time,en,es,place,place_es\n15:73,a,b,c,d','time,en,es,place,place_es\n10:00,"a,b,c,d','time,en,es,place,place_es\n10:00,a,b,c'])assert.throws(()=>readCSV(text))
 assert.throws(()=>readCSV(writeCSV(Array(41).fill(example().rows[0]))))
})
test('spreadsheet export quotes formula-like user text',()=>{
 const r=example().rows;r[1].place='=2+2'
 assert.ok(writeCSV(r).includes("'=2+2"))
})
test('stable schedule order preserves source indices',()=>{
 const r=example().rows;r[0].time='14:00';r[1].time='13:00'
 assert.deepEqual(ordered(r).map(x=>x.index),[1,2,0]);assert.equal(r[0].time,'14:00')
})
test('a line never splits across pages and exact fits need no extra sheet',()=>{
 for(let n=1;n<=40;n++){
  const rows=Array.from({length:n},(_,index)=>({index,px:40+(index*33)%114}))
  const pages=partition(rows,300)
  assert.deepEqual(pages.flat(),rows.map(x=>x.index))
  for(const p of pages)assert.ok(p.reduce((h,i)=>h+rows[i].px,0)<=300)
 }
 assert.deepEqual(partition([{index:1,px:10},{index:2,px:10}],20),[[1,2]])
})
