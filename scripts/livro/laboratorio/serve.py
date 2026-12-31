# serve o jogo e injeta um começo de teste (celular de mentira, personagem pronto, sem servidor)
import http.server, sys, os, urllib.parse
RAIZ=sys.argv[1]; PORTA=int(sys.argv[2])
INJ=lambda: open('/tmp/lab/inj.js').read()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=RAIZ,**k)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def do_GET(s):
        u=urllib.parse.urlparse(s.path)
        if u.path=='/3d/index.html':
            t=open(RAIZ+'/3d/index.html',encoding='utf8').read(); i=t.index('<head>')+6; t=t[:i]+'<script>'+INJ()+'</script>'+t[i:]
            b=t.encode(); s.send_response(200); s.send_header('Content-Type','text/html; charset=utf-8'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b); return
        return super().do_GET()
http.server.ThreadingHTTPServer(('127.0.0.1',PORTA),H).serve_forever()
