export const poses=['Rest','Open palm','Index','Two fingers','Three fingers','Little finger']
export const needs=['Assistance','Water','Food','Comfort','Discomfort']
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
export function features(hand){
 if(!hand?.length)return null
 const p=hand.map(({x,y,z})=>[x,y,z])
 return [5,9,13,17].map(i=>{
  const length=[0,1,2].reduce((s,j)=>s+dist(p[i+j],p[i+j+1]),0)
  return dist(p[i],p[i+3])/length
 })
}
export function fit(rows,type){
 const groups=poses.map((_,i)=>rows.filter(r=>r.y===i))
 if(groups.some(g=>g.length<5))throw Error('Need five samples per class in training')
 const points=type==='KNN'?rows.map(({x,y})=>({x,y})):groups.map((g,y)=>({y,x:g[0].x.map((_,j)=>g.reduce((s,r)=>s+r.x[j],0)/g.length)}))
 return {type,points}
}
export function predict(model,x){
 if(!x?.every(Number.isFinite))return -1
 const ranked=model.points.map(p=>[dist(p.x,x),p.y]).sort((a,b)=>a[0]-b[0])
 const [d,y]=ranked[0]
 if(d>.43)return -1
 if(model.type==='KNN'){
 const votes=poses.map((_,i)=>ranked.slice(0,5).filter(r=>r[1]===i).length)
 return Math.max(...votes)>=4?votes.indexOf(Math.max(...votes)):-1
 }
 return ranked[1][0]-d>.09?y:-1
}
export function gate(){
 let last=-1,start=0,locked=-1,previous=-Infinity
 return (y,t)=>{
 if(y!==last||t-previous>550){start=t;last=y}
 previous=t
 if(t-start<850||y<0)return
 if(!y)locked=-1
 else if(y!==locked){locked=y;return y}
 }
}
