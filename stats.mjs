import fs from 'node:fs'
let {users,weekly,econ}=JSON.parse(fs.readFileSync('results.json'))
const sum=a=>a.reduce((x,y)=>x+y,0),fmt=x=>x.toFixed(4),arms=['control','free_delivery'].map(g=>users.filter(u=>u.arm==g))
function test(label,f,d=()=>1){
 let r=arms.map(a=>{let n=a.length,b=sum(a.map(d))/n,m=sum(a.map(f))/n/b;return [m,sum(a.map(u=>(f(u)-m*d(u))**2))/(n*(n-1)*b*b)]})
 let diff=r[1][0]-r[0][0],se=Math.sqrt(r[0][1]+r[1][1]),z=Math.abs(diff/se),t=1/(1+.2316419*z),p=.79788456*Math.exp(-z*z/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return [label,...[r[0][0],r[1][0],diff,diff-1.96*se,diff+1.96*se].map(fmt),p<.001?'<0.001':p.toFixed(3)]
}
let stats=[test('Pre-launch orders',u=>u.prior),test('Conversion (%)',u=>100*u.converted),test('Orders / user',u=>u.freq),test('AOV',u=>u.basket,u=>u.freq),test('CM / order',u=>u.profit,u=>u.freq),test('CM / user',u=>u.profit),test('Before rent / user',u=>u.incremental)]
for(let u of users)u.w=Array(8).fill(0)
let map=new Map(users.map(u=>[u.customer_id,u]))
for(let x of weekly)map.get(x.customer_id).w[x.wk-9]=x.n
for(let i=0;i<8;i++)stats.push(test('Week '+(9+i),u=>u.w[i]))
stats.push(test('Late minus early',u=>(sum(u.w.slice(4))-sum(u.w.slice(0,4)))/4))
let vols=Array.from({length:8},(_,i)=>sum(users.map(u=>u.w[i])))
console.log(stats.map(a=>a.join(' ')).join('\n'),vols,econ.map(a=>Object.values(a).map(v=>typeof v=='number'?v.toFixed(2):v).join(' ')))
fs.writeFileSync('stats.json',JSON.stringify({stats,vols}))
