import http.server,os
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def do_GET(s):
        o=b'ok v1 busy=0/0 active=0 slots='+os.environ.get('WORK_SLOTS','').encode(); s.send_response(200); s.send_header('Content-Length',str(len(o))); s.end_headers(); s.wfile.write(o)
http.server.ThreadingHTTPServer(('127.0.0.1',int(os.environ['PORT'])),H).serve_forever()
