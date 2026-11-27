from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.parse import urlparse, urlencode
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta, datetime, timezone
import csv, io, json, time, threading, webbrowser
ROOT=Path(__file__).resolve().parent
SERIES=['DGS2','DGS10','DFII10','T10YIE','DFF','BAMLH0A0HYM2','DTWEXBGS','VIXCLS','NASDAQCOM','PCEPI','PCEPILFE','CPIAUCSL','UNRATE','PAYEMS']
CACHE={}; LOCK=threading.Lock(); TTL=1800

def fetch(s):
    now=time.time()
    with LOCK: old=CACHE.get(s)
    if old and now-old['fetched']<TTL: return old
    url='https://fred.stlouisfed.org/graph/fredgraph.csv?'+urlencode({'id':s,'cosd':str(date.today()-timedelta(days=550))})
    try:
        with urlopen(Request(url,headers={'User-Agent':'MacroDashboard/1.0 (personal research)'}),timeout=12) as r:
            rows=csv.reader(io.StringIO(r.read().decode('utf-8-sig'))); next(rows)
            pts=[]
            for row in rows:
                try: pts.append([row[0],float(row[1])])
                except (ValueError,IndexError): pass
        if not pts: raise ValueError('no observations')
        result={'points':pts,'fetched':now,'status':'ok'}
        with LOCK: CACHE[s]=result
        return result
    except Exception as e:
        return {**old,'status':'stale','error':str(e)} if old else {'points':[],'status':'error','error':str(e)}
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
    def do_GET(self):
        if urlparse(self.path).path=='/api/macro':
            with ThreadPoolExecutor(max_workers=6) as p: vals=list(p.map(fetch,SERIES))
            b=json.dumps({'updated':datetime.now(timezone.utc).isoformat(),'series':dict(zip(SERIES,vals))}).encode()
            self.send_response(200); self.send_header('Content-Type','application/json'); self.send_header('Cache-Control','no-store'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler); url=f'http://127.0.0.1:{server.server_port}/index.html'; print('Macro Dashboard: '+url+'\nKeep this window open. Ctrl+C to stop.',flush=True); webbrowser.open(url)
    try: server.serve_forever()
    except KeyboardInterrupt: server.server_close()
