'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const host=window.pipHost, demo=!host, pet=!demo&&location.hash==='#pet'
const send=(...args)=>host?.send(...args)
const icons={
  plus:'M12 5v14M5 12h14',close:'M6 6l12 12M6 18L18 6',down:'M5 9l7 7 7-7',
  term:'M4 5l7 7-7 7m9-1h7',
  sound:'M3 10v4h4l5 5V5L7 10H3M16 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M2 10v4h4l6 5V5l-6 5H2M16 9l6 6m-6 0 6-6',
  detach:'M14 4h6v6m0-6-9 9m-1-8H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
  dock:'M13 4H4v9M4 4l10 10M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2',
  settings:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
all('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon);e.setAttribute('aria-label',e.title||e.dataset.icon)})
all('.cat').forEach(e=>e.innerHTML='<svg viewBox="0 0 20 16" fill="#ff9ab7"><path d="M1 1h3v2h2v2h8V3h2V1h3v12h-2v2H3v-2H1Z"/><path fill="#2e213e" d="M5 8h2v3H5zm8 0h2v3h-2zm-4 3h2v1H9z"/></svg>')
const labels={dance:'Dancing',nap:'Sleeping',idle:'Idle',yay:'Happy!',oops:'Oh no!',type:'Typing',drag:'Wheee!',air:'Boing!',return:'Landing'}
let mode='dance',base='dance',floating=pet,lastActivity=performance.now(),since=lastActivity,origin=since,until=0,playing=false,drag=null,desktop=null,previousPosition=""
let settings,active,serial=0
const defaults={visible:true,rest:true,font:innerWidth<740?13:15,scale:32,sky:true,bounce:100}
try{settings={...defaults,...JSON.parse(localStorage.getItem('pip-prefs'))}}catch{settings={...defaults}}
const buddy=$('#buddy'),anchor=$('#anchor'),draw=createPip($('#sprite')),song=makeTune(),tabs=new Map()
const drawPair=createDuet($('#sprite')), flight=new Flight()
const names={pip:'Pip',miku:'Miku',teto:'Teto',duo:'Duet',relay:'Relay'}
let cast='relay'
try{const v=localStorage.getItem('pip-cast');if(Object.hasOwn(names,v))cast=v}catch{}
function selectCast(v){
  if(!Object.hasOwn(names,v))return
  cast=v
  $('#castLabel').textContent=names[v]
  $('#name').textContent=names[v]
  all('[data-cast]').forEach(el=>el.classList.toggle('on',el.dataset.cast===cast))
  if(!pet){
    try{localStorage.setItem('pip-cast',v)}catch{}
    send('config',v,settings.bounce)
  }
}
all('[data-cast]').forEach(el=>el.onclick=()=>{selectCast(el.dataset.cast);panels();choose('dance')})
const pointer=[0,0],look=[0,0]
function setState(value){
  if(!Object.hasOwn(labels,value))return
  if(mode!==value){mode=value;since=performance.now();if(!pet)send('state',value)}
  $('#state').textContent=labels[value]
  $('#eq').hidden=value!=='dance'
  all('[data-mode]').forEach(el=>el.classList.toggle('on',el.dataset.mode===base))
}
function react(value,ms=0){
  lastActivity=performance.now();until=lastActivity+ms
  setState(value)
}
function choose(m){
  if(['nap','idle','dance'].includes(m)){base=m;react(m)}
  else if(['yay','oops'].includes(m))react(m,2400)
}
function cycle(){choose(({nap:'dance',dance:'idle',idle:'nap'})[base])}
function touch(){lastActivity=performance.now();if(mode==='nap'&&base!=='nap')setState(base)}
let lastFrame=-100
function updateState(now) {
  if(!pet&&!drag){
    if(until&&now>=until){until=0;setState(base)}
    if(settings.rest&&now-lastActivity>90000&&mode!=='nap')setState('nap')
  }
}
setInterval(()=>{if(document.hidden)updateState(performance.now())},400)
function frame(now){
  requestAnimationFrame(frame)
  updateState(now)
  if(buddy.hidden)return
  if(flight.phase==='air'||flight.phase==='return'){
    flight.advance(now);position()
    if(flight.phase==='home')buddy.classList.remove('moving')
  }
  const motion=flight.phase
  const showing=motion==='home'?mode:motion==='held'?'drag':motion
  if(!pet&&$('#state').textContent!==labels[showing])$('#state').textContent=labels[showing]
  if(now-lastFrame<(motion!=='home'?12:mode==='nap'?64:30))return
  lastFrame=now
  for(let i=0;i<2;i++)look[i]+=(pointer[i]-look[i])*.2
  const args=[(now-origin)/1000,showing,look,(now-since)/1000]
  if(cast==='pip')draw(...args)
  else drawPair(...args,cast,flight)
  const edge=flight.side
  const impact=flight.impact*(edge==='left'||edge==='right'?-1:1)
  const stretch=motion==='air'?Math.min(.09,Math.abs(flight.vy)/15500):0
  const v=impact*.22-stretch
  const sprite=$('#sprite')
  sprite.style.transformOrigin=flight.impact>.02?({bottom:'50% 95%',top:'50% 5%',left:'5% 50%',right:'95% 50%'})[edge]:'50% 50%'
  sprite.style.transform=motion==='home'?'none':'rotate('+flight.angle+'rad) scale('+(1+v*.66)+','+(1-v)+')'
}
function position(){
  const x=Math.round(flight.x),y=Math.round(flight.y)
  if(pet){
    if(desktop&&previousPosition!==x+','+y){previousPosition=x+','+y;send('position',x,y)}
  }else{
    buddy.style.left=x+'px';buddy.style.top=y+'px'
  }
}
function place(){
  if(pet){
    if(desktop)flight.layout(desktop.area,desktop.width,desktop.height,desktop.x,desktop.y)
    return
  }
  buddy.hidden=!settings.visible||(!demo&&floating)||(!floating&&document.body.classList.contains('hidden'))
  if(buddy.hidden)return
  const r=anchor.getBoundingClientRect(),width=floating?Math.min(innerWidth*.78,innerHeight*.76,300):r.width
  const x=floating?innerWidth-width-6:r.x,y=floating?innerHeight-width*1.1-8:r.y
  buddy.style.width=width+'px'
  flight.layout({x:0,y:0,width:innerWidth,height:innerHeight},width,width*1.1,x,y)
  position()
}
function resetFlight(){
  drag=null;flight.reset();buddy.classList.remove('moving');position()
}
function floatUI(on){
  floating=on;resetFlight()
  document.body.classList.toggle('floating',on)
  const btn=$('[data-action=detach]')
  btn.innerHTML=icon(on?'dock':'detach');btn.classList.toggle('on',on)
  btn.title=on?'Return dancer to terminal':demo?'Float dancer inside this preview':'Float dancer on desktop'
  btn.setAttribute('aria-label',btn.title)
  apply()
}
function apply(){
  if(pet)return
  for(let k of Object.keys(defaults)){
    let el=$('#'+k);if(el.type==='checkbox')el.checked=settings[k];else el.value=settings[k]
  }
  document.body.classList.toggle('reserved',settings.visible&&!floating)
  $('main').style.setProperty('--width',Math.round($('main').clientWidth*settings.scale/100)+'px')
  $('#stars').hidden=$('#city').hidden=!settings.sky
  for(const s of tabs.values())s.term.options.fontSize=settings.font
  try{localStorage.setItem('pip-prefs',JSON.stringify(settings))}catch{}
  flight.strength=settings.bounce/100
  send('config',cast,settings.bounce)
  place();fit()
}
function fit(){
  if(!active||!active.pane.clientWidth)return
  active.fit.fit()
  $('#size').textContent=active.term.cols+' × '+active.term.rows
}
function focus(){active?.term.focus()}
function panels(id){
  const open=id&&$('#'+id).hidden
  all('aside').forEach(el=>el.hidden=true)
  if(open)$('#'+id).hidden=false
  else focus()
}
function action(k){
  touch()
  if(['settings','mood','help','cast'].includes(k)){panels(k==='help'?'helpPanel':k);return}
  panels()
  if(k==='add')newTab()
  if(k==='sound'){
    playing=!playing;song(playing)
    const el=$('[data-action=sound]')
    el.innerHTML=icon(playing?'sound':'mute');el.title=playing?'Mute music':'Play original chiptune'
    el.setAttribute('aria-label',el.title);el.classList.toggle('on',playing)
    if(playing){origin=performance.now()+40;choose('dance')}
  }
  if(k==='reset'){settings={...defaults};resetFlight();selectCast('relay');apply()}
  if(k==='dock'||k==='detach'){
    if(pet){send('dock');return}
    settings.visible=true;apply()
    if(demo)floatUI(k!=='dock'&&!floating)
    else send(floating?'dock':'float',anchor.clientWidth)
  }
  if(['close','min','zoom'].includes(k)){
    if(!demo)send(k)
    else if(k==='zoom'){document.body.classList.toggle('zoom');apply()}
    else{document.body.classList.add('hidden');$('#restore').hidden=false;place()}
  }
}
document.addEventListener('pointermove',e=>{
  let r=buddy.getBoundingClientRect()
  pointer[0]=Math.tanh((e.clientX-r.left-r.width*.5)/210)
  pointer[1]=Math.tanh((e.clientY-r.top-r.height*.44)/210)
  if(!drag)return
  const x=pet?e.screenX:e.clientX,y=pet?e.screenY:e.clientY
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)>4){
    drag.moved=true
    flight.grab(drag.x,drag.y,drag.time)
    buddy.classList.add('moving')
  }
  if(drag.moved){flight.move(x,y,e.timeStamp);position()}
})
buddy.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button')||drag||pet&&!desktop)return
  touch()
  const x=pet?e.screenX:e.clientX,y=pet?e.screenY:e.clientY
  drag={x,y,time:e.timeStamp,id:e.pointerId,moved:flight.phase!=='home'}
  if(drag.moved)flight.grab(x,y,e.timeStamp)
  buddy.setPointerCapture(e.pointerId)
})
function release(e){
  if(!drag||e.pointerId!==drag.id)return
  const moved=drag.moved;drag=null
  if(moved){
    if(e.type==='pointercancel')flight.home(performance.now())
    else flight.drop(e.timeStamp)
  }else if(e.type==='pointerup'){
    if(pet)send('tap');else choose('yay')
  }
  if(!pet)focus()
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])buddy.addEventListener(event,release)
window.addEventListener('blur',()=>{if(drag){drag=null;flight.home(performance.now())}})
buddy.oncontextmenu=e=>{e.preventDefault();if(pet)send('cycle');else {cycle();focus()}}
buddy.onkeydown=e=>{if(e.target===buddy&&['Enter',' '].includes(e.key))pet?send('tap'):choose('yay')}
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('aside,button')&&$('aside:not([hidden])'))panels()
})
all('[data-action]').forEach(el=>el.onclick=()=>action(el.dataset.action))
all('[data-mode]').forEach(el=>el.onclick=()=>{choose(el.dataset.mode);panels()})
$('#restore').onclick=()=>{document.body.classList.remove('hidden');$('#restore').hidden=true;apply();focus()}
for(const k of Object.keys(defaults)){
  const el=$('#'+k)
  el.oninput=()=>{
    settings[k]=el.type==='checkbox'?el.checked:Number(el.value)
    if(k==='scale')resetFlight()
    if(k==='visible'&&!settings.visible&&floating)demo?floatUI(false):send('dock')
    apply()
  }
}
function pick(s){
  for(const item of tabs.values()){
    item.tab.classList.toggle('active',item===s)
    item.pane.hidden=item!==s
  }
  active=s;fit();focus();s.tab.scrollIntoView({block:'nearest',inline:'nearest'})
}
function closeTab(s){
  if(!s)return
  if(!demo&&tabs.size===1){send('close');return}
  if(!demo&&!s.dead&&!confirm('Close this shell session and any jobs in it?'))return
  send('kill',s.id);s.term.dispose();s.pane.remove();s.tab.remove();tabs.delete(s.id)
  if(!tabs.size)newTab();else if(active===s)pick([...tabs.values()].at(-1))
}
function shellEvent(s,msg){
  let [op,value,...rest]=msg.split(';')
  if(op==='start'){s.running=true;s.manual=false;if(active===s)react('idle')}
  if(op==='pose'&&Object.hasOwn(labels,value)&&active===s){s.manual=true;choose(value)}
  if(op==='done'){
    s.name.textContent=rest.join(';').slice(0,80)||'/'
    if(s.running&&!s.manual&&s===active)react(value==='0'?'yay':'oops',1950)
    s.running=false;s.manual=false
  }
  return true
}
function newTab(){
  if(tabs.size>=24)return
  const id=++serial,tab=document.createElement('div'),pane=document.createElement('div')
  pane.className='pane';tab.className='tab'
  tab.innerHTML=icon('term')+'<span></span><button title="Close tab" aria-label="Close tab">'+icon('close')+'</button>'
  $('#tabs').append(tab);$('#sessions').append(pane)
  const term=new Terminal({
    allowTransparency:true,fontFamily:'Jet, monospace',fontSize:settings.font,lineHeight:1.0,
    fontWeight:400,fontWeightBold:700,scrollback:5000,cursorBlink:true,cursorStyle:'block',
    theme:{background:'#00000000',foreground:'#ece8ff',cursor:'#ff9bb2',cursorAccent:'#231c37',selectionBackground:'#8065ab88',
      black:'#302941',red:'#ff879c',green:'#87efd1',yellow:'#ffd490',blue:'#8baeff',magenta:'#cdaaff',cyan:'#83e4ff',white:'#eeeaff',
      brightBlack:'#9a94b6',brightRed:'#ff9eb6',brightGreen:'#adfbd5',brightYellow:'#ffe9aa',brightBlue:'#a2bdff',brightMagenta:'#efb1ff',brightCyan:'#a1fffb',brightWhite:'#ffffff'}
  })
  const fitAddon=new FitAddon.FitAddon()
  term.loadAddon(fitAddon);term.open(pane)
  const s={id,tab,pane,term,fit:fitAddon,name:tab.querySelector('span')}
  s.name.textContent=demo?'~/studio':'~';tabs.set(id,s);pick(s)
  tab.onclick=()=>pick(s);tab.querySelector('button').onclick=e=>{e.stopPropagation();closeTab(s)}
  term.parser.registerOscHandler(777,msg=>shellEvent(s,msg))
  term.attachCustomKeyEventHandler(e=>!e.metaKey&&!(e.shiftKey&&e.ctrlKey))
  term.onResize(({cols,rows})=>send('resize',id,cols,rows))
  term.onData(data=>{
    if(s.dead){if(data==='\r')closeTab(s);return}
    touch()
    if(data!=='\r'&&data.length<=16)react('type',650)
    if(!demo)send('write',id,data)
    else s.input(data)
  })
  if(!demo){term.write(banner(term.cols));send('open',id,term.cols,term.rows)}
  else simulate(s)
}
const reset='\x1b[0m',nl='\r\n',fg=n=>'\x1b['+n+'m'
function banner(cols){
  // Seven-pixel letterforms and a matching cat mark in ANSI half blocks.
  const glyphs=[
    [30,17,17,30,16,16,16],[2,0,6,2,2,2,7],[0,0,30,17,17,30,16],
    [15,16,16,14,1,1,30],[16,16,30,17,17,17,17],[0,0,14,17,31,16,15],[6,2,2,2,2,2,7],[6,2,2,2,2,2,7]]
  const cat=['1100000000011','1110000000111','1111111111111','1111111111111','1110111110111','1110110110111','0111111111110','0011111111100']
  if(cols<62)return fg(91)+'  (=^･ω･^=)  '+fg(95)+'PipShell  '+fg(90)+'v2.0.0'+reset+nl+nl
  let out=''
  for(let y=0;y<8;y+=2){
    const bits=(a,b)=>' ▀▄█'[Number(a)+Number(b)*2]
    out+=fg(91)+[...cat[y]].map((v,i)=>bits(v,cat[y+1][i])).join('')+'   '+fg([97,95,35,35][y/2])
    for(const g of glyphs){
      const w=Math.max(...g)>7?5:3
      for(let x=w-1;x>=0;x--)out+=bits((g[y]>>x)&1,(g[y+1]>>x)&1)
      out+=' '
    }
    out+=reset+nl
  }
  return out+nl
}
function simulate(s){
  const {term}=s
  let line='',history=[],pos=0,dir='~/studio',fresh=true,wide=term.cols>=62
  const write=m=>term.write(m),say=m=>write(m+reset+nl)
  const prompt=()=>fg(32)+dir+' '+fg(91)+'❯ '+reset
  const redraw=()=>write('\r\x1b[K'+prompt()+line)
  const commands='dance   nap   idle   yay   oops   clear'
  const files={'README.md':'Welcome to PipShell! Drag the dancer and release to throw.\r\nUse the music button for the 120 BPM theme.','stars.txt':'✦  First star on the left, then straight on till morning.'}
  function intro(){
  write(banner(term.cols))
  say(fg(36)+'  Stage'+fg(90)+'  /  '+fg(37)+'drag, fling, bounce!')
  say(fg(90)+'  Demo shell  ·  Type '+fg(33)+'help'+fg(90)+' for commands')
  say('')
  say(prompt()+'pipsh dance')
  say(fg(95)+'♫  '+fg(37)+'la la la~'+fg(90)+'   120 BPM')
  say('');write(prompt())
  }
  intro()
  term.onResize(({cols})=>{
    if(fresh&&wide!==(cols>=62)){
      wide=cols>=62
      write('\x1b[2J\x1b[3J\x1b[H')
      intro()
    }
  })
  function run(cmd){
    let [op,...args]=cmd.trim().split(/\s+/),arg=args.join(' '),state='yay'
    if(op==='pipsh'&&args.length)op=args[0]
    if(['dance','idle','nap','yay','oops'].includes(op)){
      choose(op);state=null
      say(fg(95)+({dance:'♫  la la la~',nap:'Zzz...',idle:'Standing by.',yay:'You did it!',oops:'One more try?'})[op])
    }else switch(op){
      case '':state=null;react(base);break
      case 'clear':write('\x1b[2J\x1b[3J\x1b[H');state=null;react(base);break
      case 'help':case 'pipsh':say(fg(95)+commands);say('pwd   cd   ls   cat   date   echo   history');say('whoami   true   false   exit');say(fg(90)+'Preview only. No access to your files.');break
      case 'ls':say(dir==='~'?fg(36)+'studio/':Object.keys(files).join('  '));break
      case 'cd':
        if(['~','..','','/Users/guest'].includes(arg))dir='~'
        else if(['~/studio','/Users/guest/studio','studio','studio/'].includes(arg))dir='~/studio'
        else{say(fg(31)+'cd: no such directory');state='oops'}
        s.name.textContent=dir;break
      case 'cat':if(dir==='~/studio'&&Object.hasOwn(files,arg))say(files[arg]);else{say(fg(31)+'cat: file not found');state='oops'}break
      case 'echo':say(arg.replace(/^["']|["']$/g,''));break
      case 'pwd':say(dir.replace('~','/Users/guest'));break
      case 'whoami':say('guest');break
      case 'date':say(new Date().toString());break
      case 'history':history.forEach((v,i)=>say((i+1)+'  '+v));break
      case 'exit':closeTab(s);return
      case 'true':break
      case 'false':state='oops';break
      default:say(fg(31)+'demo: command not found: '+op);state='oops'
    }
    if(state)react(state,2100)
    write(prompt())
  }
  s.input=data=>{
    fresh=false
    if(data==='\x1b[A'||data==='\x1b[B'){
      pos=Math.min(history.length,Math.max(0,pos+(data.endsWith('A')?-1:1)));line=history[pos]||'';redraw();return
    }
    if(data.startsWith('\x1b'))return
    for(const ch of data){
      if(ch==='\r'||ch==='\n'){
        const cmd=line;line='';if(cmd.trim())history.push(cmd);pos=history.length;write(nl);run(cmd)
      }else if(ch==='\x03'){line='';say('^C');write(prompt())}
      else if(ch==='\x0c'){write('\x1b[2J\x1b[H');redraw()}
      else if(ch==='\x7f'){if(line){line=[...line].slice(0,-1).join('');write('\b \b')}}
      else if(ch>=' '&&ch<'\x7f'&&line.length<term.cols-dir.length-4){line+=ch;write(ch)}
    }
  }
}
host?.listen((kind,id,data)=>{
  const s=tabs.get(id)
  if(kind==='layout'&&pet){desktop=id;place();previousPosition=''}
  if(kind==='config'&&pet){selectCast(id);flight.strength=data/100}
  if(kind==='recall'&&pet)flight.home(performance.now())
  if(kind==='data'&&s)s.term.write(data)
  if(kind==='exit'&&s){s.dead=true;s.term.write(nl+fg(90)+'Session ended. Press Enter to close.'+reset)}
  if(kind==='state'&&pet)setState(id)
  if(kind==='floating')floatUI(id)
  if(kind==='tap')choose('yay')
  if(kind==='cycle')cycle()
})
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(flight.phase!=='home'){drag=null;flight.home(performance.now())}
    if(floating&&!demo&&!pet)send('recall')
    panels()
  }
  if(pet){if(e.metaKey&&e.key.toLowerCase()==='d'){e.preventDefault();send('dock')}return}
  if(!e.metaKey&&!(e.ctrlKey&&e.shiftKey))return
  const key=e.key.toLowerCase()
  if(!['t','w','k','d','1','2','3','4','5','6','7','8','9'].includes(key))return
  e.preventDefault()
  if(key==='t')newTab()
  if(key==='w')closeTab(active)
  if(key==='k')active?.term.clear()
  if(key==='d')action('detach')
  if(Number(key)&&tabs.size>=Number(key))pick([...tabs.values()][Number(key)-1])
},true)
selectCast(cast)
if(pet){document.body.classList.add('pet');send('ready')}
else{
  if(demo)document.body.classList.add('demo')
  $('#guide').innerHTML=demo?'<p>Simulated shell. Type <b>help</b> to list commands. Floating stays in this preview.</p>':'<p>In zsh try <b>pipsh dance</b>, <b>pipsh idle</b> or <b>pipsh nap</b>.</p>'
  if(demo)$('#help').innerHTML='Demo shell <kbd>?</kbd>'
  nightSky($('#city'))
  for(let j=0;j<22;j++){
    const star=document.createElement('b')
    star.style.cssText='top:'+(6+j*23%76)+'%;left:'+(38+j*17%60)+'%;animation-delay:-'+j*.31+'s'
    $('#stars').append(star)
  }
  floatUI(false)
  new ResizeObserver(()=>{fit();place()}).observe($('#sessions'))
  window.addEventListener('resize',apply)
  Promise.all([document.fonts.load('15px Jet'),document.fonts.load('700 15px Jet')]).then(newTab)
}
setState('dance');requestAnimationFrame(frame)
