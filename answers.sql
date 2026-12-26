SELECT count(*) AS delivered FROM clean;

SELECT city, round(sum(gmv-refunded),2) AS net_gmv FROM launch GROUP BY city ORDER BY net_gmv DESC;

SELECT round(100.0*avg(band='Night'),4) AS night_pct FROM launch;

SELECT band,round(avg(gmv),2) AS aov FROM launch GROUP BY band;

SELECT band,round(100*avg(timely),3) AS on_time_pct FROM launch GROUP BY band;

SELECT band,round(sum(margin)/sum(orders),2) AS cm_per_order FROM economics GROUP BY band;

SELECT city,round(margin/orders,2) AS night_cm FROM economics WHERE band='Night' ORDER BY margin/orders LIMIT 1;

SELECT round(100*avg(freq>=2),3) AS repeat_pct FROM users WHERE freq>0;

SELECT band,round(100.0*sum(refunded)/sum(gmv),3) AS refund_pct FROM launch GROUP BY band;

SELECT count(*) AS duplicates FROM ranked WHERE rn>1;

SELECT count(*) AS utc_rows FROM orders WHERE created_at LIKE '%Z';

WITH rates AS (SELECT arm,avg(freq) AS f FROM users GROUP BY arm), pair AS (SELECT max(CASE WHEN arm='free_delivery' THEN f END) AS t,max(CASE WHEN arm='control' THEN f END) AS c FROM rates) SELECT round(t,6) AS free,round(c,6) AS control,round(100*(t/c-1),3) AS lift_pct FROM pair;
