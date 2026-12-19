const http=require('node:http'),fs=require('node:fs')
module.exports=http.createServer((req,res)=>{
 const name=req.url==='/'?'index.html':req.url.slice(1)
 if(!['index.html','app.mjs','core.mjs','model.json'].includes(name))return res.writeHead(404).end()
 res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('json')?'application/json':'text/javascript')
 res.end(fs.readFileSync(__dirname+'/'+name))
})
const server=module.exports
const host='127.0.0.1'
const port=Number(process.env.PORT||4173)
if(require.main===module){
 server.once('error',error=>{
  if(error.code!=='EADDRINUSE')throw error
  console.log('Port '+port+' is busy. Using an available port.')
  server.listen(0,host)
 })
 server.once('listening',()=>console.log('Open http://'+host+':'+server.address().port+'/'))
}
server.listen(port,host)

