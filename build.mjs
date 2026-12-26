import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
const db=new DatabaseSync(':memory:'),q=s=>db.prepare(s).all(),run=s=>db.exec(s),read=f=>fs.readFileSync(f,'utf8'),save=fs.writeFileSync
const dir=process.argv[2]+'/',cost=JSON.parse(read(dir+'cost_sheet.json'))
for(let name of ['orders','stores','experiment_assignment','customers','cost_rider_by_hour']){
 let [head,...rows]=read(dir+name+'.csv').trim().split(/\r?\n/),cols=head.split(',')
 run('begin;create table '+name+'('+cols.map(c=>c+(['gmv','discount','delivery_fee','promised_minutes','delivered_minutes','hour','rider_cost_per_order'].includes(c)?' real':' text')).join()+')')
 let ins=db.prepare('insert into '+name+' values('+cols.map(()=>'?').join()+')')
 for(let row of rows)ins.run(...row.split(','))
 run('commit')
}
run('create table costs(goods,pack,fixed)')
db.prepare('insert into costs values(?,?,?)').run(cost.gross_margin_on_goods,cost.packaging_cost_per_order,cost.night_store_cost_per_store_per_night_inr)
if(process.env.AUDIT) for(let sql of ["select status,is_test,count(*),count(distinct order_id) from orders group by 1,2","select city,count(*) from orders group by 1","select count(*) from (select distinct * from orders)","select city,night_enabled,count(*) from stores group by 1,2","select experiment_group,count(*) from experiment_assignment group by 1"]) console.table(q(sql))
run(read('model.sql'))
let answers=read('answers.sql').trim().split(/\r?\n\r?\n/).map(sql=>({sql,rows:q(sql)}))
let audit=["select count(*),sum(city<>market),sum(market is null),sum(is_test='True'),sum(rn=1 and city<>market) from ranked","select count(*),sum(n=0),sum(fixed) from nights","select count(*),sum(refunded>0),sum(dt>='2026-09-28'),max(dt) from clean","select band,count(*),sum(rent),avg(cm),sum(cm is null),avg(variable),sum(cm) from launch group by band","select count(*) from (select order_id from ranked group by order_id having count(distinct ist||customer_id||store_id||gmv||discount||delivery_fee||status||is_test||delivered_minutes)>1)","select arm,count(*),sum(converted),sum(freq),avg(prior),avg(profit),avg(incremental) from users group by arm","select * from economics"].map(q)
console.log(JSON.stringify([answers.map(x=>x.rows),audit]))
save('results.json',JSON.stringify({answers,audit,users:q('select * from users'),weekly:q("select wk,arm,customer_id,count(*) as n from launch where band='Night' group by 1,2,3"),econ:q("select city,band,count(*) as n,avg(gmv),avg(discount),avg(delivery_fee),avg(revenue),avg(rider),avg(pack),avg(rent),avg(cm) from launch group by 1,2")}))
save('dashboard.csv',['city,wk,band,arm,store,hr,user,gmv,cm,timely,refund',...q("select city,wk,band,arm,store_id,hr,customer_id,gmv,cm,timely,refunded from launch").map(r=>Object.values(r).join())].join('\n'))
import('./aggregate.mjs')

