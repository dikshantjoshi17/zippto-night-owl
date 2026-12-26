PRAGMA temp_store=MEMORY;
CREATE TABLE ranked AS SELECT o.*,s.city AS market,
CASE WHEN created_at LIKE '%Z' THEN datetime(created_at,'+330 minutes') ELSE created_at END AS ist,
row_number() OVER(PARTITION BY order_id ORDER BY o.rowid) AS rn
FROM orders o LEFT JOIN stores s USING(store_id);
CREATE TABLE refunds AS SELECT replace(order_id,'-R','') AS parent,-gmv AS refund FROM ranked WHERE rn=1 AND status='REFUNDED' AND is_test='False';
CREATE UNIQUE INDEX parent_idx ON refunds(parent);
CREATE TABLE clean AS SELECT order_id,customer_id,store_id,market AS city,ist,date(ist) AS dt,
CAST(substr(ist,12,2) AS INT) AS hr,gmv,discount,delivery_fee,coalesce(refund,0) AS refunded,
delivered_minutes<=promised_minutes AS timely
FROM ranked LEFT JOIN refunds ON order_id=parent WHERE rn=1 AND status='DELIVERED' AND is_test='False';
CREATE TABLE nights AS WITH RECURSIVE days(dt) AS (VALUES('2026-09-28') UNION ALL SELECT date(dt,'+1 day') FROM days WHERE dt<'2026-11-22')
SELECT s.store_id,s.city,d.dt,fixed,count(order_id) AS n FROM stores s CROSS JOIN days d CROSS JOIN costs
LEFT JOIN clean c ON c.store_id=s.store_id AND c.dt=d.dt AND c.hr<4
WHERE night_enabled='True' GROUP BY s.store_id,d.dt;
CREATE UNIQUE INDEX slot ON nights(store_id,dt);
CREATE TABLE launch AS WITH base AS (
SELECT c.*,CASE WHEN hr<4 THEN 'Night' ELSE 'Day' END AS band,
9+CAST((julianday(c.dt)-julianday('2026-09-28'))/7 AS INT) AS wk,experiment_group AS arm,
goods*(gmv-discount)+delivery_fee AS revenue,rider_cost_per_order AS rider,pack,
CASE WHEN hr<4 THEN 1.0*nights.fixed/n ELSE 0 END AS rent
FROM clean c JOIN experiment_assignment USING(customer_id) JOIN cost_rider_by_hour ON hr=hour CROSS JOIN costs
LEFT JOIN nights ON nights.store_id=c.store_id AND nights.dt=c.dt WHERE ist>='2026-09-28')
SELECT *,revenue-rider-pack AS variable,revenue-rider-pack-rent AS cm FROM base;
CREATE VIEW economics AS SELECT city,band,count(*) AS orders,sum(variable)-CASE WHEN band='Night' THEN (SELECT sum(fixed) FROM nights n WHERE n.city=l.city) ELSE 0 END AS margin FROM launch l GROUP BY city,band;
CREATE TABLE users AS WITH pre AS (SELECT customer_id,count(*) AS prior FROM clean WHERE dt<'2026-09-28' GROUP BY customer_id)
SELECT a.customer_id,experiment_group AS arm,c.city,coalesce(prior,0) AS prior,count(order_id) AS freq,count(order_id)>0 AS converted,coalesce(sum(gmv),0) AS basket,coalesce(sum(cm),0) AS profit,coalesce(sum(variable),0) AS incremental
FROM experiment_assignment a JOIN customers c USING(customer_id) LEFT JOIN pre USING(customer_id) LEFT JOIN launch l ON a.customer_id=l.customer_id AND band='Night' GROUP BY a.customer_id;
