import http.server,json,base64,time,threading,socketserver,socket
log=open('mock.log','w')
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def go(s):
        n=int(s.headers.get('Content-Length') or 0); b=s.rfile.read(n).decode()
        log.write(json.dumps({'m':s.command,'p':s.path,'h':dict(s.headers),'b':b})+'\n'); log.flush()
        p=s.path; code=200; o=b'ok'
        if p.startswith('/hang'): time.sleep(60); return
        if p.startswith('/half'):
            s.send_response(200); s.send_header('Content-Length','1000'); s.end_headers(); s.wfile.write(b'x'*10); s.wfile.flush(); time.sleep(60); return
        if p.startswith('/drip'):
            s.send_response(200); s.send_header('Content-Length','1000'); s.end_headers()
            for _ in range(60): s.wfile.write(b'x'); s.wfile.flush(); time.sleep(1)
            return
        if '/tunnel.txt' in p or '/backup.txt' in p:
            if s.command=='GET': o=json.dumps({'sha':'abc123','content':base64.b64encode(b'https://old-link.trycloudflare.com\nENC==\n').decode()+'\n'},indent=2).encode()
            else: code=201 if json.loads(b).get('sha')=='abc123' else 409; o=b'{\n "message": "x"\n}'
        if p.startswith('/c/'): code=int(p[3:6]); o=b'{"message":"no"}'
        if p=='/health': o=b'ok warp=off busy=0/0 ytdlp=1 active=0 guard=on'
        if p=='/__topic': o=b'ev-0123456789abcdef01234567' if s.headers.get('X-ED-Key')=='key"q\\k' else b'no'
        s.send_response(code); s.send_header('Content-Length',str(len(o))); s.end_headers(); s.wfile.write(o)
    do_GET=do_PUT=do_POST=go
class T(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True
l=socket.socket(); l.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); l.bind(('127.0.0.1',18601)); l.listen(9)   # accepts, never says a word (TLS hangs)
T(('127.0.0.1',18600),H).serve_forever()
