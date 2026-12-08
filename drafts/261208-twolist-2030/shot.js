const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:800},deviceScaleFactor:2});
for(const n of ['01','02','03']){await p.goto('file://'+process.cwd()+'/'+n+'.html');await p.screenshot({path:n+'.png',fullPage:true});}await b.close();})();
