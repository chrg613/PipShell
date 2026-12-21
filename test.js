// Isolated zsh smoke test. Never reads or writes your dotfiles.
const pty=require('./pty')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const assert=require('node:assert/strict')
const home=fs.mkdtempSync(path.join(os.tmpdir(),'pip-test-'))
const custom=path.join(home,'my config')
fs.mkdirSync(custom)
fs.writeFileSync(path.join(custom,'.zshenv'),'export PIP_MARK=PASS\n')
fs.writeFileSync(path.join(custom,'.zshrc'),'PROMPT="test> "\nexport PIP_TWO=ok\n')
const shell=pty.spawn('/bin/zsh',['-i'],{cwd:home,cols:76,rows:20,env:{
  HOME:home,PATH:'/usr/bin:/bin',TERM:'xterm-256color',ZDOTDIR:path.join(__dirname,'shell'),
  PIPSHELL_ORIGINAL:custom,PIPSHELL_HAS_ZDOTDIR:'yes'
}})
let output='',sent=false
const alarm=setTimeout(()=>{shell.kill();throw Error('No zsh response')},8000)
shell.onData(s=>{
  output+=s
  if(!sent&&output.includes('test>')){
    sent=true
    shell.resize(88,29)
    shell.write('echo "$PIP_MARK-$PIP_TWO"\rfalse\rpipsh dance\rstty size\rcd /tmp\rexit\r')
  }
})
shell.onExit(()=>{
  clearTimeout(alarm)
  fs.rmSync(home,{recursive:true,force:true})
  for(const value of ['PASS-ok','777;start','777;done;1;','777;pose;dance','29 88','777;done;0;tmp']){
    assert.ok(output.includes(value),'Missing '+value+' in '+JSON.stringify(output))
  }
  console.log('OK: startup files, shell, failure and success, pose, resize, cwd, exit')
})
