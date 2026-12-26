import fs from 'node:fs'
let cube=new Map()
for(let line of fs.readFileSync('dashboard.csv','utf8').trim().split('\n').slice(1)){
 let [city,w,b,a,s,h,u,g,m,t,r]=line.split(',')
 for(let [c,store] of [['All','All'],[city,'All'],[city,s]])for(let wk of ['All',w])for(let band of ['All',b])for(let arm of ['All',a]){
 let id=[c,wk,band,arm,store].join()
 if(!cube.has(id))cube.set(id,{n:0,g:0,m:0,t:0,r:0,users:new Map(),repeat:0})
 let x=cube.get(id);x.n++;x.g+=+g;x.m+=+m;x.t+=+t;x.r+=+r
 let n=x.users.get(u)||0;if(n===1)x.repeat++;x.users.set(u,n+1)
 }}
let out=['City,Week,Band,Group,Store,Orders,GMV,AOV,CM per order,Repeat %,On time %,Refund %']
for(let [id,x] of cube)if(x.users.size>=10)out.push([id,x.n,...[x.g,x.g/x.n,x.m/x.n,100*x.repeat/x.users.size,100*x.t/x.n,100*x.r/x.g].map(v=>v.toFixed(4))].join())
fs.writeFileSync('summary.csv',out.join('\n'))
console.log(out.length,out.slice(0,2))
