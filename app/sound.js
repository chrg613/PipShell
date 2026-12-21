// Original two-bar square-wave hook with a responding phrase, 120 bpm.
function makeTune(){
  let ctx, timer, index, next, out
  const lead=[76,79,81,0,83,81,79,76,74,0,74,76,79,0,71,0,72,76,79,81,84,0,83,79,81,79,76,74,72,0,0,0]
  const roots=[48,43,45,41,48,43,41,43]
  function tone(n,time,duration,vol,wave,slide=false){
    let o=ctx.createOscillator(),v=ctx.createGain()
    o.type=wave;o.frequency.value=440*2**((n-69)/12)
    if(slide)o.frequency.exponentialRampToValueAtTime(40,time+.085)
    v.gain.setValueAtTime(.0001,time);v.gain.exponentialRampToValueAtTime(vol,time+.008)
    v.gain.exponentialRampToValueAtTime(.0001,time+duration)
    o.connect(v);v.connect(out);o.start(time);o.stop(time+duration+.02)
  }
  function queue(){
    if(next<ctx.currentTime)next=ctx.currentTime+.02
    while(next<ctx.currentTime+.18){
      let k=index%32,n=lead[k]
      if(n)tone(n,next,.26,.055,'square')
      if(k%2===0)tone(roots[k>>2]+(k%4?7:0),next,.35,.19,'triangle')
      if(k%2===0)tone(50,next,.15,.25,'sine',true)
      if(k%4===2)tone(97,next,.055,.037,'square')
      if(k%2)tone(roots[k>>2]+24,next,.23,.07,'triangle')
      next+=.25;index++
    }
  }
  return enabled=>{
    if(enabled){
      ctx=new AudioContext();ctx.resume();out=ctx.createGain();out.gain.value=.48;out.connect(ctx.destination)
      index=0;next=ctx.currentTime+.04;queue();timer=setInterval(queue,65)
    }else if(ctx){clearInterval(timer);ctx.close();ctx=null}
  }
}
