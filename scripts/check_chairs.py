import os, psycopg2
conn = psycopg2.connect(host="postgres", dbname="postgres", user="postgres", password="123456789")
cur = conn.cursor()
cur.execute("SELECT title, image_url FROM products WHERE category='chair'")
for r in cur.fetchall():
    print(r[0], "->", r[1])
conn.close()
