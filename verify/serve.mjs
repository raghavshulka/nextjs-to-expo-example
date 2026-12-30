import {createServer} from "node:http"; import {readFile} from "node:fs/promises"; import {join,extname} from "node:path";
const root=process.argv[2]; const t={".js":"text/javascript",".html":"text/html",".png":"image/png",".ico":"image/x-icon",".css":"text/css"};
createServer(async(q,s)=>{const p=decodeURIComponent(new URL(q.url,"http://x").pathname);let f=join(root,p);let b;try{b=await readFile(f)}catch{f=join(root,"index.html");b=await readFile(f)}s.writeHead(200,{"Content-Type":t[extname(f)]??"application/octet-stream"});s.end(b)}).listen(8099,"127.0.0.1");
