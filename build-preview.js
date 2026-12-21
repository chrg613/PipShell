// Embed all runtime assets for the offline, simulated preview.
const fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
let html=read('app/index.html')
  .replace("script-src 'self'", "script-src 'unsafe-inline'").replace("font-src 'self'","font-src data:")
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>'+read('app/'+name).replace(/url\((\.\.\/[^)]+woff2)\)/g,(_,url)=>'url(data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,'app',url)).toString('base64')+')')+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>'+read('app/'+name).replaceAll('</script','<\\/script').replace(/\/\/# sourceMappingURL=.+/g,'')+'\n</script>')
const deps=['@xterm/xterm','@xterm/addon-fit','@fontsource/jetbrains-mono','@fontsource/space-grotesk']
html+='\n<!--\n'+deps.map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE').replaceAll('--','==')).join('\n')+'\n-->\n'
fs.writeFileSync(process.argv[2]||'PipShell.html',html)
