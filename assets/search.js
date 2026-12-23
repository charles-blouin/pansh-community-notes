const $=s=>document.querySelector(s)
const q=$('#query'), results=$('#results'), menu=$('#menu')
const norm=s=>s.toLowerCase().replaceAll('œ','oe').normalize('NFKD').replace(/\p{M}/gu,'')
function show(){
  const words=norm(q.value).trim().split(/\s+/)
  results.replaceChildren()
  results.hidden=!words[0]
  if(results.hidden)return
  const hits=articles.filter(p=>words.every(w=>norm(p.title+' '+p.text).includes(w)))
  hits.sort((a,b)=>Number(norm(b.title).includes(words[0]))-Number(norm(a.title).includes(words[0])))
  for(const p of hits){
    const a=document.createElement('a')
    a.href=p.url
    a.textContent=p.title
    results.append(a)
  }
  if(!hits.length)results.textContent=document.documentElement.lang==='fr'?'Aucune fiche trouvée':'No matches'
}
q.oninput=q.onfocus=show
q.onkeydown=e=>{if(e.key==='Enter'&&!results.hidden)results.querySelector('a')?.click()}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){results.hidden=true;q.blur()}
  if(e.key==='/'&&e.target!==q){e.preventDefault();q.focus()}
})
document.addEventListener('click',e=>{if(!e.target.closest('.search'))results.hidden=true})
menu.onclick=()=>menu.setAttribute('aria-expanded',$('#nav').classList.toggle('open'))
const button=$('.play')
function revealPlan(){
  const target=document.getElementById(location.hash.slice(1))
  const plan=target?.closest('details.plan')
  if(plan){plan.open=true;target.scrollIntoView()}
}
window.addEventListener('hashchange',revealPlan)
revealPlan()
if(button){
  const screen=$('.screen'), label=button.textContent
  button.onclick=()=>{
    const open=button.getAttribute('aria-expanded')==='false'
    button.setAttribute('aria-expanded',String(open))
    button.textContent=open?button.dataset.hide:label
    screen.replaceChildren()
    if(!open)return
    const gif=new Image(600,781)
    gif.alt='PANSH Magnet · Z'
    gif.referrerPolicy='no-referrer'
    gif.onerror=()=>{if(gif.isConnected)screen.textContent=button.dataset.error}
    screen.append(gif)
    gif.src=button.dataset.src
  }
}
