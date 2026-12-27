import {example,ordered,readCSV,writeCSV,readable,checks,languages,partition} from './schedule.mjs'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const el=(name,cls='',text='')=>Object.assign(document.createElement(name),{className:cls,textContent:text})
const svg=(viewBox,body)=>'<svg viewBox="'+viewBox+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">'+body+'</svg>'
const chevron=svg('0 0 24 24','<path d="m5 9 7 7 7-7"/>')
const sunrise=svg('0 0 170 74','<path d="M52 74a33 31 0 0 1 66 0Z" fill="currentColor"/>'+Array.from({length:11},(_,i)=>'<path transform="rotate('+(i-5)*16+' 85 74)" d="M85 30V6" stroke-linecap="round" stroke-width="6"/>').join(''))
const data=example()
let editing=0,mode='schedule',page=0,pages=[],issues=[],fileRows=null,toast
const notify=msg=>{
 const box=$('#notice');box.textContent=msg;box.hidden=false
 clearTimeout(toast);toast=setTimeout(()=>box.hidden=true,3500)
}
const act=(text,fn,cls='')=>{
 const b=el('button',cls,text);b.type='button';b.onclick=fn;return b
}
function input(obj,k,label,type='text',limit=80){
 const l=el('label','',label),i=el('input')
 i.type=type;i.maxLength=limit;i.value=obj[k];i.id='field-'+k
 if(k==='es'||k.endsWith('_es'))i.lang='es'
 i.oninput=()=>{
  obj[k]=i.value
  if(mode==='schedule'){
   const row=$('.open .rowHead')
   row.querySelector('time').textContent=obj.time||'—'
   row.querySelector('span').textContent=obj.en||obj.es||'Untitled'
  }
  if(k==='es'||k==='en'||k.startsWith('place')||k==='time')sync(editing,k==='es'||k==='place_es'?'es':k==='en'||k==='place'?'en':null)
  else sync()
 }
 l.append(i);return l
}
function choice(key,label,list){
 const l=el('label','',label),s=el('select');s.id='field-'+key
 for(const [value,name] of list)s.add(new Option(name,value,false,value===data[key]))
 s.onchange=()=>{data[key]=key==='size'?Number(s.value):s.value;page=0;sync()}
 l.append(s);return l
}
function tab(name,scroll=false){
 mode=name;renderPanel();sync()
 $('aside').scrollTop=0
 if(scroll&&innerWidth<=870)$('main').scrollIntoView()
}
function exportCSV(rows,name){
 const a=el('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',writeCSV(rows)],{type:'text/csv;charset=utf-8'}));a.download=name+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function renderPanel(){
 for(const button of all('nav button'))button.setAttribute('aria-pressed',String(button.id===mode))
 const panel=$('#panel');panel.replaceChildren()
 const add=(...nodes)=>panel.append(...nodes)
 if(mode==='schedule'){
  add(el('h2','',data.heading||'Your schedule'),el('p','lead','Enter the details in both languages.'))
  const list=el('div','list');add(list)
  data.rows.forEach((r,i)=>{
   const row=el('section','row'+(i===editing?' open':''))
   const head=act('',()=>{
    editing=i===editing?-1:i;renderPanel();sync(editing)
    all('.rowHead')[i].focus({preventScroll:true})
   },'rowHead')
   head.dataset.i=i
   head.setAttribute('aria-expanded',String(i===editing))
   head.append(el('time','',r.time||'—'),el('span','',r.en||r.es||'Untitled'))
   head.insertAdjacentHTML('beforeend',chevron)
   row.append(head)
   if(i===editing){
    const grid=el('div','rowgrid'),fields=el('div','fields')
    grid.append(input(r,'time','Time','time'),input(r,'place','Location (English)'))
    fields.append(grid,input(r,'place_es','Location (Español)'),input(r,'en','Title (English)'),input(r,'es','Title (Español)'))
    const trash=act('Remove event',()=>{
     const [removed]=data.rows.splice(i,1);editing=Math.min(i,data.rows.length-1)
     renderPanel();sync();notify('Event removed.')
     const undo=act('Undo',()=>{
      data.rows.splice(i,0,removed);editing=i;renderPanel();sync(i);$('#notice').hidden=true
     },'tertiary')
     undo.style.color='white';undo.style.margin='auto'
     $('#notice').append(undo)
    },'remove')
    fields.append(trash);row.append(fields)
   }
   list.append(row)
  })
  const actions=el('div','actions'),plus=act('Add event',()=>{
   editing=data.rows.length;data.rows.push({time:'',place:'',place_es:'',en:'',es:''})
   renderPanel();sync(editing);$('#field-time').focus();$('.open').scrollIntoView({block:'center'})
  },'outline')
  plus.id='add';plus.disabled=data.rows.length>=40
  plus.insertAdjacentHTML('afterbegin',svg('0 0 24 24','<path d="M3 12h18M12 3v18"/>'))
  actions.append(plus,act('Export CSV',()=>exportCSV(data.rows,'paper-path'),'tertiary'))
  add(actions)
 }else if(mode==='layout'){
  add(el('h2','','Page layout'),el('p','lead','Set the same date and print size for both languages.'))
  const inputs=el('div','settings')
  const ink=el('label','check'),check=el('input')
  check.type='checkbox';check.id='ink';check.checked=data.ink
  check.onchange=()=>{data.ink=check.checked;sync()}
  ink.append(check,'Save ink · Black text, no illustration')
  inputs.append(input(data,'org','Organizer','text',36),input(data,'date','Event date','date'),
   input(data,'heading','Headline (English)','text',36),input(data,'heading_es','Headline (Español)','text',36),
   input(data,'address','Address or contact line','text',68),
   choice('paper','Paper',[['a4','A4'],['letter','US Letter']]),
   choice('size','Minimum event text',[[18,'18 pt · Large'],[22,'22 pt · Larger'],[26,'26 pt · Extra large']]),
   choice('langs','Languages to print',[['both','English and Spanish'],['en','English only'],['es','Spanish only']]),ink)
  add(inputs)
 }else{
  add(el('h2','','Print review'),el('p','lead','Check names and translations with a reader before distributing copies.'))
  const results=el('div','summary')
  results.append(el('h3','',issues.length?issues.length+' item'+(issues.length===1?'':'s')+' to fix':'Ready to print'))
  for(const err of issues)results.append(act(err.text+' →',()=>{
   editing=err.i>=0?err.i:0;tab(err.i===-1?'layout':'schedule',true)
   const target=$(err.i===-2?'#add':'#field-'+err.k)
   if(target){target.focus();target.scrollIntoView({block:'center'})}
  },'tertiary'))
  if(!issues.length)results.append(el('p','',data.rows.length+' events · '+data.size+' pt minimum event text · '+(data.paper==='letter'?'US Letter':'A4')))
  const pp=el('div','summary')
  pp.append(el('h3','',pages.length+' page'+(pages.length===1?'':'s')))
  pages.forEach((v,i)=>pp.append(act((i+1)+'   '+(v.lang==='es'?'Español':'English')+' · '+v.ids.length+' events',()=>{page=i;show();if(innerWidth<=870)$('#desk').scrollIntoView()},'tertiary')))
  const help=el('div','summary')
  help.append(el('b','','At the printer'),el('p','','Use the paper size chosen in Layout. Print at 100% with browser headers and footers turned off. Check the preview before printing.'))
  add(results,pp,help,act('Print or save as PDF',printPages,'primary'))
 }
}
function event(r,lang){
 const node=el('div','event'),desc=el('div'),place=lang==='es'?r.place_es:r.place
 node.dataset.row=r.index
 node.style.fontSize=data.size+'pt'
 const a=el('strong','',r[lang]||'—'),b=el('em','',place||'—')
 if(!r[lang])a.dataset.bad='true'
 if(!place)b.dataset.bad='true'
 desc.append(a,b)
 node.append(el('time','',r.time||'—'),desc)
 return node
}
function sheet(lang,compact){
 const p=el('section','sheet '+data.paper+(compact?' compact':'')+(data.ink?' eco':''))
 p.lang=lang
 for(let i=1;i<=4;i++)p.append(el('div','cut c'+i))
 const top=el('div','top'),sun=el('div','sun')
 sun.innerHTML=sunrise
 top.append(el('b','',data.org||'—'),sun)
 const headline=lang==='es'?data.heading_es:data.heading
 const h=el('h3',headline.length>14?'tight':'',headline||'—')
 h.append(el('span','',readable(data.date,lang)))
 const pic=el('img','fruit');pic.alt='';pic.src='assets/fruit.png'
 const foot=el('div','bottom')
 foot.append(el('div','',data.address||'—'),el('div','serial',(lang==='es'?'Español':'English')+'   00 / 00'))
 p.append(top,h,pic,el('div','events'),foot)
 return p
}
function plan(lang,compact=false){
 const s=sheet(lang,compact),items=s.querySelector('.events'),measure=$('#measure')
 measure.replaceChildren(s)
 const space=items.clientHeight-5
 const rows=ordered(data.rows)
 const samples=rows.map(r=>event(r,lang))
 items.append(...samples)
 const sizes=samples.map((n,i)=>({index:rows[i].index,px:n.offsetHeight+1}))
 const groups=partition(sizes,space)
 if(!compact&&(groups.length>1||sizes.some(x=>x.px>space)))return plan(lang,true)
 if(sizes.some(x=>x.px>space))issues.push({i:-1,k:'size',text:'Shorten text or reduce type size so each event fits.'})
 return groups.map((ids,i)=>{
  const view=sheet(lang,compact)
  view.querySelector('.events').append(...ids.map(index=>event({...data.rows[index],index},lang)))
  view.querySelector('.serial').textContent=(lang==='es'?'Español':'English')+'   '+(i+1)+' / '+groups.length
  return {view,ids,lang}
 })
}
function show(){
 const v=pages[page]
 $('#preview').replaceChildren(v.view.cloneNode(true))
 $('#pageNo').textContent=(page+1)+' / '+pages.length
 $('#prev').disabled=page===0
 $('#next').disabled=page===pages.length-1
 for(const lang of ['en','es']){
  $('#'+lang).setAttribute('aria-pressed',String(v.lang===lang))
  $('#'+lang).disabled=!languages(data).includes(lang)
 }
 resize()
}
function resize(){
 const frame=$('#frame'),desk=$('#desk'),view=$('#preview .sheet')
 if(!view)return
 const css=getComputedStyle(desk)
 const maxW=desk.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)
 const maxH=innerWidth<=870?1e4:desk.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 const scale=Math.min(1,maxW/view.offsetWidth,maxH/view.offsetHeight)
 frame.style.width=scale*view.offsetWidth+'px'
 frame.style.height=scale*view.offsetHeight+'px'
 $('#preview').style.transform='scale('+scale+')'
}
function sync(index=-1,lang=null){
 const previous=lang||pages[page]?.lang||'en'
 issues=checks(data)
 pages=languages(data).flatMap(code=>plan(code))
 $('#measure').replaceChildren()
 const n=pages.findIndex(p=>p.lang===previous&&p.ids.includes(index))
 page=n>=0?n:Math.min(pages.length-1,page)
 $('#printout').replaceChildren(...pages.map(p=>p.view))
 $('#alertCount').textContent=issues.length;$('#alertCount').hidden=!issues.length
 $('#print span').textContent=issues.length?'Review '+issues.length+' issue'+(issues.length>1?'s':''):'Print '+pages.length+' page'+(pages.length===1?'':'s')
 $('#paperSize').textContent='@page {size: '+(data.paper==='letter'?'letter':'A4')+' portrait; margin:0}'
 show()
 if(mode==='review')renderPanel()
}
async function printPages(){
 await document.fonts.ready;sync()
 if(issues.length){tab('review',true);return}
 await Promise.all(all('#printout img').map(n=>n.decode().catch(()=>{})))
 window.print()
}
for(const name of ['schedule','layout','review'])$('#'+name).onclick=()=>tab(name)
for(const lang of ['en','es'])$('#'+lang).onclick=()=>{page=pages.findIndex(x=>x.lang===lang);show()}
$('#prev').onclick=()=>{page--;show()}
$('#next').onclick=()=>{page++;show()}
$('#goPreview').onclick=()=>$('#desk').scrollIntoView()
$('#goEdit').onclick=()=>$('header').scrollIntoView()
$('#print').onclick=printPages
$('#import').onclick=()=>{
 $('#file').value='';fileRows=null;$('#apply').disabled=true;$('#filemsg').textContent='Your file stays in this browser.'
 $('#load').showModal()
}
$('#cancel').onclick=()=>$('#load').close()
$('#exampleFile').onclick=()=>exportCSV(example().rows,'example')
$('#file').onchange=async()=>{
 const file=$('#file').files[0]
 $('#apply').disabled=true
 if(!file)return
 try{
  if(file.size>85000)throw new Error('Use a file smaller than 85 KB.')
  const rows=readCSV(await file.text())
  if(file!==$('#file').files[0])return
  fileRows=rows;$('#apply').disabled=false;$('#filemsg').textContent=rows.length+' events ready. This replaces the current schedule.'
 }catch(err){$('#filemsg').textContent=err.message}
}
$('#apply').onclick=()=>{
 if(!fileRows)return
 data.rows=fileRows;fileRows=null;editing=page=0;tab('schedule',true);$('#load').close();notify('Imported '+data.rows.length+' events.')
}
window.addEventListener('resize',resize)
tab(mode);document.fonts.ready.then(()=>sync())
