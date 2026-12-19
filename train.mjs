import fs from 'node:fs'
import {poses,fit,predict} from './core.mjs'
let seed=23
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const rows=[]
if(process.argv[2]){
 for(const line of fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).slice(1)){
 const [id,session,label,...values]=line.split(',')
 const x=values.map(Number),y=Number(label)
 if(!id||!session||!poses[y]||x.length!==4||!x.every(v=>v>=0&&v<=1.001))throw Error('Invalid CSV')
 rows.push({id,x,y})
 }
}else{
 for(let i=0;i<8;i++){
 const bias=rand()*.18-.09
 ;['0000','1111','1000','1100','1110','0001'].forEach((bits,y)=>{
 for(let j=0;j<40;j++)rows.push({id:String(i),y,x:[...bits].map(b=>Math.min(1, (+b?.94:.44)+bias+(rand()-.5)*.32))})
 })
 }
}
const ids=[...new Set(rows.map(r=>r.id))].sort()
if(ids.length<2)throw Error('Need at least two participants')
const held=ids.slice(-Math.ceil(ids.length/4))
const train=rows.filter(r=>!held.includes(r.id)),test=rows.filter(r=>held.includes(r.id))
const div=(a,b)=>a/b||0
const results=['Centroid','KNN'].map(type=>{
 const model=fit(train,type)
 const matrix=poses.map(()=>Array(7).fill(0))
 for(const {x,y} of test){const p=predict(model,x);matrix[y][p<0?6:p]++}
 const metrics=matrix.map((row,i)=>{
 const precision=div(row[i],matrix.reduce((s,r)=>s+r[i],0)),recall=div(row[i],row.reduce((a,b)=>a+b))
 return {pose:poses[i],precision,recall,f1:div(2*precision*recall,precision+recall)}
 })
 return {type,accuracy:matrix.reduce((s,r,i)=>s+r[i],0)/test.length,macroF1:metrics.reduce((s,m)=>s+m.f1,0)/6,falseAlerts:matrix[0].slice(1,6).reduce((a,b)=>a+b),missed:matrix.slice(1).reduce((s,r,i)=>s+r.reduce((a,b)=>a+b)-r[i+1],0),metrics,matrix}
})
const source=process.argv[2]?'Collected':'Synthetic'
fs.writeFileSync('evaluation.json',JSON.stringify({source,participants:ids.length,heldCount:held.length,training:train.length,testing:test.length,results},null,2))
fs.writeFileSync('model.json',JSON.stringify({source,...fit(train,'Centroid')}))
console.table(results.map(({metrics,matrix,...r})=>r))
