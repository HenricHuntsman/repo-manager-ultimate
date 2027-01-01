// Software-rendered Chromium qualification of the public build with production headers.
// The server listens only on loopback and the renderer is sandboxed. External network
// requests are blocked so the mobile/desktop checks exercise the public snapshot.
const { app, BrowserWindow, session } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
app.disableHardwareAcceleration();
const dist = path.resolve(__dirname, "../dist");
const report = { scope: "Public web build, loopback HTTP with Vercel headers, Electron/Chromium software rendering; not physical-device acceptance", views: [] };
const headers = Object.fromEntries(require("../vercel.json").headers.flatMap(rule => rule.headers.map(h => [h.key, h.value])));
const types = { ".html":"text/html; charset=utf-8", ".js":"application/javascript", ".css":"text/css", ".svg":"image/svg+xml", ".png":"image/png", ".ico":"image/x-icon", ".webmanifest":"application/manifest+json", ".xml":"application/xml", ".txt":"text/plain" };
const server = http.createServer((req,res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    const filename = path.resolve(dist, "." + (url.pathname === "/" ? "/index.html" : url.pathname));
    if (!filename.startsWith(dist + path.sep) || !fs.statSync(filename).isFile()) throw Error("Not found");
    res.writeHead(200, { ...headers, "Content-Type": types[path.extname(filename)] || "application/octet-stream" });
    fs.createReadStream(filename).pipe(res);
  } catch { res.writeHead(404); res.end("Not found"); }
});
const out = path.resolve("desktop-evidence");
fs.mkdirSync(out,{recursive:true});
const timer = setTimeout(() => finish(1, Error("Public browser smoke timed out")), 60000);
let done=false;
function finish(code,error) {
  if(done)return;
  done=true; clearTimeout(timer);
  if(error)report.error=String(error);
  fs.writeFileSync(path.join(out,"public-site-report.json"),JSON.stringify(report,null,2));
  console.log("Public browser qualification:", JSON.stringify(report));
  server.close();
  app.exit(code);
}
app.whenReady().then(async () => {
  try {
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    const origin="http://127.0.0.1:"+server.address().port;
    session.defaultSession.webRequest.onBeforeRequest((details,callback)=>callback({cancel:/^https?:/.test(details.url)&&!details.url.startsWith(origin+"/")}));
    const window=new BrowserWindow({width:1280,height:900,useContentSize:true,show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true}});
    let errors=[];
    window.webContents.on("console-message",(_e,level,message)=>{const value=typeof level==="object"?level.message:message;if(typeof value==="string"&&/Content Security Policy|Refused to (load|execute|apply)/i.test(value))errors.push(value);});
    for(const [name,url,heading] of [
      ["dashboard","/","Explore DragonHub projects"],
      ["landing","/dragonhub.html","Build locally."],
      ["downloads","/downloads.html","Development downloads."]
    ]){
      for(const [size,width,height] of [["desktop",1280,900],["mobile",390,844]]){
        errors=[];
        window.setContentSize(width,height);
        await window.loadURL(origin+url);
        await new Promise(resolve=>setTimeout(resolve,850));
        const details=await window.webContents.executeJavaScript(`({
          title: document.title,
          headline: document.querySelector("h1")?.innerText.replace(/\\s+/g," ") || "",
          viewport: innerWidth,
          scroll: document.documentElement.scrollWidth,
          navigation: [...document.querySelectorAll("a[href]")].some(a=>a.getAttribute("href").includes("downloads.html")) || location.pathname.endsWith("downloads.html"),
          icon: [...document.images].some(i=>i.complete&&i.naturalWidth>0),
          skipLink: !!document.querySelector('a[href="#main"],a[href="#main-content"]'),
          snapshot: location.pathname !== "/dragonhub.html" || document.getElementById("repos-status")?.innerText.includes("dated public snapshot"),
          tokenInput: !!document.querySelector('input[type=password]')
        })`);
        assert.ok(details.headline.includes(heading),name+" did not render expected headline: "+details.headline);
        assert.ok(details.scroll<=details.viewport+2,name+"/"+size+" horizontal overflow: "+details.scroll+"/"+details.viewport);
        assert.ok(details.icon&&details.skipLink&&details.navigation,name+" branding or navigation missing");
        assert.ok(details.snapshot,name+" did not retain the offline public snapshot");
        assert.equal(details.tokenInput,false,name+" exposed token UI in public build");
        assert.equal(errors.length,0,errors.join("\n"));
        const image=await window.webContents.capturePage();
        assert.ok(!image.isEmpty(),"Empty browser capture");
        fs.writeFileSync(path.join(out,name+"-"+size+".png"),image.toPNG());
        report.views.push({name,size,...details});
      }
    }
    finish(0);
  } catch(error){finish(1,error)}
});
