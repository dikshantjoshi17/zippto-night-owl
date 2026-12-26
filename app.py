import pandas as pd
import streamlit as st
from pathlib import Path
st.set_page_config(page_title="Zippto | Night Owl",layout="wide")
d=pd.read_csv(Path(__file__).with_name("summary.csv"),dtype={"Week":str})
st.caption("ZIPPTO   /   NETWORK PERFORMANCE     •     28 SEP – 22 NOV 2026     •     IST")
st.title("Night Owl economics")
st.sidebar.header("Explore deliveries")
filters={}
for k in ["City","Week","Band","Group"]:
    opts=sorted(set(d[k])-{"All"},key=int if k=="Week" else str)
    filters[k]=st.sidebar.selectbox(k,["All"]+opts,index=2 if k=="Band" else 0)
filters["Store"]="All"
if filters["City"]!="All":
    filters["Store"]=st.sidebar.selectbox("Store",["All"]+sorted(set(d[d.City==filters["City"]].Store)-{"All"}))
def subset(split=None):
    x=d
    for k,v in filters.items():
        if k==split:
            x=x[x[k]!="All"]
        elif k=="Store" and split=="City":
            x=x[x.Store=="All"]
        else:
            x=x[x[k]==v]
    if split=="Week":
        x=x.assign(Week=x.Week.astype(int)).sort_values("Week")
    return x
x=subset()
if x.empty:
    st.info("No reportable deliveries. Try a broader selection.")
    st.stop()
metrics=list(d.columns[5:])
for col,k,v,fmt in zip(st.columns(7),metrics,x.iloc[0,5:],['{:,}','₹{:,.0f}','₹{:,.2f}','₹{:,.2f}','{:.2f}%','{:.2f}%','{:.2f}%']):
    col.metric(k,fmt.format(v))
st.caption("Night covers 00:00 to 03:59 IST. Repeat counts buyers with two or more orders in the selection. Groups below ten buyers are hidden.")
metric=st.selectbox("Compare",metrics,index=3)
a,b=st.columns(2)
a.subheader("Across cities")
a.bar_chart(subset("City"),x="City",y=metric)
b.subheader("Across weeks")
b.line_chart(subset("Week"),x="Week",y=metric)
st.caption("Each comparison shows all values of its own dimension. City comparison clears the store filter. Select a city to drill into stores.")
key=st.selectbox("Breakdown",["City","Week","Band","Group"]+(["Store"] if filters["City"]!="All" else []))
out=subset(key)[[key]+metrics]
st.dataframe(out.round(2),hide_index=True,use_container_width=True)
st.download_button("Download breakdown",out.to_csv(index=False),"breakdown.csv")
st.caption("For experiment results including users with zero orders, see the report.")
