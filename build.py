import glob,os
d=os.path.dirname(os.path.abspath(__file__))
head=open(d+'/src/head.html').read()
js=''.join(open(f).read()+'\n' for f in sorted(glob.glob(d+'/src/*.js')))
open(d+'/index.html','w').write(head+'<script>\n{\n'+js+'}\n</script>\n</body>\n</html>\n')

