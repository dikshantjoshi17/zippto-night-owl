# Zippto Night Owl
Read Report.pdf for the CFO decision, audit, SQL answers and experiment.
Run Streamlit with Python 3.12 from this folder using pip install -r requirements.txt then streamlit run app.py.
Deploy on Streamlit Community Cloud with app.py as the main file.

## Reproduce
Use Node 24. From this folder run the following with the extracted Zippto v1.1 files in a sibling data directory.
    
    node build.mjs ../data
    node stats.mjs
    node report.mjs

The loader handles the supplied simple CSV format. It reads both cost files, runs model.sql then answers.sql in SQLite and exports dashboard.csv plus local results.json. Stats computes user-level tests. Print report.html on A4 without browser headers. Keep raw files and results.json private. Keep dashboard.csv local. Only summary.csv is published. Repeat is computed per filter combination and groups below 10 buyers are suppressed.

