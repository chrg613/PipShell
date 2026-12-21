// Local coordinates in CSS pixels (desktop device-independent pixels in a floating window).
// All time values supplied by callers are monotonic milliseconds.
class Flight {
  constructor(){
    this.phase='home';this.x=this.y=this.vx=this.vy=this.angle=this.impact=0
    this.hits=0;this.samples=[];this.strength=1
  }
  bound(x,y){
    this.x=Math.max(this.left,Math.min(this.right,x))
    this.y=Math.max(this.top,Math.min(this.bottom,y))
  }
  layout(area,width,height,x,y){
    this.left=area.x;this.right=area.x+Math.max(0,area.width-width)
    this.top=area.y;this.bottom=area.y+Math.max(0,area.height-height)
    this.w=width;this.h=height;this.hx=x;this.hy=y
    if(this.phase==='home')this.reset()
    else this.bound(this.x,this.y)
  }
  reset(){
    this.phase='home';this.vx=this.vy=this.impact=this.angle=0
    this.bound(this.hx,this.hy)
  }
  grab(x,y,time){
    this.samples=[];this.hits=0;this.phase='held'
    this.dx=x-this.x;this.dy=y-this.y
    this.impact=this.vx=this.vy=0;this.move(x,y,time)
  }
  move(x,y,time){
    if(this.phase!=='held')return
    this.bound(x-this.dx,y-this.dy)
    const h=this.samples
    h.push({x,y,time})
    while(h.length>1&&time-h[0].time>95)h.shift()
    const dt=Math.max(16,time-h[0].time)/1000
    this.vx=(x-h[0].x)/dt;this.vy=(y-h[0].y)/dt
    this.angle=.145*Math.tanh(this.vx/1300)
  }
  drop(time){
    if(this.phase!=='held')return
    const stale=Math.max(0,time-this.samples.at(-1).time)
    const speed=Math.hypot(this.vx,this.vy)
    const gain=Math.min(1.12,3400/Math.max(speed,1))*Math.max(0,1-stale/95)
    this.vx*=gain;this.vy*=gain
    this.elapsed=this.rest=0
    this.phase='air';this.last=time
  }
  home(time){
    this.phase='return';this.last=time;this.elapsed=0
    this.ox=this.x;this.oy=this.y;this.tilt=this.angle
    const distance=Math.hypot(this.ox-this.hx,this.oy-this.hy)
    this.duration=.51+Math.min(.65,distance*.00065)
    this.arc=Math.min(170,48+distance*.16,Math.max(0,Math.min(this.oy,this.hy)-this.top))
  }
  hit(side,speed){
    if(speed<105)return
    this.hits++;this.side=side
    this.impact=Math.min(1,speed/1000)
  }
  advance(time){
    if(this.phase==='home'||this.phase==='held')return
    let remaining=Math.max(0,Math.min(.12,(time-this.last)/1000))
    this.last=time
    while(remaining>1e-8){
      const dt=Math.min(remaining,1/120)
      remaining-=dt;this.elapsed+=dt
      this.impact*=Math.exp(-dt*9)
      if(this.phase==='air'){
        const bounce=.61*this.strength
        this.vy+=2350*dt
        this.vx*=Math.exp(-.39*dt)
        this.x+=this.vx*dt;this.y+=this.vy*dt
        if(this.left===this.right){this.x=this.left;this.vx=0}
        else if(this.x<this.left||this.x>this.right){
          this.hit(this.x<this.left?'left':'right',Math.abs(this.vx))
          this.vx*=-Math.min(.9,bounce+.12)
        }
        if(this.y<this.top){
          this.hit('top',-this.vy);this.vy=Math.abs(this.vy)*bounce
        }else if(this.y>=this.bottom){
          this.hit('bottom',this.vy)
          this.vy=this.vy>116&&this.bottom>this.top?-this.vy*bounce:0
          this.vx*=this.vy===0?Math.exp(-7.5*dt):.85
        }
        this.bound(this.x,this.y)
        const lean=.23*Math.tanh(this.vx/1000)
        this.angle+=(lean-this.angle)*(1-Math.exp(-dt*11))
        this.rest=(this.vy===0&&Math.abs(this.vx)<45)?this.rest+dt:0
        if(this.rest>.33||this.elapsed>2.65)this.home(time)
      }else{
        const u=Math.min(1,this.elapsed/this.duration),s=u*u*(3-2*u)
        const arc=Math.sin(Math.PI*u)
        this.angle=(1-u)*this.tilt+.12*arc*Math.tanh((this.hx-this.ox)/220)
        this.bound(this.ox+(this.hx-this.ox)*s,this.oy+(this.hy-this.oy)*s-this.arc*arc)
        if(u>=1){this.reset();return}
      }
    }
  }
}
if(typeof module!=='undefined')module.exports=Flight
