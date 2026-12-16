// usage: node cap.js statblId out_prefix '{"cls":["서울","서울/강북지역/도심권"],"grp":[...],"from":"2026-02","tab":"Chart"}'
const { chromium } = require('playwright');
const [,, id, out, optj] = process.argv; const opt = JSON.parse(optj||'{}');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:1000}});
 await p.goto(`https://www.reb.or.kr/r-one/portal/stat/easyStatPage/${id}.do`,{waitUntil:'networkidle',timeout:90000});
 await p.waitForTimeout(2000);
 if (opt.cls || opt.grp || opt.itm) {
  await p.locator('button[title=지역선택]:visible').first().click(); await p.waitForTimeout(1500);
  const info = await p.evaluate((opt)=>{
    const res={};
    for (const [key,box] of [['cls','[id^=expn_cls]'],['grp','[id^=expn_grp]'],['itm','[id^=expn_itm]']]) {
      const el = $(box)[0];
      let tree; try { tree = $(el).dynatree('getTree'); } catch(e) { res[key]='notree'; continue; }
      if (!tree || !tree.visit) { res[key]='notree'; continue; }
      const names=[];
      tree.visit(n=>{ const path=[]; let x=n; while(x && x.data && x.data.title){ path.unshift(x.data.title); x=x.parent;} names.push(path.join('/')); });
      res[key+'_all']=names.slice(0,80);
      if (opt[key]) {
        tree.visit(n=>n.select(false));
        tree.visit(n=>{ const path=[]; let x=n; while(x && x.data && x.data.title){ path.unshift(x.data.title); x=x.parent;} if (opt[key].includes(path.join('/'))) n.select(true); });
      }
    }
    return res;
  }, opt);
  console.log(JSON.stringify(info));
  
  for (const nm of ['clsApply','expnPopApply']) { const l=p.locator(`a[name=${nm}]:visible`); if (await l.count()) { await l.first().click(); console.log('clicked',nm); break; } }
  await p.waitForTimeout(1500);
  await p.locator('button[name=easySearch]:visible').first().click().catch(e=>console.log('search err'));
  await p.waitForTimeout(2000); await p.waitForFunction(()=>!document.body.innerText.includes('조회중입니다'),null,{timeout:60000}).catch(()=>{});
  await p.waitForTimeout(3000);
 }
 if (opt.n) { await p.locator('input#labelFor13:visible').first().fill(String(opt.n)); await p.locator('button[name=easySearch]:visible').first().click(); await p.waitForTimeout(2000); await p.waitForFunction(()=>!document.body.innerText.includes('조회중입니다'),null,{timeout:60000}).catch(()=>{}); await p.waitForTimeout(1500); }
 if (opt.from) {
   const [y,m]=opt.from.split('-');
   await p.evaluate(([y,m])=>{ const s=$('select:visible'); console.log(s.length); },[y,m]);
 }
 await p.screenshot({path:out+'_t.png'});
 if (opt.tab) { await p.locator(`a[name=${opt.tab}]:visible`).first().click(); await p.waitForTimeout(2000); await p.waitForFunction(()=>!document.body.innerText.includes('조회중입니다'),null,{timeout:60000}).catch(()=>{}); await p.waitForTimeout(3000); }
 if (opt.dump2) { for (const f of p.frames()) { if (!f.url().includes('ChartPage')) continue; const t = await f.evaluate(()=>[...document.querySelectorAll('a,button,img,li,span')].map(e=>(e.tagName+'|'+(e.title||'')+'|'+(e.alt||'')+'|'+(e.getAttribute('onclick')||'')+'|'+(e.className||'')).slice(0,120)).filter(x=>x.replace(/\|/g,'').length>4)); console.log(t.join('\n')); } }
 if (opt.ctype) { for (const f of p.frames()) { if (!f.url().includes('ChartPage')) continue; await f.locator(opt.ctype).first().click().catch(e=>console.log('ctype err')); } await p.waitForTimeout(3000); }
 if (opt.dump) { for (const f of p.frames()) { const sel = await f.evaluate(()=>[...document.querySelectorAll('select')].map(s=>s.className+'|'+s.name+'|'+[...s.options].map(o=>o.value+':'+o.text).join(','))).catch(()=>[]); console.log('FRAME',f.url(),JSON.stringify(sel).slice(0,1500)); } }
 if (opt.axis) { for (const f of p.frames()) { const ok = await f.evaluate((v)=>{ const s=[...document.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.text.includes('항목 기준'))); if(!s) return false; const o=[...s.options].find(o=>o.text.includes(v)); s.value=o.value; s.dispatchEvent(new Event('change',{bubbles:true})); if (window.jQuery) jQuery(s).trigger('change'); return o.text; }, opt.axis).catch(()=>false); if (ok) console.log('axis',ok); } await p.waitForTimeout(3000); }
 await p.screenshot({path:out+'.png', fullPage:false});
 const box = await p.evaluate(()=>{ const t=[...document.querySelectorAll('*')].find(e=>e.children.length==0 && /^\(월\)/.test(e.textContent.trim()) && e.getBoundingClientRect().width>100 && e.getBoundingClientRect().top>200); let r=t.getBoundingClientRect(); return {top:r.top+window.scrollY}; });
 console.log('titleTop',JSON.stringify(box));
 require('fs').writeFileSync(out+'.html', await p.content());
 await b.close();
})();
