const {app, BrowserWindow, ipcMain, Menu, screen, dialog} = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const pty = require('./pty')
const sessions = new Map()
let main, pet, stage, latest='dance', cast='relay', bounce=100
app.setName('PipShell')
const local=path.join(__dirname,'app','index.html')
const webPreferences={preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false}
function guard(w){
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  w.webContents.on('will-navigate',e=>e.preventDefault())
  w.webContents.session.setPermissionRequestHandler((_wc,_perm,cb)=>cb(false))
}
function send(w,...args){if(w&&!w.isDestroyed()) w.webContents.send('event',...args)}
function stop(){
  if(pet)pet.destroy()
  for(const child of sessions.values()) child.kill()
  sessions.clear()
}
function spawn(id,cols,rows){
  if(!Number.isSafeInteger(id)||sessions.has(id)||sessions.size>=24)return
  let env={...process.env,TERM:'xterm-256color',COLORTERM:'truecolor',TERM_PROGRAM:'PipShell'}
  delete env.ELECTRON_RUN_AS_NODE
  const shell=fs.existsSync('/bin/zsh')?'/bin/zsh':(env.SHELL||'/bin/bash')
  if(shell.endsWith('/zsh')){
    env.PIPSHELL_HAS_ZDOTDIR=env.ZDOTDIR===undefined?'no':'yes'
    env.PIPSHELL_ORIGINAL=env.ZDOTDIR||''
    env.ZDOTDIR=path.join(__dirname,'shell')
  }
  try{
    const child=pty.spawn(shell,['-i'],{name:'xterm-256color',cwd:os.homedir(),env,cols,rows})
    sessions.set(id,child)
    child.onData(data=>send(main,'data',id,data))
    child.onExit(({exitCode})=>{
      if(sessions.get(id)===child){
        sessions.delete(id)
        send(main,'exit',id,exitCode)
      }
    })
  }catch(err){ send(main,'data',id,'\r\nCould not start shell: '+err.message+'\r\n');send(main,'exit',id,1) }
}
function float(size){
  if(pet)return
  const width=Math.min(440,Math.max(145,Math.round(Number(size)||280))),height=Math.round(width*1.1)
  const area=screen.getDisplayMatching(main.getBounds()).workArea
  const {x,y,width:sw,height:sh}=area
  stage={area,width,height,x:x+sw-width-20,y:y+sh-height}
  pet=new BrowserWindow({x:x+sw-width-20,y:y+sh-height,width,height,resizable:false,transparent:true,backgroundColor:'#00000000',frame:false,hasShadow:false,alwaysOnTop:true,skipTaskbar:true,show:false,webPreferences})
  guard(pet)
  pet.setVisibleOnAllWorkspaces(true,{visibleOnFullScreen:true,skipTransformProcessType:true})
  pet.once('ready-to-show',()=>{if(pet){pet.showInactive();send(pet,'state',latest);send(main,'floating',true)}})
  pet.on('closed',()=>{pet=null;stage=null;send(main,'floating',false)})
  pet.loadFile(local,{hash:'pet'})
}
ipcMain.on('action',(e,kind,a,b,c)=>{
  if(e.senderFrame!==e.sender.mainFrame)return
  if(pet&&e.sender===pet.webContents){
    if(kind==='dock')pet.close()
    else if(kind==='tap'||kind==='cycle')send(main,kind)
    else if(kind==='ready'){
      send(pet,'layout',stage)
      send(pet,'config',cast,bounce)
      send(pet,'state',latest)
    }
    else if(kind==='position'&&Number.isSafeInteger(a)&&Number.isSafeInteger(b)){
      const r=stage.area
      const x=Math.max(r.x,Math.min(r.x+r.width-stage.width,a))
      const y=Math.max(r.y,Math.min(r.y+r.height-stage.height,b))
      pet.setPosition(x,y,false)
    }
    return
  }
  if(!main||e.sender!==main.webContents)return
  const child=sessions.get(a)
  const dims=[b,c].every(n=>Number.isInteger(n)&&n>=1&&n<4096)
  switch(kind){
    case 'open':if(dims)spawn(a,b,c);break
    case 'write':if(child&&typeof b==='string')child.write(b);break
    case 'resize':if(child&&dims)child.resize(b,c);break
    case 'kill':if(child){sessions.delete(a);child.kill()}break
    case 'close':main.close();break
    case 'min':main.minimize();break
    case 'zoom':main.isMaximized()?main.unmaximize():main.maximize();break
    case 'float':float(a);break
    case 'dock':if(pet)pet.close();break
    case 'config':
      if(['pip','relay','miku','teto','duo'].includes(a)&&Number.isFinite(b)){
        cast=a;bounce=Math.max(40,Math.min(130,b))
        send(pet,'config',cast,bounce)
      }
      break
    case 'recall':send(pet,'recall');break
    case 'state':latest=a;send(pet,'state',a);break
  }
})
app.whenReady().then(()=>{
  main=new BrowserWindow({width:1100,height:710,minWidth:600,minHeight:430,title:'PipShell',frame:false,backgroundColor:'#171527',webPreferences})
  guard(main)
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'PipShell',submenu:[{role:'about'},{role:'hide'},{role:'quit'}]},
    {label:'Edit',submenu:[{role:'copy'},{role:'paste'},{role:'selectAll'}]},
    {label:'Window',submenu:[{role:'minimize'},{role:'togglefullscreen'}]}
  ]))
  main.on('close',e=>{
    if(sessions.size&&dialog.showMessageBoxSync(main,{type:'question',buttons:['Cancel','Close'],defaultId:0,cancelId:0,message:'Close all shell sessions?',detail:'Running jobs in these tabs may stop.'})===0)e.preventDefault()
  })
  main.on('closed',()=>{main=null;stop();app.quit()})
  main.webContents.on('render-process-gone',stop)
  const relocate=()=>{
    if(!pet||!stage)return
    const area=screen.getDisplayMatching(pet.getBounds()).workArea
    stage.area=area
    stage.x=area.x+area.width-stage.width-20
    stage.y=area.y+area.height-stage.height
    send(pet,'layout',stage)
    send(pet,'recall')
  }
  screen.on('display-metrics-changed',relocate)
  screen.on('display-removed',relocate)
  main.loadFile(local)
})
