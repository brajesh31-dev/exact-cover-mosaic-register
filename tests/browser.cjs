const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/exact-cover-mosaic-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.querySelector("#graph .domino"));
  const tiles=id=>p.locator("#"+id+" .domino").evaluateAll(els=>
   els.map(el=>["data-a","data-b","x","y","width","height"].map(k=>el.getAttribute(k))));
  const original=await tiles("graph");
  assert.equal(original.length,6);assert.deepEqual(original[0],["0","1","18","18","84","40"]);
  assert.equal(await read("applied-receipt"),"free 12 · covers 11 · witness 6 dominoes");
  assert.deepEqual(await p.locator("#rows tr").first().locator("td").allTextContents(),
   ["1","R1C1 – R1C2","Horizontal"]);
  assert.equal(await p.locator("#cells input").count(),12);
  await p.locator("#cell-0").focus();await p.keyboard.press("Space");
  assert.ok(await p.locator("#cell-0").isChecked());
  assert.equal(await read("draft-receipt"),"free 11 · covers 0 · witness none");
  assert.equal((await tiles("draft-graph")).length,0);
  assert.deepEqual(await tiles("graph"),original);
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal((await tiles("graph")).length,0);
  await click("undo");assert.deepEqual(await tiles("graph"),original);
  await p.locator("#mode").selectOption("1");await click("apply");
  assert.equal(await read("applied-receipt"),"free 12 · covers 1 · witness 6 dominoes");
  await click("preset-3");await click("apply");
  assert.equal(await read("applied-receipt"),"free 12 · covers 0 · witness none");
  await click("preset-4");await click("apply");
  assert.equal(await read("applied-receipt"),"free 0 · covers 1 · witness 0 dominoes");
  assert.equal(await p.locator("#graph .blocked").count(),12);
  await click("preset-5");await click("apply");
  assert.equal(await read("applied-receipt"),"free 10 · covers 7 · witness 5 dominoes");
  assert.equal(await p.locator("#graph .blocked").count(),2);
  await click("cell-2");assert.ok(await p.locator("#cell-2").isChecked());
  assert.equal(await read("draft-receipt"),"free 9 · covers 0 · witness none");
  await click("reset");assert.equal(await read("history"),"0");assert.deepEqual(await tiles("graph"),original);
  await p.locator("#mode").selectOption("2");
  for(const i of [8,9,10,11])await click("cell-"+i);
  assert.equal(await read("draft-receipt"),"free 8 · covers 1 · witness 4 dominoes");
  assert.deepEqual((await tiles("draft-graph"))[0],["0","4","18","18","40","84"]);
  await click("reset");
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
