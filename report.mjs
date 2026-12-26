import fs from 'node:fs'
const get=f=>JSON.parse(fs.readFileSync(f+'.json')), {answers,econ}=get('results'),{stats,vols}=get('stats')
let html=`<!doctype html><meta charset=utf-8><title>Zippto | Night Owl</title><style>
@page{size:A4;margin:0}body{margin:0;font:14px/1.41 Arial;color:#152942}section{box-sizing:border-box;padding:42px 49px;height:1115px;break-after:page;position:relative}section:last-child{break-after:auto}header,footer{font:bold 12px Arial;letter-spacing:1.6px;color:#08786f;border-top:4px solid;padding:14px 0}footer{position:absolute;bottom:25px;left:49px;right:49px;border-top:1px solid #ddd;color:#53667a}h1{font-size:33px;letter-spacing:-1px;line-height:1.12;margin:21px 0}h2{font-size:19px;margin:25px 0 6px}p{margin:8px 0 14px}aside{background:#e4f5f1;padding:17px;font-size:17px;border-left:4px solid #08786f;margin:18px 0}table{border-collapse:collapse;width:100%;font:13px/1.35 Arial;font-variant-numeric:tabular-nums}td,th{text-align:right;padding:7px 4px;border-bottom:1px solid #d6e0e7}td:first-child,th:first-child{text-align:left}th{background:#183451;color:white}tr:nth-child(even){background:#f2f6f9}code{display:block;font:12px/1.35 Consolas;white-space:pre-wrap;text-align:left}strong{color:#00746c}article{padding:10px 0;border-bottom:1px solid #acc4cc}article div{margin:5px 0;font-weight:bold;color:#08786f}small{font-size:13px}*{print-color-adjust:exact}section:last-child td,section:last-child th{padding:4px 3px;font-size:12px}section:last-child h2{margin-top:14px}section:last-child p{font-size:13px}</style>`
let page=0
function add(label,title,body){html+=`<section><header>ZIP P T O　 /　 NIGHT OWL　　 ·　　 ${label}</header><h1>${title}</h1>${body}<footer>STRATEGY & ANALYTICS　　 /　　 28 SEP – 22 NOV 2026　　 ·　　 IST　　 /　　 0${++page}</footer></section>`}
function table(cols,rows){return '<table><tr>'+cols.split('|').map(c=>'<th>'+c+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>'}
add('CFO MEMO','Keep a smaller night pilot and restore the delivery fee',`
<aside><b>Decision</b>　Keep Bengaluru open at the standard fee. Test fewer open stores in Mumbai. Pause the lowest-volume sites in Hyderabad and Gurugram where staffing costs can be avoided.</aside>
<h2>1　Night demand falls short of break-even</h2>
<p>Customers placed 29,343 night orders in eight weeks. Each generated ₹48.71 after rider and packaging costs, but overnight staffing cost ₹70.23 per order. The total loss was <b>₹631,513</b>. Day orders contributed ₹97.17 each.</p>
${table('City|Night orders|Orders / store-night|CM / order|Total CM', [['Bengaluru','10,070','45.0','−₹1.77','−₹17,816'],['Mumbai','8,973','40.1','−₹9.41','−₹84,422'],['Gurugram','5,239','23.4','−₹50.65','−₹265,380'],['Hyderabad','5,061','22.6','−₹52.14','−₹263,896']])}
<h2>2　Two cities account for 84% of the loss</h2>
<p>Hyderabad and Gurugram averaged about half the network break-even volume of 47.2 orders per store-night at current unit economics. Bengaluru was within ₹2 per order of breaking even. Test each store against its own cost and demand before changing coverage.</p>
<h2>3　The fee waiver bought orders at a loss</h2>
<p>Free delivery raised orders per assigned user by 14.86%. Even before fixed costs, contribution fell ₹12.48 per assigned user. The weekly order difference was nearly zero by week 16. The 85.72% repeat rate among night buyers alone cannot establish a lasting effect of the offer.</p>
<h2>Risks and next decision</h2>
<p>Closing stores could lengthen delivery times and lose profitable orders if staffing is already committed. Run a four-week store-level test with matched areas. Track avoidable costs, total day-plus-night contribution, refunds and on-time delivery. Expand only where contribution stays positive without worse service.</p>`)
add('DATA QUALITY','From 340,249 rows to 316,981 deliveries',`
${table('Step|Removed or separated|Remaining', [['Raw order file','—','340,249'],['Keep one row per order ID','3,702','336,547'],['Exclude tests','900','335,647'],['Exclude cancellations','8,661','326,986'],['Separate refunds','10,005','316,981'],['Restrict to launch onward','143,255','173,726'],['Split by local order time','144,383 day','29,343 night']])}
<h2>How the cleaning rules affect the answers</h2>
<p><b>Order identity.</b> Duplicate rows included 3,477 delivered, 102 cancelled and 123 refund records. Repeated IDs agreed on normalized time, customer, store, GMV, discount, fee, status, test flag and delivery duration. The first source row was retained. Of 917 raw test rows, 17 had already been removed.</p>
<p><b>Time.</b> Add 330 minutes to 102,224 raw timestamps ending in Z. Leave 238,025 local timestamps unchanged. Apply the launch cutoff after conversion. Midnight is included and 04:00 belongs to day. Weeks start Monday.</p>
<p><b>City.</b> All stores matched. The store directory resolved 13 raw labels to four cities, correcting 102,359 raw rows or 101,238 unique records. Examples include BLR, Bombay, Gurgaon and Hyd, plus case and whitespace differences.</p>
<p><b>Refunds.</b> Strip the -R suffix and join the positive magnitude to the original delivery. All 10,005 unique refunds matched. Attribute each to the original city and local order time. Subtract once for net GMV. Use gross GMV for AOV.</p>
<h2>AI use and verification</h2>
<p>AI drafted the SQL, dashboard and statistical calculations. An initial exact-row deduplication check found only 1,133 redundant rows. Comparing IDs exposed 2,569 more. The final model uses IDs and canonical cities. Cross-checks reconciled the experiment counts to 29,343 orders and store allocations to ₹2,060,800.</p>`)
let titles=['Delivered orders · all 16 weeks','Net GMV by city · ranked in INR','Night share of orders (%)','Average GMV per order (₹)','On-time deliveries (%)','Contribution per order (₹)','Lowest night contribution per order (₹)','Night buyers with two or more orders (%)','Refunded GMV / gross GMV (%)','Duplicate rows removed · all statuses','UTC timestamps · raw rows','Night orders per assigned user and relative lift']
for(let [a,b] of [[0,6],[6,12]])add('ANSWER TABLE　 /　 SQLITE', 'Questions '+(a+1)+'–'+b,`<small>Run model.sql first. Results use launch weeks 9–16 unless marked otherwise.</small>`+answers.slice(a,b).map(({sql,rows},i)=>`<article><b>${i+a+1}　${titles[i+a]}</b><div>${rows.map((r,j)=>(a+i===1?(j+1)+'. ':'')+Object.entries(r).map(([k,v])=>(i+a===11?k+' ':'')+(typeof v==='number'?v.toLocaleString('en-US',{maximumFractionDigits:6}):v)).join(' ')).join('　 ·　 ')}</div><code>${sql.replaceAll('<','&lt;')}</code></article>`).join(''))
add('UNIT ECONOMICS','Every city lost money at night',`<p>Amounts in INR per delivery. The cost sheet applies a 22% goods margin to discounted GMV and adds the delivery fee in full.</p>
<h2>From basket to net revenue</h2>
${table('City|Band|Orders|GMV|Discount|Fee|Revenue',econ.map(r=>Object.values(r).slice(0,7).map((x,i)=>i>2?x.toFixed(2):x)))}
<h2>From net revenue to contribution</h2>
${table('City|Band|Revenue|Rider|Pack|Store|CM',econ.map(r=>[r.city,r.band,...Object.values(r).slice(6).map(x=>x.toFixed(2))]))}
<aside>Night　 ₹113.71 revenue − ₹58 rider − ₹7 packaging − ₹70.23 store = <b>−₹21.52</b> per delivery.</aside>
<p>Hourly rider rates use the local placement hour. The store calendar includes 16 enabled stores × 56 nights × ₹2,300, including any empty nights. All 896 slots had deliveries. Each order shares its own store-night cost equally. City totals deduct the full calendar independently.</p>
<p>Refunds reduce net GMV. The supplied revenue formula uses GMV less discounts, so no additional refund deduction enters contribution. On-time means actual minutes ≤ promised minutes, which may differ across bands.</p>`)
let head='Metric|Control|Free|Difference|95% low|95% high|p'
add('EXPERIMENT','More orders, lower contribution',`<p>All 42,000 assigned users enter the analysis, including zero-order users. Control had 20,902 users and 13,589 night orders. Free delivery had 21,098 users and 15,754 orders. A 50/50 split is plausible (χ² = 0.915, p ≈ 0.34). Pre-launch frequency was similar. These checks cannot prove randomization.</p>
${table(head,stats.slice(0,7))}
<p>Differences are free minus control. Conversion is any night order (4,426 control buyers and 4,542 free), with differences in percentage points. AOV and CM are in INR. Conversion and basket size show no clear change. Allocated CM includes shared fixed costs, so use the before-rent result for the short-run fee decision.</p>
<h2>Does the frequency lift persist?</h2>
${table(head,stats.slice(7))}
<p>Average weekly lift fell by 0.0119 orders per user in weeks 13–16 versus 9–12. The comparison uses each user’s late minus early average. This is consistent with novelty. Eight weeks cannot establish long-term retention.</p>
<small>Two-sided normal tests with independent user-level sample variances and 95% intervals. For per-order ratios, each user contributes (total − group ratio × orders) / mean orders to the variance estimate. Buyer mix may change. Shared store costs create dependence. Weekly comparisons are exploratory and unadjusted.</small>
<h2>Four-week demand baseline</h2><p>Last four weeks: ${vols.slice(-4).join(', ')}. Holding coverage and fees constant, the trailing mean projects 3,570 orders each week for weeks 17–20, or 14,280 total. Reforecast after any policy change.</p>`)
fs.writeFileSync('report.html',html.replaceAll('ZIP P T O','ZIPPTO'))


