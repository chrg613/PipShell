const Flight=require('./app/flight')
const assert=require('node:assert/strict')
const edges=new Set()
for(const hz of [24,30,60,120,144]){
  for(const strength of [.4,1,1.3]){
    for(const [vx,vy] of [[-2300,-1800],[1300,1250],[-420,1100],[0,0],[0,-3100]]){
      const f=new Flight()
      f.strength=strength
      f.layout({x:-1440,y:36,width:1440,height:832},292,322,-322,507)
      f.grab(-822,250,0)
      f.move(-822+vx*.08,250+vy*.08,80)
      f.drop(81)
      let returned=false
      for(let i=1;i<=5*hz;i++){
        f.advance(81+i*1000/hz)
        if(f.hits)edges.add(f.side)
        if(f.phase==='return')returned=true
        assert(f.x>=f.left&&f.x<=f.right&&f.y>=f.top&&f.y<=f.bottom)
      }
      assert(returned);assert.equal(f.phase,'home')
      assert.equal(f.x,f.hx);assert.equal(f.y,f.hy)
    }
  }
}
assert.deepEqual([...edges].sort(),['bottom','left','right','top'])
const f=new Flight()
f.layout({x:0,y:0,width:1260,height:800},300,330,908,360)
f.grab(1000,400,0);f.move(400,300,70);f.drop(350)
assert.equal(Math.hypot(f.vx,f.vy),0)
f.advance(450)
f.grab(f.x,f.y,470)
f.move(300,300,510);f.advance(600)
assert.equal(f.phase,'held')
f.home(620)
for(let i=0;i<120;i++)f.advance(620+i*16)
assert.equal(f.phase,'home')
console.log('OK: 75 trajectories, all four edges, pause before drop, re-grab and recall')
