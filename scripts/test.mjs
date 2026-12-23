import { chromium } from 'playwright-core'
import { readdirSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({channel:'chrome',headless:true})
const root = pathToFileURL('_site/').href
const files = readdirSync('_site')
const pages = files.filter(n=>n.endsWith('.html'))
const errors=[]
mkdirSync('.preview',{recursive:true})
try {
  const tab=await browser.newPage()
  tab.on('pageerror',e=>errors.push(e.message))
  for(const width of [1280,375]){
    await tab.setViewportSize({width,height:920})
    for(const f of pages){
      await tab.goto(root+f)
      const info=await tab.evaluate(()=>({
        title:document.title,
        brand:document.querySelector('.brand').textContent,
        overflow:document.documentElement.scrollWidth>innerWidth,
        unresolved: /\[@|\{\{/.test(document.body.innerText),
        broken:[...document.links].filter(a=>a.getAttribute('href').startsWith('#')&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash),
        links:[...document.querySelectorAll('a[href],img[src],link[href],script[src]')].map(a=>a.href||a.src).filter(h=>h.startsWith('file:')).map(h=>new URL(h).pathname.split('/').pop()),
        translated:document.querySelector('.lang').getAttribute('href')
      }))
      assert(!info.overflow && !info.unresolved,f+' at '+width)
      assert.equal(info.brand.trim(),'Pansh Community Notes',f)
      assert(info.title.endsWith(' · Pansh Community Notes'),f)
      assert.deepEqual(info.broken,[],f)
      for(const link of info.links)assert(files.includes(link),f+' -> '+link)
      assert.equal(info.translated,f.startsWith('fr-')?f.slice(3):'fr-'+f)
      const page=f.replace(/^fr-/,'').replace('.html','')
      if(page==='contribute'){
        assert.equal(await tab.locator('main a[href*="/issues/"], main .discussion, main .refs').count(),0)
        assert.match(await tab.locator('article').innerText(),/Create pull request/)
        assert.equal(await tab.locator('article a[href^="https://github.com/charles-blouin/pansh-community-notes/tree/main/notes/"]').count(),2)
      }else{
        assert(await tab.locator('.discussion li a[href^="https://"]').count()>=2,f)
        if(!f.endsWith('index.html'))assert.equal(await tab.locator('.contents a[href="#discussions"]').count(),1,f)
      }
      if(page==='index'){
        assert.equal(await tab.locator('.topic[href$="kestrel-mixer.html"] small').innerText(),'Kestrel')
        for(const model of ['magnet','kestrel','merlin','rock']){
          const image=tab.locator(`.card[href$="${model}.html"] img`)
          assert.equal(await image.getAttribute('src'),model+'.svg')
          await image.evaluate(img=>img.decode())
        }
      }
      if(page==='rock')assert.equal(await tab.locator('article tbody tr').count(),6)
      const expected={kestrel:7,'kestrel-mixer':1,'merlin-line':1,'merlin-checks':2,'magnet-span':1,'rock-bridle':1}
      assert.equal(await tab.locator('figure.diagram').count(),expected[page]||0,f)
      if(page==='kestrel')for(const n of [6,8,10,12,15,18,21]){
        await tab.click('#plan-'+n+' summary')
        assert(await tab.isVisible('#plan-'+n+' img[src="jumel-k'+n+'.jpg"]'))
      }
      assert(await tab.evaluate(()=>Array.from(document.querySelectorAll('.diagram')).every(el=>{
        const img=el.querySelector('img')
        return img.naturalWidth===Number(img.getAttribute('width')) && img.naturalHeight===Number(img.getAttribute('height')) && img.alt && img.src===img.parentElement.href && el.textContent.includes('Alexandre Jumel') && el.querySelector('figcaption a[href^="https:"]') && el.getBoundingClientRect().right<=innerWidth
      })),f+' diagram')
      if(['fr-index.html','magnet.html','merlin.html','fr-merlin.html','merlin-line.html','kestrel.html','merlin-checks.html','rock.html','fr-rock-bridle.html'].includes(f))await tab.screenshot({path:'.preview/'+width+f+'.png'})
    }
  }
  await tab.goto(root+'fr-index.html')
  await tab.click('#menu')
  assert(await tab.isVisible('nav'))
  await tab.fill('#query','noeud 17 cm')
  await tab.click('#results a[href="fr-merlin-checks.html"]')
  await tab.click('sup a[href="#ref-1"]')
  await tab.click('#ref-1 a[href="#cite-1-1"]')
  assert(tab.url().endsWith('#cite-1-1'))
  await tab.goto(root+'magnet-z.html')
  await tab.click('.play')
  if(process.env.TEST_GIF)await tab.waitForFunction(()=>document.querySelector('figure img')?.naturalWidth===600,null,{timeout:15000})
  await tab.click('.play')
  assert.equal(await tab.locator('figure img').count(),0)
  assert.deepEqual(errors,[])
  console.log('Verified',pages.length,'pages at both widths, anchors, links, translation switch, mobile menu, search, GIF controls. Live GIF:',!!process.env.TEST_GIF)
} finally {
  await browser.close()
}
