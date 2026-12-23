import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import assert from 'node:assert/strict'
const read = path => readFileSync(path, 'utf8').replace(/\r/g,'')
const sources = JSON.parse(read('notes/sources.json'))
for (const s of Object.values(sources)) s.title=s.title.replace(/^funalex · /,'Alexandre Jumel (funalex) · ')
const discussions = JSON.parse(read('notes/discussions.json'))
const md = new MarkdownIt()
const esc = md.utils.escapeHtml
const out = '_site/'
mkdirSync(out, {recursive:true})
const figures=JSON.parse(read('notes/figures.json'))
const figureFile=key=>'jumel-'+key+'.'+(figures[key].ext??'jpg')
for(const file of ['style.css','search.js','magnet.svg','kestrel.svg','merlin.svg','rock.svg',...Object.keys(figures).map(figureFile)]) copyFileSync('assets/'+file,out+file)
const seen = {}
for(const lang of ['en','fr']){
  const fr = lang==='fr'
  const t = (a,b) => fr ? b : a
  const url = (id,l=lang) => (l==='fr'?'fr-':'')+id+'.html'
  const groups = [
    ['Community Notes',{index:t('Home','Accueil'),updates:t('Equipment versions','Versions du matériel'),videos:t('Video guide','Vidéos techniques')}],
    ['Magnet',{magnet:t('Design and flight','Conception et vol'),'magnet-z':t('Z bridles','Brides Z'),'magnet-span':t('Span line','Ligne d’envergure')}],
    ['Kestrel',{kestrel:t('Design and flight','Conception et vol'),'kestrel-mixer':t('Mixer and trim','Mixer et réglages')}],
    ['Merlin',{merlin:t('Design and flight','Conception et vol'),'merlin-mixer':t('Mixer and trim','Mixer et réglages'),'merlin-checks':t('Pigtail & B stopper','Pigtail et butée des B'),'merlin-line':t('Horizontal line','Ligne horizontale')}],
    ['Rock',{rock:t('Parawing','Parawing'),'rock-bridle':t('Bridle and pulley','Bridage et poulie')}],
    [t('Community','Communauté'),{contribute:t('Contribute','Contribuer')}]
  ]
  const labels = Object.assign({}, ...groups.map(g=>g[1]))
  const pages = []
  for(const id of Object.keys(labels)){
    const home = id==='index'
    const model = groups.find(([,links])=>id in links)[0]
    const raw = home ? '' : read(`notes/${lang}/${id}.md`)
    const refs = new Map()
    const title = home ? t('Pansh kites and parawings','Guide des ailes Pansh') : raw.match(/^# (.+)/)[1]
    const rows = raw.split('\n')
    for (let i=0;i<rows.length;i++) {
      if (/^\| /.test(rows[i]) && !rows[i+1]?.startsWith('|---')) assert.match(rows[i],/\[@\w+\]/,id+' missing source '+rows[i])
    }
    const gif = `<figure><button class="play" data-src="${sources.diagram.url}" aria-expanded="false" data-hide="${t('Hide animation','Masquer l’animation')}" data-error="${t('Cannot load GIF. Try the links below.','GIF indisponible. Voir les liens ci-dessous.')}">▷ &nbsp;${t('Play the Z bridle animation','Voir l’animation des brides Z')}</button><div class="screen"></div>
      <figcaption><a href="${sources.diagram.url}">PANSH · GIF (1.5 MB)</a> &nbsp; / &nbsp; <a href="${sources.fbz.url}">Alexandre Jumel · Facebook</a></figcaption></figure>`
    let body = md.render(rows.slice(1).join('\n'))
      .replace(/href="([\w-]+)\.md"/g,(_,slug)=>{assert(labels[slug],slug);return `href="${url(slug)}"`})
      .replace('<p>{{gif}}</p>',gif)
      .replace(/<p>{{figure:(\w+)}}<\/p>/g,(_,key)=>{
        const {width,height,size}=figures[key]
        const [alt,caption]=figures[key][lang]
        const file=figureFile(key)
        const source=sources[key]
        assert(source.title.startsWith('Alexandre Jumel'))
        const credit=new URL(source.url).hostname.endsWith('lesfoilz.com')?'LesFoilz':'PANSH Kite, Facebook'
        const fig=`<figure class="diagram${width>450?' wide':''}"><a class="enlarge" href="${file}" target="_blank" rel="noopener"><img src="${file}" width="${width}" height="${height}" alt="${esc(alt)}"><span>${t('Open full size','Voir en grand')} ↗</span></a>
          <figcaption>${esc(caption)} [@${key}]<small>Alexandre Jumel · <a href="${esc(source.url)}">${credit} ↗</a></small></figcaption></figure>`
        return size?`<details class="plan" id="plan-${size}"><summary>Kestrel ${size} m²</summary>${fig}</details>`:fig
      })
      .replace(/\[@(\w+)\]/g,(_,key)=>{
        assert(sources[key],key)
        if(!refs.has(key))refs.set(key,{num:refs.size+1,back:[]})
        const {num,back}=refs.get(key)
        const anchor=`cite-${num}-${back.length+1}`
        back.push(anchor)
        return `<sup id="${anchor}"><a href="#ref-${num}" title="${esc(sources[key].title)}">[${num}]</a></sup>`
      })
    if(fr) assert.deepEqual([...refs.keys()],seen[id],id+' translation sources differ')
    seen[id]=[...refs.keys()]
    const text = body.replace(/<sup.*?<\/sup>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')
    const heading = id.includes('-') ? model+' · '+title : title
    if(!home)pages.push({title:heading,url:url(id),text})
    if(refs.size) {
      body+=`<section class="refs"><h2 id="references">${t('References','Références')}</h2><ol>`
      for(const [key,{num,back}] of refs){
        const s=sources[key]
        assert(new URL(s.url).protocol==='https:')
        const arrows=back.map((a,i)=>`<a href="#${a}" aria-label="${t('Back to citation','Retour à la citation')} ${num}.${i+1}">↑${back.length>1?i+1:''}</a>`).join(' ')
        body+=`<li id="ref-${num}"><a href="${esc(s.url)}">${esc(s.title)} ↗</a>
          <small>${t('Accessed','Consulté le')} ${s.accessed}</small> ${arrows}</li>`
      }
      body+='</ol></section>'
    }

    const nav=groups.map(([heading,links])=>`<h3>${heading}</h3>${Object.entries(links).map(([slug,name])=>`<a href="${url(slug)}" ${slug===id?'aria-current="page"':''}>${name}</a>`).join('')}`).join('')
    const cards=[
      ['Magnet',t('Drift, hydrofoiling and waves','Drift, kitefoil et vagues')],
      ['Kestrel',t('Freeride, turns and glide','Freeride, virages et plané')],
      ['Merlin',t('Speed, upwind sailing and jumping','Vitesse, remontée au vent et saut')],
      ['Rock',t('Parawing for downwind foiling','Parawing pour le foil en downwind')]
    ].map(([key,description])=>`<a class="card" href="${url(key.toLowerCase())}"><img src="${key.toLowerCase()}.svg" alt=""><div><span>↗</span><strong>${key}</strong>${description}</div></a>`).join('')
    const topics=[
      ['rock-bridle',t('Optional pulley','Poulie en option')],
      ['kestrel-mixer',t('Reference points','Points de référence')],
      ['merlin-mixer',t('B and Z lines','Brides B et Z')],
      ['merlin-checks',t('Bar reach and travel','Position et course')],
      ['merlin-line',t('Experimental','Expérimental')],
      ['magnet-z',t('Animation','Animation')],
      ['magnet-span',t('Size chart','Tableau des tailles')]]
    const highlights=topics.map(([key,kind])=>`<a class="topic" href="${url(key)}"><small>${groups.find(([,links])=>key in links)[0]}</small><b>${labels[key]}</b><span>${kind}</span>→</a>`).join('')
    const related = (discussions.pages[id] || []).map(key=>{
      const source=sources[key]
      const [name,summary,nom,resume]=discussions.threads[key]
      const site = new URL(source.url).hostname.replace(/^www\./,'')
      return `<li><a href="${esc(source.url)}">${esc(t(name,nom))} ↗</a> <small>${site}</small><p>${esc(t(summary,resume))}</p></li>`
    }).join('')
    const further = related ? `<section class="discussion"><h2 id="discussions">${t('Interesting discussions','Discussions à découvrir')}</h2><ul>${related}</ul></section>` : ''
    if(!home && related){
      const items=[]
      body=body.replace(/<h2>([^<]+)<\/h2>/g,(_,name)=>{
        const anchor=name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
        items.push([anchor,name])
        return `<h2 id="${anchor}">${name}</h2>`
      })
      if(refs.size)items.push(['references',t('References','Références')])
      items.push(['discussions','Discussions'])
      const jump=`<div class="contents" role="navigation" aria-label="${t('On this page','Sur cette page')}">${items.map(([a,name])=>`<a href="#${a}">${name}</a>`).join('')}</div>`
      body=body.replace(/<h2 |<section class="refs">/,tag=>jump+tag)
    }
    const other=fr?'en':'fr'
    const status=topics.find(([slug])=>slug===id)?.[1]
    const lead = t('Flight characteristics, dimensions and bridle modifications for the Magnet, Kestrel, Merlin and Rock.',
      'Comportement en vol, dimensions et modifications du bridage des Magnet, Kestrel, Merlin et Rock.')
    const html=`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(heading)} · Pansh Community Notes</title><link rel="alternate" hreflang="${other}" href="${url(id,other)}">
<link rel="stylesheet" href="style.css"><script defer src="${lang}.js"></script><script defer src="search.js"></script></head>
<body><header><div class="bar"><button id="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">☰</button>
<a class="brand" href="${url('index')}"><svg viewBox="0 0 48 42" width="40" aria-hidden="true"><path fill="#09796c" d="M1 33Q11 -4 47 5L37 15Q15 10 1 33"/><path fill="#f18a4b" d="M8 33Q21 14 37 19L29 27Q17 24 8 33"/></svg>Pansh <span>Community Notes</span></a>
<div class="search"><input type="search" id="query" placeholder="${t('Search the notes…','Rechercher dans les notes…')}" aria-label="${t('Search','Rechercher')}" autocomplete="off"><kbd>/</kbd><div id="results" hidden aria-live="polite"></div></div>
<a class="lang" lang="${other}" href="${url(id,other)}">${t('Français','English')} ⇄</a></div></header>
<div class="layout"><nav id="nav">${nav}</nav><main>
<div class="eyebrow">${home?t('Independent community project','Projet communautaire indépendant'):`<a href="${url('index')}">${labels.index}</a> &nbsp; / &nbsp; ${model}${status?' &nbsp; / &nbsp; '+status:''}`}</div>
<h1>${title}</h1>
${home?`<p class="intro">${lead}</p><div class="cards">${cards}</div><h2>${t('Bridle notes','Fiches de bridage')}</h2>${highlights}`:`<article>${body}</article>`}
${further}
${id==='contribute'?'':`<footer>${t('Independent of PANSH. Verify your exact kite and revision with the manufacturer before altering the bridle.','Site indépendant de PANSH. Avant de modifier le bridage, faites confirmer votre modèle et sa version par le fabricant.')} <a href="${url('contribute')}">${labels.contribute} →</a></footer>`}
</main></div></body></html>`
    writeFileSync(out+url(id),html)
  }
  writeFileSync(out+lang+'.js', 'const articles = '+JSON.stringify(pages))
}
console.log(Object.keys(seen).length*2,'pages built')
