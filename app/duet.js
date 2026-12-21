// Two independently posed dancers, drawn from the user's two reference stills.
// Each joint has its own local system. The curled fingertips open on the upbeat.
function createDuet(canvas){
  const c=canvas.getContext('2d'),{PI,sin,cos,abs,max,min,pow}=Math
  const ink='#38223f',ivory='#fff7eb',skin='#ffeadf',rose='#ff8f9d',black='#373349'
  function group(x,y,a,draw,sx=1,sy=1){
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()
  }
  function fill(p,color,w=0,s=ink){
    if(color){c.fillStyle=color;c.fill(p)}
    if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
  }
  function p(points,color,w=0,s){fill(new Path2D(points),color,w,s)}
  function line(points,w=3,s=ink){p(points,null,w,s)}
  function oval(x,y,a,b,color,w=0,s,r=0){
    const q=new Path2D();q.ellipse(x,y,a,b,r,0,PI*2);fill(q,color,w,s)
  }
  function box(x,y,a,b,r,color,w=0,s){
    const q=new Path2D();q.roundRect(x,y,a,b,r);fill(q,color,w,s)
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function both(draw){for(let i of [-1,1])group(0,0,0,()=>draw(i),i)}
  function sparkle(x,y,r,color){
    group(x,y,0,()=>p('M0-10 Q1-1 8 0 Q1 1 0 10 Q-1 1-8 0 Q-1-1 0-10Z',color),r/10,r/10)
  }
  function actor(red,time,state,look,age,flight){
    const b=time*4*PI, singing=state==='dance', happy=state==='yay',sad=state==='oops',nap=state==='nap',
      keys=state==='type',grab=state==='drag',flying=state==='air',back=state==='return'
    const hair=red?'#ff5479':'#80eee8',bright=red?'#ff9baa':'#c0fff3',dark=red?'#b82759':'#2696ac',
      low=red?'#7d244c':'#235a78',hi=red?'#ffd4c9':'#edffff',accent=red?'#fc5079':'#62ece0',
      trim=red?'#ff90ae':'#80dfff', bodice=red?'#56506b':'#fff8f3'
    const sway=singing?sin(b*.5):happy?.48*sin(b):keys?.08*sin(b*2):.13*sin(time*3)
    const kick=singing?.5-.5*cos(b):0
    const jump=happy?30*abs(sin(age*6.28)):grab?19:back?9:kick*11
    const tilt=singing?.24*sway+.055*sin(b-.7):nap?.26:sad?-.18:keys?.06*sin(b):flying?.16:grab?-.15:.03*sway
    const drag=.19*Math.tanh((flight?.vx||0)/1100)*(flying||grab?1:0)
    const blink=(time+.58)%3.67<.115
    const mood=singing?cos(b*.25):0
    function twin(i){
      const ripple=sin(b*.5-1.15+i*.6)*(singing?1:.3)
      group(76,-61,.067*ripple+i*(drag*.6+.055*sway),()=>{
        if(red){
          // Drills are overlapping spirals. Each lower turn lags behind its parent.
          for(let j=0;j<6;j++){
            let u=5-j
            group(39+u*6-u*u*.28,-3+u*42-u*u*1.85,-.2+.09*sin(.5*b-u*.5)+drag*i*.28*u,()=>{
              p('M-43-18 C-17-36 43-35 52-17 Q66 20 51 39 Q12 60-47 36 Q-55 11-43-18Z',grad(-26,50,hair,dark,low),4)
              p('M-42-20 Q4-34 51-18 Q40 3-45 0Z',dark,2.3,low)
              p('M-43-12 Q3 7 54-12 L53 23 Q18 51-51 30Z',grad(-7,38,hair,hair,dark),3,low)
              line('M-45 16Q-2 28 51 6',2.5,bright)
              p('M-25-1 L-17 0 -20 17 -29 16Z',bright)
              if(u===5)p('M-31 38Q23 101 32 23L13 35 Q17 52-31 38Z',hair,4)
            },1-u*.124,1-u*.085)
          }
        }else{
          const bend=17*ripple+drag*i*68
          p('M-24 7 C24-87 86-25 74 53 C57 138 '+(129+bend)+' 184 '+(94+bend)+' 267 Q'+(64+bend)+' 332 '+(2+bend)+' 290 Q'+(61+bend)+' 296 '+(61+bend)+' 249 Q'+(37+bend)+' 283 '+(-5+bend)+' 255 C73 205-25 174-11 74Z',grad(-48,316,bright,hair,'#42c7d0',dark),4.6)
          p('M16 0Q57-28 58 43 Q43 2 36 24 L34 5Z',hi)
          line('M48 65 C32 156 '+(130+bend)+' 228 '+(60+bend)+' 281',3,bright)
          line('M24 63 C1 151 '+(66+bend)+' 165 '+(38+bend)+' 231',3,dark)
          p('M-13-16 L19-72 42-65 24 34 2 40Z',black,4)
          line('M27-60L12 25',6,'#ff507f')
        }
      },1,red?1:.88)
    }
    function leg(i){
      let lift=singing?max(0,i*sway):happy?max(0,i*sin(b)):flying?.52:grab?.34:0
      group(20,0,-.1-lift*.59-.13*i*sway,()=>{
        box(-13,-8,26,53,8,skin,3.8)
        box(-14,17,28,49,6,black,4)
        line('M-12 22H12',5,accent)
        line('M-8 30V55',2.4,'#807195')
        group(0,59,.15+lift*.28,()=>{
          p('M-14-6L12-6Q16 0 27 3Q35 9 30 17L-14 17Z',black,4)
          line('M-12 13H28',4,accent);line('M10-2L16-2M14 4H21',2.7,ivory)
        })
      },1,1-lift*.30)
    }
    function costume(){
      p('M-43 46 L-68 76 Q-9 99 67 76 L43 45Z',grad(47,85,'#373049','#655a79'),4.4)
      for(let k=-3;k<=3;k++)line('M'+(k*12)+' 56 L'+(k*17)+' 82',2.8)
      line('M-61 75 Q0 93 60 75',4.8,accent)
      p('M-33-19Q-47-6-44 14L-39 35-50 59Q-22 69 0 63Q22 69 50 59L39 35 44 14Q47-6 33-19Z',grad(-18,65,bodice,bodice,red?'#403958':'#d3daec'),4.3)
      if(red){
        box(-9,0,18,63,3,hair,2.6)
        for(let n=0;n<3;n++)oval(0,23+16*n,3.6,4,black,1.4)
        both(()=>{p('M14 23L37 22 36 39 Q25 48 15 40Z','#625a77',2);line('M15 29L36 28',2)})
      }else{
        p('M-7 12L-14 59 0 72 14 59 7 12Z',grad(12,70,hair,dark),3)
        box(-10,0,20,16,4,hair,3)
        box(18,24,17,5,1,hair,1.6)
      }
      both(()=>p('M0 6L19 20 39-5 21-16Z',red?black:ivory,3.2))
      both(()=>line('M4 8L18 17 32 0',2.6,accent))
    }
    function eye(i){
      group(40,20,.035,()=>{
        line(sad?'M-23-30 Q-10-21 15-24':'M-20-25Q-2-35 17-33',2.9,low)
        if(flying){line('M18-15L-13 0 18 14',5.8);return}
        if(blink||nap||happy&&i===1||singing&&mood<-.91){
          line(nap?'M-21-1 Q0 14 24-1 L30-5':'M-21 5Q0-14 23 4L29 1',5);return
        }
        const lid=singing?.57+.29*(.5+.5*sin(.5*b-.4)):sad?.78:1
        group(0,3,0,()=>{
          oval(0,0,25,24,'#fffefe')
          group(i*look[0]*3.2,look[1]*3+(keys?3:0),0,()=>{
            oval(0,0,18,24,grad(-21,24,ink,low,dark,hair),2.6)
            oval(-1,-4,9.5,15,ink)
            p('M-14 11Q-2 19 14 9 Q10 21-6 21Z',bright)
            oval(-8,-10,6,7,'white');oval(10,-4,3,3.5,hi)
            sparkle(6,10,6.5,ivory);oval(-8,10,2,2,ivory)
          })
          p('M-26-6 Q-21-25 12-28 L30-30 26-23 37-24 Q30-13 22-12 Q7-27-26-6Z',ink,1.8)
          line('M18-22L24-33',3.2);line('M13 20L20 16',2,low)
        },1,lid)
        if(sad){oval(13,20,11,6,'#b7fbff',1.7);oval(21,32+6*sin(time*6),4,6,'#b7fbff',1.7)}
      })
    }
    function bangs(){
      const tint=grad(-107,70,bright,hair,hair,dark)
      p('M-98 22 Q-119-40-78-81Q-45-109-8-104Q57-112 92-60Q111-22 125-17Q110-10 93-20Q106 3 122 5Q105 16 85 3L91 38Q64 17 57-24Q40-5 8-8Q24-14 23-29Q8-11-6-10Q-36-18-40-49Q-50-16-77 4Q-96 14-98 22Z',tint,4)
      p('M-21-86Q-3-24 58-13 Q34-7 8-17 Q15-8 26-5 Q-31-8-40-58',tint,3,low)
      line('M-79-42Q-74-13-103 9 M2-85Q33-81 51-47 M73-56Q85-27 111-20 M34-52Q40-27 80-17',2.5,dark)
      p('M-83-46Q-72-78-31-87L-39-74-46-75-61-58-60-67Z',bright)
      p('M-28-95Q4-105 37-92Q13-93 2-86L-2-91Z',hi)
      p('M22-80 L45-75 60-56 50-60 55-49 40-61Z',bright)
      line('M-20-53Q-11-29 8-25 M-63-22L-76-9',2.6,hi)
      group(-24,-94,.16*sin(.5*b-.7),()=>{
        p('M-3 0Q-47-37 41-57Q-5-37 5 2',hair,3.5)
      })
      if(!red){
        group(66,-20,-.35,()=>{box(-21,-3,40,6,3,bright,1.9);line('M-5-10L4 8',3.3,dark)})
      }
    }
    function head(){
      oval(0,-8,102,92,grad(-94,86,hair,low),4.6)
      p('M-94-28Q-99 42-60 64Q-27 84 0 85Q27 84 60 64Q99 42 94-28Q-3-138-94-28Z',skin,4)
      both(i=>{
        oval(59,41,21,11,'#ffb0af')
        line('M48 44L53 37 M57 45L62 38 M66 45L71 38',2.1,'#ff7d92')
        eye(i)
      })
      group(look[0]*2,54,0,()=>{
        if(nap)oval(0,1,4,3+sin(time*3),low,2)
        else if(sad)line('M-10 2Q0-5 10 2',3.5)
        else if(grab||flying)oval(0,2,7,7,low,2.5)
        else if(happy||red&&singing||singing&&mood<-.18){
          group(0,0,0,()=>{
            p('M-15-3Q0 1 15-5Q10 16 0 14Q-11 15-15-3Z','#974260',3.1)
            p('M-9 5Q0 0 10 5Q0 17-9 5Z','#ff95a2')
            p('M4-2L10-3 7 3Z',ivory)
          },1,happy?1:.72+.21*sin(2*b))
        }else line(red?'M-11-1Q0 7 11-3':'M-9 0Q-5-4 0 0Q5-4 9 0L6-6',3.1)
      })
      both(i=>{
        group(89,-28,.09*sin(.5*b-.8)*i,()=>{
          p(red?'M-17 0Q-9 70-30 87Q-11 86 4 61Q1 99-28 113Q25 111 20 30L15-25Z':'M-15 0Q-25 72-47 82Q-8 87 0 56Q-4 95-30 99Q28 106 19 24L14-26Z',grad(0,112,hair,hair,dark),3.4)
          line('M4 30 Q6 68-12 82',2.7,bright)
        })
      })
      bangs()
      if(grab)group(-87,-41+6*sin(b),-.3,()=>p('M0-18 Q-28 17 0 15 Q26 12 0-18Z','#b6fbff',3))
    }
    function paw(curl){
      // A curved palm, four articulated fingers, and a folded thumb.
      p('M-14 8Q-27-22-16-28Q-5-37 15-29Q25-21 18 0L12 12Z',skin,3)
      for(let j=0;j<4;j++){
        let y=-17-[2,10,12,6][j]
        group(16-j*10,y,(1.5-j)*.28-.17*curl,()=>{
          p('M-6 3L-6-7Q-5-18 4-17Q14-15 12 '+(-9+curl*8)+' Q9 '+(-3+curl*8)+' 5 '+(-8+curl*8)+' L4-6 4 1',skin,2.7)
        },.93,.68+.28*(1-curl))
      }
      p('M-16 4Q-33-14-23-21Q-17-23-13-13L-6-10',skin,3)
      line('M-7-4Q-1-9 6-5',2,'#ec999c')
    }
    function arm(i){
      const beat=.5+.5*sin(b-.28),lift=singing?.5+.5*sin(.5*b+i*PI*.5):0
      let angle=singing?1.04+.45*cos(.5*b+i*1.57):nap?2.91:keys?3.05:happy?.91+.16*sin(b):grab||flying?1.35:2.82
      const reach=singing?.5+.5*i*cos(.5*b):0
      const handX=keys?29:47+sin(angle)*68-26*lift
      const handY=keys?77+i*4*sin(2*b):24-cos(angle)*85-21*lift
      const ax=42,ay=9,dx=handX-ax,dy=handY-ay
      const L=Math.hypot(dx,dy)
      group(ax,ay,Math.atan2(dx,-dy),()=>{
        box(-11,-L,22,L+11,10,skin,3.4)
        group(0,0,0,()=>{
          p('M-15-13Q-29-25-30-61Q-7-69 30-61Q29-18 13-12Z',grad(-68,-11,'#696884',black),3.8)
          line('M-26-55Q-2-62 26-55',6,accent)
          line('M-20-48Q-11-49-6-48',3.6,trim)
          line('M-16-27L-13-36',2.3,'#a599b3')
        },1,L/69)
      })
      const size=keys?.59:singing?.84+.38*reach:happy?.95:.73
      group(handX,handY,keys?PI:singing?-.32+beat*.26:angle*.69,()=>paw(beat),size,size)
    }
    group(sway*10,331-jump,0,()=>{
      both(i=>group(0,-157,tilt*.55,()=>twin(i)))
      both(leg)
      group(0,-75+(keys?4*cos(b*2):nap?10:3*cos(b*.5)),-.072*sway,()=>{
        costume()
        group(0,-86+(singing?3*cos(b-.55):nap?5:0),tilt,head)
        both(arm)
        if(keys){
          box(-69,79,138,31,8,black,4)
          for(let j=0;j<2;j++)for(let k=0;k<10;k++)box(-62+k*12,84+j*11,10,9,2,(k+Math.floor(16*time))%4?ivory:accent)
        }
      })
    })
    for(let j=0;j<4;j++){
      const u=(time*.86+j*.25)%1,x=(j%2?-1:1)*(115+49*u)
      group(x,229-145*u+21*j,.23*sin(b*.4+j),()=>{
        c.globalAlpha=sin(PI*u)
        if(nap){c.fillStyle=hi;c.font='bold 25px monospace';c.fillText('z',0,0)}
        else if(happy)p('M0 9C-30-7-9-22 0-10C9-22 30-7 0 9Z',hair)
        else if(singing&&j%2){oval(-5,1,6,4,hi);line('M0 1V-20L9-14',3.8,hi)}
        else sparkle(0,0,14,j%2?bright:'#fff0a1')
      })
    }
  }
  let last=false
  return function(now,state,look,age,style,flight){
    c.setTransform(canvas.width/400,0,0,canvas.height/440,0,0)
    c.clearRect(0,0,400,440);c.lineCap=c.lineJoin='round'
    if(!['air','drag','return'].includes(state))oval(200,409,style==='duo'?159:82,9,'#170f344d')
    const n=now*.5,k=Math.floor(n),relay=style==='relay'&&state==='dance'
    if(!relay&&style==='duo'){
      group(103,163,0,()=>actor(false,now,state,look,age,flight),.60,.60)
      group(296,163,0,()=>actor(true,now+.49,state,look,age,flight),-.60,.60)
    }else{
      if(relay)last=k%2===1
      const red=style==='teto'||style==='relay'&&last
      const pop=relay?max(0,1-10*(n-k)):0
      const size=(['air','drag','return'].includes(state)?.81:.93)-.105*pop*pop
      group(200,409-408*size,0,()=>actor(red,now,state,look,age,flight),size,size)
    }
  }
}
