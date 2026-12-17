// Local development only. Serve the game's public assets and modules, never
// project notes, loose reference photos, tests or neighbouring workspaces.
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const files=new Set(execFileSync('git',['ls-files','-z','--','assets','vendor'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean));
for(const ext of ['.webp','.mp4','-540p.mp4'])files.add('assets/gugu-micky'+ext);
files.add('index.html');files.add('tour.html');files.add('style.css');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff',
  '.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.mp4':'video/mp4','.json':'application/json'};
const port=Number(process.argv[2]??8451);
createServer(async(req,res)=>{
  try{
    const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
    // Source modules change between revisions and may not be staged yet.
    // Resolve every request against the live source, not a startup snapshot.
    if(!files.has(name)&&!/^src\/[a-zA-Z0-9-]+\.js$/.test(name)){
      res.writeHead(404).end();return;
    }
    const data=await readFile(resolve(root,name));
    const headers={'Content-Type':types[extname(name)]||'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
    let start=0,end=data.length-1;
    if(range){
      start=range[1]?Number(range[1]):Math.max(0,data.length-Number(range[2]));
      if(range[1]&&range[2])end=Math.min(end,Number(range[2]));
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+data.length}).end();return;}
      headers['Content-Range']='bytes '+start+'-'+end+'/'+data.length;
    }
    headers['Content-Length']=end-start+1;
    res.writeHead(range?206:200,headers);
    res.end(req.method==='HEAD'?undefined:data.subarray(start,end+1));
  }catch(e){
    res.writeHead(e.code==='ENOENT'?404:500).end();
  }
}).listen(port,'127.0.0.1',()=>console.log('Assembly Park at http://127.0.0.1:'+port+'/'));
