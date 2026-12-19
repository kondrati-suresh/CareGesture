const http=require('node:http'),fs=require('node:fs')
module.exports=http.createServer((req,res)=>{
 const name=req.url==='/'?'index.html':req.url.slice(1)
 if(!['index.html','app.mjs','core.mjs','model.json'].includes(name))return res.writeHead(404).end()
 res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('json')?'application/json':'text/javascript')
 res.end(fs.readFileSync(__dirname+'/'+name))
}).listen(Number(process.env.PORT||4173),'127.0.0.1')

