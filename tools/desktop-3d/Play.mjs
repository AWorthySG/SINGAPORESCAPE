// Private desktop distribution only. The public site never includes this
// server or its store. Keep the browser, account and art on the same device.
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { execFile } from 'node:child_process';
import { makeAuthHandler, makeSaveHandler } from './private/accounts.js';
import { memoryStore } from './private/store.js';

const base=dirname(fileURLToPath(import.meta.url));
const site=join(base,'game')+sep;
const data=join(homedir(),'.a-worthy-adventure-3d');
const records=join(data,'profiles.json'),keyFile=join(data,'session.key');
const host='127.0.0.1',port=8273,origin='http://'+host+':'+port;
const url=origin+'/?view=3d';
const type={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2',
  '.ico':'image/x-icon','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.webm':'video/webm',
};
const manifest=JSON.parse(readFileSync(join(site,'content-pack-files.json'),'utf8'));
const art=new Map();
let next=0;
for(const {count,hash} of manifest.parts) {
  const file=join(site,'assets','content-pack',hash+'.bin');
  let offset=0;
  for(let i=0;i<count;i++){
    const {bytes,url}=manifest.files[next++];
    art.set(url,{file,offset,bytes});offset+=bytes;
  }
}
const store=memoryStore();
let routes;
function openProfiles(){
  mkdirSync(data,{recursive:true,mode:0o700});
  if(!existsSync(keyFile))writeFileSync(keyFile,randomBytes(48).toString('hex'),{flag:'wx',mode:0o600});
  const secret=readFileSync(keyFile,'utf8');
  if(existsSync(records)){
    for(const [key,entry] of JSON.parse(readFileSync(records,'utf8'))){
      if(!entry.exp||entry.exp>Date.now())store.map.set(key,entry);
    }
  }
  // Save a complete revision before returning success. The revision,
  // save body and metadata already change together in saveCas.
  const temporary=records+'.new';
  for(const method of ['set','incr','take','setEx','saveCas']){
    const change=store[method];
    store[method]=async(...args)=>{
      const result=await change(...args);
      const current=Date.now();
      const rows=Array.from(store.map).filter(([,v])=>!v.exp||current<v.exp);
      writeFileSync(temporary,JSON.stringify(rows),{mode:0o600,flush:true});
      renameSync(temporary,records);
      return result;
    };
  }
  const deps=()=>({store,secret,now:Date.now});
  routes=new Map([['api/auth',makeAuthHandler(deps)],['api/save',makeSaveHandler(deps)]]);
}
function serve(req,res,path) {
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
  const entry=art.get(path);
  const file=entry?.file??resolve(site,path);
  if(!file.startsWith(site)||path.split('/').some(p=>p.startsWith('.'))){res.writeHead(403).end();return;}
  let size=entry?.bytes;
  if(size===undefined){
    const info=statSync(file,{throwIfNoEntry:false});
    if(!info?.isFile()){res.writeHead(404).end();return;}
    size=info.size;
  }
  const offset=entry?.offset??0;
  let start=0,end=size-1;
  const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  if(range&&size){
    start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
    if(range[1]&&range[2])end=Math.min(size-1,Number(range[2]));
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
  }
  res.writeHead(range&&size?206:200,{
    'Content-Type':type[extname(path)]||'application/octet-stream',
    'Content-Length':end-start+1,'Accept-Ranges':'bytes',
    'Cache-Control':path.startsWith('assets/content-pack/')?'public, max-age=31536000, immutable':'no-cache',
  });
  if(req.method==='HEAD'||!size){res.end();return;}
  const stream=createReadStream(file,{start:start+offset,end:end+offset});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}
const server=createServer(async(req,res)=>{
  res.setHeader('Content-Security-Policy',"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data:; frame-ancestors 'none'; object-src 'none'; form-action 'self'");
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.headers.host!==host+':'+port||req.headers.origin&&req.headers.origin!==origin) {
    res.writeHead(403).end();return;
  }
  let path,requested;
  try {
    requested=new URL(req.url,origin);
    path=decodeURIComponent(requested.pathname).slice(1)||'index.html';
  }
  catch { res.writeHead(400).end();return; }
  try {
    // Keep a trailing slash in the browser so relative asset links work
    // equally from the launch page, a bookmark or the terminal.
    if(path==='preview-3d'||path==='gallery-3d'){
      res.writeHead(302,{Location:'/'+path+'/'+requested.search}).end();return;
    }
    if(path==='preview-3d/'||path==='gallery-3d/')path+='index.html';
    if(routes.has(path)) {
      delete req.headers['x-forwarded-for'];delete req.headers['x-real-ip'];delete req.headers['x-forwarded-host'];
      await routes.get(path)(req,res);
    } else if(path.startsWith('api/')){
      res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify({error:'Online services are only available on the hosted game.',code:'offline'}));
    } else serve(req,res,path);
  } catch {
    if(!res.headersSent)res.writeHead(500);
    res.end('The desktop copy could not open the file. Please check that it was fully extracted.');
  }
});
server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?'Port 8273 is busy. Close the other desktop copy and try again.':error.message);
  process.exitCode=1;
});
server.listen(port,host,()=>{
  openProfiles();
  console.log('\nA-Worthy Adventure · Private 3D edition\n'+url+
    '\nCreate a separate local account to save. Your profiles stay in '+data+
    '\n\nPlay without signing in'+
    '\n  57 classes    '+origin+'/preview-3d/'+
    '\n  Gallery       '+origin+'/gallery-3d/'+
    '\n  Local Arena   '+origin+'/gallery-3d/#match=arena'+
    '\n  Party bosses  '+origin+'/gallery-3d/#match=party\n'+
    '\nKeep this window open while playing. Press Ctrl+C here to stop.\n');
  const [app,args]=process.platform==='darwin'?['open',[url]]:process.platform==='win32'?['rundll32',['url.dll,FileProtocolHandler',url]]:['xdg-open',[url]];
  execFile(app,args,error=>{if(error)console.log('Open '+url+' in a browser.');});
});
