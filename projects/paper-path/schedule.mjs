export function example(){
 return {org:'River Street Library',heading:'This Saturday',heading_es:'Este sábado',address:'123 River St. · Rivertown',date:'2027-01-09',paper:'a4',size:22,ink:false,langs:'both',rows:[
 {time:'09:00',place:'Community Room',place_es:'Sala comunitaria',en:'Seed swap',es:'Intercambio de semillas'},
 {time:'10:30',place:'Front Plaza',place_es:'Plaza de la entrada',en:'Bike clinic',es:'Taller de bicicletas'},
 {time:'13:00',place:'Children’s Room',place_es:'Sala infantil',en:'Story hour',es:'Hora del cuento'}
 ]}
}
export const columns=['time','en','es','place','place_es']
export const correctTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)
export function readCSV(text){
 if(text.length>85000)throw new Error('Use a CSV smaller than 85 KB.')
 text=text.replace(/^\uFEFF/,'').replaceAll('\r\n','\n').replaceAll('\r','\n')
 let lines=[],row=[],value='',q=false,ended=false
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(q){
   if(c==='"'){if(text[i+1]==='"'){value+='"';i++}else{q=false;ended=true}}
   else value+=c
   continue
  }
  if(c===','||c==='\n'){
   row.push(value.trim().replace(/\s+/g,' '));value='';ended=false
   if(c==='\n'){if(row.some(Boolean))lines.push(row);row=[]}
  }else if(ended&&!/\s/.test(c))throw new Error('Check the text after a closing quote.')
  else if(c==='"'&&!value.trim()&&!ended){q=true;value=''}
  else if(c==='"')throw new Error('Quotes inside a cell must be doubled.')
  else if(!ended)value+=c
 }
 if(q)throw new Error('Close the last quoted field.')
 const keys=(lines.shift()||[]).map(s=>s.toLowerCase())
 if(keys.length!==columns.length||columns.some(k=>!keys.includes(k)))throw new Error('Use these five headings in the first row — '+columns.join(', ')+'.')
 if(lines.length<1||lines.length>40)throw new Error('Import between 1 and 40 events.')
 return lines.map((line,i)=>{
  if(line.length!==keys.length)throw new Error('Event '+(i+1)+' needs exactly five columns.')
  const data=Object.fromEntries(keys.map((key,i)=>[key,line[i]]))
  if(!correctTime(data.time))throw new Error('Use a 24-hour time, such as 09:00, for event '+(i+1)+'.')
  if(line.some(v=>v.length>80))throw new Error('Keep each field in event '+(i+1)+' within 80 characters.')
  return data
 })
}
export function writeCSV(rows){
 const safe=s=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
 return [columns.join(','),...rows.map(row=>columns.map(k=>safe(row[k])).join(','))].join('\r\n')
}
export const languages=d=>d.langs==='both'?['en','es']:[d.langs]
export function ordered(rows){return rows.map((r,i)=>({...r,index:i})).sort((a,b)=>a.time.localeCompare(b.time))}
export function readable(str,lang){
 const d=new Date(str+'T12:00:00Z')
 return Number.isNaN(+d)?'—':new Intl.DateTimeFormat(lang==='es'?'es-ES':'en-US',{day:'numeric',month:'long',timeZone:'UTC'}).format(d)
}
export function checks(d){
 const errors=[]
 const issue=(i,k,text)=>errors.push({i,k,text})
 if(!d.org.trim())issue(-1,'org','Enter an organizer.')
 if(!d.address.trim())issue(-1,'address','Enter an address or contact line.')
 if(!d.date||readable(d.date,'en')==='—')issue(-1,'date','Choose a date.')
 if(!d.rows.length)issue(-2,'add','Add at least one event.')
 d.rows.forEach((r,i)=>{
  if(!correctTime(r.time))issue(i,'time','Enter a time for event '+(i+1)+'.')
 })
 for(const lang of languages(d)){
  const en=lang==='en',place=en?'place':'place_es',heading=en?'heading':'heading_es',name=en?'English':'Spanish'
  if(!d[heading].trim())issue(-1,heading,'Enter the '+name+' headline.')
  for(const [i,row] of d.rows.entries()){
   const id=row.time||'event '+(i+1)
   if(!row[lang].trim())issue(i,lang,'Add the '+name+' title for '+id+'.')
   if(!row[place].trim())issue(i,place,'Add the '+name+' location for '+id+'.')
  }
 }
 return errors
}
export function partition(rows,capacity){
 const pages=[]
 let group=[],height=0
 for(const {index,px} of rows){
  if(group.length&&height+px>capacity){pages.push(group);group=[];height=0}
  group.push(index);height+=px
 }
 if(group.length||!pages.length)pages.push(group)
 return pages
}
