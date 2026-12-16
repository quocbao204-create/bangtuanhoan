// Chạy bằng node --test pwa.test.cjs với Chrome và playwright-core.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync,existsSync} = require("node:fs");
const {join,extname} = require("node:path");
const {createServer} = require("node:http");
const {chromium} = require("playwright-core");
const root = existsSync(join(__dirname,"dist","index.html")) ? join(__dirname,"dist") : join(__dirname,"..");
const manifest = JSON.parse(readFileSync(join(root,"manifest.json")));
const icons = new Map(manifest.icons.map(icon=>[icon.src.slice(2),parseInt(icon.sizes,10)]));
icons.set("icons/apple-touch-icon.png",180);
const files = new Set(["index.html","sw.js","manifest.json",...icons.keys()]);
const mime = {".html":"text/html; charset=utf-8",".js":"text/javascript",".json":"application/manifest+json",".png":"image/png"};

test("Manifest và icon",()=>{
  assert.equal(manifest.name,"Bảng tuần hoàn hóa học");
  assert.equal(manifest.display,"standalone");
  assert.equal(manifest.orientation,"any");
  for (const [file,size] of icons) {
    const data = readFileSync(join(root,file));
    assert.equal(data.toString("ascii",1,4),"PNG");
    assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[size,size]);
  }
});

