import base64,json,re,pathlib,mimetypes,sys
P=pathlib.Path
html=P('index.html').read_text()
files={str(p):'data:'+mimetypes.guess_type(p.name)[0]+';base64,'+base64.b64encode(p.read_bytes()).decode() for f in ('atlas/*.webp','engine/*.webp','art/*.webp','fx/*.wav') for p in P().glob(f)}
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+P(m[1]).read_text()+'</script>',html)
html=html.replace('<script>', '<script>window.bundle='+json.dumps(files)+'</script><script>',1)
P(sys.argv[1]).write_text(html)
