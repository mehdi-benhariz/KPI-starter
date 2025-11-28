import sqlite3
import pandas as pd
import os
from dotenv import load_dotenv

load_dotenv()

db_path = os.getenv('DATABASE_URL', 'sqlite:///detections.sqlite').replace('sqlite:///', '')
con = sqlite3.connect(db_path)
df = pd.read_sql('SELECT * FROM detections LIMIT 5', con)
print(df)
print("-" * 20)
print(pd.read_sql('SELECT class, COUNT(*) FROM detections GROUP BY class', con))
con.close()