test("Cài đặt, ngoại tuyến, xoay màn hình và nâng cấp",async t=>{
  let version=1, fail=false, down=false;
  const server=createServer((req,res)=>{
    const file=new URL(req.url,"http://localhost").pathname.slice(1)||"index.html";
    if (!files.has(file)) return res.writeHead(404).end();
    if (down || (fail && file==="icons/icon-512.png")) return res.writeHead(503).end();
    let body=readFileSync(join(root,file));
    if(file==="sw.js") body=body.toString().replace(/const VERSION = "[^"]+"/,'const VERSION = "test-'+version+'"');
    if(file==="index.html") body=body.toString().replace("<body>",'<body data-test-version="'+version+'">');
    res.writeHead(200,{"Content-Type":mime[extname(file)],"Cache-Control":"no-store"}).end(body);
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>server.close());
  const url="http://127.0.0.1:"+server.address().port+"/";
  const context=await chromium.launchPersistentContext("",{channel:process.env.CHROME_CHANNEL||"chrome",headless:true,reducedMotion:"reduce"});
  t.after(()=>context.close());
  const errors=[];
  context.on("page",p=>p.on("pageerror",e=>errors.push(e.message)));
  context.setDefaultTimeout(8000);
  let page=await context.newPage();
  fail=true;
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector("#offlineStatus").textContent.includes("Chưa lưu"));
  assert.equal(await page.locator(".tile").count(),118);
  fail=false;
  await page.click("#guide");
  await page.click("#checkUpdate");
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.keyboard.press("Escape");
  const devtools=await context.newCDPSession(page);
  const {errors:manifestErrors}=await devtools.send("Page.getAppManifest");
  assert.deepEqual(manifestErrors,[]);
  const {installabilityErrors}=await devtools.send("Page.getInstallabilityErrors");
  assert.deepEqual(installabilityErrors,[]);
  t.diagnostic("Chrome / installability: "+JSON.stringify(installabilityErrors));
  const cached=await page.evaluate(async()=>{
    const cache=await caches.open((await caches.keys())[0]);
    return (await cache.keys()).map(r=>new URL(r.url).pathname).sort();
  });
  assert.deepEqual(cached,["/","/manifest.json",...Array.from(icons.keys(),i=>"/"+i)].sort());
  // Tab Chrome đã có ứng dụng hoặc chưa nhận được lời nhắc cài đặt.
  const tab=await context.newPage();
  await tab.addInitScript(()=>{
    window.addEventListener("beforeinstallprompt",event=>{
      if (!event.isTrusted) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    });
  });
  await tab.goto(url);
  assert.ok(await tab.isHidden("#installBtn"));
  await tab.click("#guide");
  assert.ok(await tab.isVisible("#desktopInstallHelp"));
  assert.match(await tab.textContent("#desktopInstallHelp"),/Mở trong ứng dụng/);
  await tab.keyboard.press("Escape");
  await tab.evaluate(()=>window.dispatchEvent(new Event("beforeinstallprompt")));
  assert.ok(await tab.isVisible("#installBtn"));
  await tab.click("#installBtn");
  assert.ok(await tab.isVisible("#installGuide"));
  assert.match(await tab.textContent("#installHint"),/Mở trong ứng dụng/);
  await tab.close();
  await page.evaluate(()=>{
    const event=new Event("beforeinstallprompt",{cancelable:true});
    event.prompt=()=>window.promptShown=true;
    event.userChoice=Promise.resolve({outcome:"dismissed"});
    window.dispatchEvent(event);
  });
  await page.click("#installBtn");
  assert.equal(await page.evaluate(()=>window.promptShown),true);
  assert.ok(await page.isHidden("#installBtn"));
  assert.ok(await page.isHidden("#installGuide"));
  await page.evaluate(()=>window.dispatchEvent(new Event("beforeinstallprompt")));
  assert.ok(await page.isVisible("#installBtn"));
  await page.evaluate(()=>window.dispatchEvent(new Event("appinstalled")));
  assert.ok(await page.isHidden("#installBtn"));
  await page.close();
  down=true;
  await context.setOffline(true);
  page=await context.newPage();
  await page.goto(url+"index.html?offline=1");
  await page.waitForSelector(".tile");
  assert.equal(await page.locator(".tile").count(),118);
  await page.waitForFunction(()=>document.querySelector("#offlineStatus").textContent.includes("Đã lưu"));
  await page.fill("#query","Fe");
  await page.press("#query","Enter");
  await page.waitForSelector("#details[open]");
  await page.click("#open3d");
  assert.match(await page.textContent("#nuclide"),/Fe-56/);
  assert.equal(await page.textContent("#neutrons"),"30");
  await page.selectOption("#layer3d","3d");
  await page.click("#zoomIn");
  assert.equal(await page.textContent("#zoomLabel"),"125%");
  await page.click("#home3d");
  await page.click("#viewSample");
  const scene=page.locator("#scene");
  assert.equal(await page.textContent("#sampleTitle"),"Sắt kim loại");
  await page.waitForFunction(()=>{
    const c=document.querySelector("#scene");
    return c.getContext("2d").getImageData(c.width/2,c.height/2,1,1).data[3]>0;
  });
  if(await page.isVisible("#azimuth")){
    const original=await scene.evaluate(c=>c.toDataURL());
    await page.fill("#azimuth","60");
    assert.equal(await page.textContent("#lightAngle"),"60°");
    await page.waitForFunction(value=>document.querySelector("#scene").toDataURL()!==value,original);
    await page.click("#home3d");
    assert.equal(await page.textContent("#lightAngle"),"0°");
  }
  await page.click("#largeScene");
  assert.equal(await page.getAttribute("#largeScene","aria-pressed"),"true");
  assert.ok(await page.isHidden("#sampleReadout"));
  await page.click("#largeScene");
  assert.ok(await page.isVisible("#sampleReadout"));
  const before=await scene.evaluate(canvas=>canvas.toDataURL());
  await scene.press("ArrowRight");
  await page.waitForFunction(value=>document.querySelector("#scene").toDataURL()!==value,before);
  await page.click("#viewNext");
  assert.match(await page.textContent("#viewTitle"),/^Co /);
  await page.click("#viewPrev");
  await page.click("#viewAtom");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#viewer",{state:"hidden"});
  assert.ok(await page.isVisible("#details"));
  await page.keyboard.press("Escape");
  await page.click("#balanceBtn");
  await page.fill("#equation","Fe + O2 -> Fe2O3");
  await page.press("#equation","Enter");
  assert.equal(await page.textContent(".balanced"),"4Fe + 3O₂ → 2Fe₂O₃");
  await page.keyboard.press("Escape");
  await page.click("#molBtn");
  await page.fill("#formula","H2O");
  await page.press("#formula","Enter");
  assert.match(await page.textContent("#molOutput"),/18.015/);
  await page.keyboard.press("Escape");
  await page.click("#compareBtn");
  await page.selectOption("#addElement",{index:1});
  await page.keyboard.press("Escape");
  await page.click("#filterBtn");
  await page.selectOption("#period",{index:1});
  await page.click("#theme");
  for (const [width,height] of [[320,640],[360,740],[390,844],[844,390],[768,1024],[1024,768],[1141,740],[1366,768]]) {
    await page.setViewportSize({width,height});
    const layout=await page.evaluate(()=>({
      pageWidth:document.documentElement.scrollWidth,
      overflows:[...document.querySelectorAll(".bar,.controls,.actions-study,.action,#filters")]
        .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.className)
    }));
    assert.deepEqual(layout,{pageWidth:width,overflows:[]},String(width));
  }
  await page.goto(url);
  assert.equal(await page.locator(".tile").count(),118);
  assert.ok(await page.locator("html.light").count());
  await page.click("#guide");
  await page.click("#checkUpdate");
  assert.match(await page.textContent("#offlineStatus"),/ngoại tuyến/);
  await page.keyboard.press("Escape");
  down=false;
  await context.setOffline(false);
  await page.waitForFunction(()=>!document.querySelector("#checkUpdate").disabled);
  await page.evaluate(()=>caches.open("unrelated-cache").then(()=>true));
  // Nếu thiếu tài nguyên, bản đang dùng phải được giữ nguyên.
  fail=true;
  version=2;
  await page.click("#guide");
  await page.click("#checkUpdate");
  await page.waitForFunction(()=>document.querySelector("#offlineStatus").textContent.includes("chưa thành công"));
  assert.equal(await page.getAttribute("body","data-test-version"),"1");
  assert.ok(await page.isHidden("#updateNotice"));
  fail=false;
  version=3;
  await page.click("#checkUpdate");
  await page.keyboard.press("Escape");
  await page.click("#later");
  assert.equal(await page.getAttribute("body","data-test-version"),"1");
  await page.click("#guide");
  await page.click("#checkUpdate");
  await page.click("#applyUpdate");
  await page.waitForSelector('body[data-test-version="3"]');
  const keys=await page.evaluate(()=>caches.keys());
  assert.equal(keys.length,2);
  assert.ok(keys.includes("unrelated-cache"));
  await context.setOffline(true);
  await page.reload();
  assert.equal(await page.getAttribute("body","data-test-version"),"3");
  assert.equal(await page.locator(".tile").count(),118);
  await context.setOffline(false);
  for (const device of ["iPhone","iPad","Android","standalone"]) {
    const p=await context.newPage();
    await p.addInitScript(name=>{
      Object.defineProperty(navigator,"userAgent",{value:name==="iPad" ? "Macintosh" : name});
      // Mô phỏng trình duyệt Android không cung cấp lời nhắc gốc.
      if(name==="Android") window.addEventListener("beforeinstallprompt",event=>{
        event.preventDefault();
        event.stopImmediatePropagation();
      });
      if(name==="iPad") {
        Object.defineProperty(navigator,"platform",{value:"MacIntel"});
        Object.defineProperty(navigator,"maxTouchPoints",{value:5});
      }
      if(name==="standalone") Object.defineProperty(navigator,"standalone",{value:true});
    },device);
    await p.setViewportSize({width:375,height:667});
    await p.goto(url);
    if(device==="standalone") assert.ok(await p.isHidden("#installBtn"));
    else {
      await p.click("#installBtn");
      if(device==="Android") assert.match(await p.textContent("#installHint"),/Chrome/);
      else assert.ok(await p.isVisible("#iosGuide"));
    }
    await p.close();
  }
  assert.deepEqual(errors,[]);
});
