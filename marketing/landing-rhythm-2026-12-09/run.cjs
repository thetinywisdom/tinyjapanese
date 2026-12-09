const {chromium}=require('playwright');const fs=require('fs');
const [,,key,...only]=process.argv;
const css=fs.readFileSync('dir/base.css','utf8')+fs.readFileSync(`dir/${key}.css`,'utf8');
(async()=>{const b=await chromium.launch();
for(const [name,w,h] of (only.length?[['desk',1440,900]]:[['desk',1440,900],['phone',390,844]])) for(const mode of ['light','dark']){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:mode,reducedMotion:'reduce'});
 await p.goto('https://getkomichi.com/',{waitUntil:'networkidle'});
 await p.addStyleTag({content:css});await p.addScriptTag({content:fs.readFileSync('dir/tag.js','utf8')});await p.evaluate(sp=>__tag(sp),JSON.parse(fs.readFileSync(`dir/${key}.json`,'utf8')));
 await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});
 await p.waitForTimeout(400);
 await p.screenshot({path:`dir/${key}-${name}-${mode}.png`,fullPage:true});await p.close();}
await b.close();})();
