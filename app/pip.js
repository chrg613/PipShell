// Pip's rig. All distances are in local illustration units; +Y is down.
function createPip(canvas) {
  const c = canvas.getContext('2d'), {sin,cos,PI,abs,pow,min,max} = Math
  const ink='#301e3a', shade='#693654', skin='#ffebdc', coral='#ff6982', pink='#ff929f', cream='#fff4de', aqua='#74eed9', gold='#ffdb70'
  let t, b, mode, dance, happy, sad, sleep, work, blink, gazeX, gazeY, sway, bounce, head, jump, finale, held, bop
  function group(x,y,a,f,sx=1,sy=1) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);f();c.restore()
  }
  function paint(p,fill,w=0,s=ink) {
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  const d=(p,f,w=0,s)=>paint(new Path2D(p),f,w,s)
  const line=(p,w=3,s=ink)=>d(p,null,w,s)
  function oval(x,y,w,h,f,l=0,s,a=0) {
    const p=new Path2D();p.ellipse(x,y,w,h,a,0,PI*2);paint(p,f,l,s)
  }
  function box(x,y,w,h,r,f,l=0,s) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,l,s)
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function star(x,y,size,f=cream,w=0,a=0,n=4,r=.38) {
    group(x,y,a,()=>{
      const p=new Path2D()
      for(let i=0;i<n*2;i++){
        const u=i*PI/n,k=i%2?r:1;p.lineTo(size*k*sin(u),-size*k*cos(u))
      }
      p.closePath();paint(p,f,w)
    })
  }
  function sides(draw){for(const i of [-1,1])group(0,0,0,()=>draw(i),i)}
  function tail() {
    // Springy cubic spine with segmented bands near the white tip
    const a=sin(b*.5-.7), y=sleep?44:0
    const curve=new Path2D('M29 8 C92 57 145 '+(12+y)+' 133 '+(-34+24*a+y)+' S'+(165+12*a)+' '+(-98+23*a+y)+' '+(162+12*a)+' '+(-65+28*a+y))
    paint(curve,null,40,ink);paint(curve,null,31,'#ef6786')
    c.save();c.setLineDash([12,37]);paint(curve,null,28,'#ffabb0');c.restore()
    oval(161+12*a,-66+28*a+y,15.5,17,cream)
  }
  function leg(i) {
    let lift=held?0.55:dance?max(0,sin(b*.5)*i)*.98:happy?max(0,sin(b)*i):0
    group(21,1,-.11-lift*.74+i*sway*.10,()=>{
      box(-12,-6,26,62,10,'#43405c',4)
      box(-10,2,22,20,2,'#f6ae9f')
      line('M-10 24L11 24',4,cream);line('M-10 31L11 31',3,coral)
      group(0,49,.12+lift*.47,()=>{
        d('M-14 1 L-14-8 Q-3-13 14-9 L18-2 Q35 1 33 15 Q32 21 21 22 L-10 21 Q-16 21-14 1Z',cream,4.5)
        d('M-12-5 L11-7 19 3 Q8 4 9 12 L-13 12Z',coral,2.5)
        line('M-12 12L30 12',3);line('M4-3L13-5M7 3L15 1',3,cream)
        oval(-6,4,3,3,ink)
      })
    },1,1-lift*.26)
  }
  function body() {
    // ruffled hem and cropped varsity hoodie
    d('M-41 44 L-62 74 Q-27 94 0 85 Q29 94 62 74 L39 40Z','#453958',5)
    line('M-51 73 Q-16 86 0 79 Q21 86 53 73',3,'#b798de')
    line('M-29 61L-36 78M30 61L35 77M-5 66L-6 83',3)
    d('M-41-13 Q-63-9-53 15 L-42 33 Q-59 62-42 66 Q0 77 43 66 Q53 60 45 37 L54 12 Q63-14 41-15Z',grad(10,69,'#676184','#393658'),5)
    d('M-37-7 Q0 26 37-7 L31 57 Q0 67-31 57Z',cream,3)
    d('M-43-8 L-14 3 0 26 15 3 45-8 L29 23 8 32 0 38-10 32-30 23Z',coral,3.5)
    box(-6,24,12,39,5,'#f05272',3)
    star(0,31,11,gold,2.6,0,5,.56)
    line('M-41 60 Q0 70 41 60',4,aqua)
    sides(()=>{line('M37 13L35 38',3.4,cream);box(31,35,7,10,3,gold,2)})
  }
  function paw(i) {
    d('M-13 0 Q-22-6-15-16 Q-9-25 1-20 Q17-21 17-10 Q26-12 23-3 Q18 8 4 9Z',skin,3.8)
    line('M-6-20L-7-14M3-20L2-14M17-10L12-6',2.2,'#cf7781')
  }
  function arm(i) {
    const wave=.5+.5*Math.tanh(sin(b*.25)*3.4)
    const clap=1.26+.73*i*sway-.17*bounce, pumps=1.54+.77*i*cos(b*.5)-.36*bounce
    const angle=(clap*wave+pumps*(1-wave))*(1-finale)+finale*(.89+.18*cos(b))
    let rot=work?2.62+i*.12*sin(2*b):held?1.09:happy?.88+.24*sin(b+i):sad?2.97:sleep?2.86:
      dance?angle:2.78+.06*sin(t*3+i)
    group(work?26:(happy||dance?49:39),work?-2:11,rot,()=>{
      d('M-20 5 Q-25-14-27-53 L26-53 Q24-1 15 9 Q-1 21-20 5Z',grad(-48,6,'#565276','#343250'),4.8)
      d('M-21-21 L19-28 18-17 -19-10Z','#716a95')
      line('M-21-20L20-27',3,aqua)
      star(0,-25,9,cream,2,.25,5,.52)
      group(0,-63,.11*sin(2*b+i),()=>paw(i))
      box(-29,-62,58,19,7,cream,4)
      box(-24,-57,48,8,3,coral)
      line('M-14-59L-14-47M-5-59L-5-47M4-59L4-47M13-59L13-47',1.7,'#bc536c')
    })
  }
  function ear(i) {
    group(73,-76,-.10+.055*sin(b-.5+i)+(sad||sleep?.52:0)+.17*pow(max(0,sin(t*5+i)),18),()=>{
      d('M-46-9 Q-26-53 27-72 Q37-75 39-63 Q50-10 31 27Z',grad(-62,7,'#32233c','#614769'),5)
      d('M-22-15 Q0-43 29-57 Q34-27 26 3Z','#ffa9ae',3.3)
      d('M-8-6 L-7-28 0-22 12-39 15-29 26-35 23-4Z',cream,2.4,shade)
      line('M0-51L17-60',3,'#a688b4')
      if(i>0){line('M39-45L29-38 M41-35L31-28',5,aqua)}
    })
  }
  function eye(i) {
    group(43,22,0,()=>{
      if(dance&&finale>.79){
        line('M18-14 L-14 1 18 14',6.5);return
      }
      const closed=sleep||blink||(happy&&i>0)||(dance&&b%(PI*8)>PI*6.6)
      line(sad?'M-21-39Q-12-30 13-31':sleep?'M-18-32Q0-27 13-34':'M-18-36Q0-47 16-39',3.4,shade)
      if(closed){
        line(sleep?'M-19 4Q0 20 25 2L31-4':'M-20 7 Q0-19 23 4 L31 0',6)
        line(sleep?'M18 8L26 10':'M18 0L24-7',3.5);return
      }
      oval(0,1,25,28,'#fffcf4')
      group(gazeX*i,gazeY,0,()=>{
        oval(0,0,21,28,grad(-22,26,'#291a38','#673574','#ef547e','#ffb868'),3.2)
        oval(-1,-5,12,20,'#37203e')
        d('M-17 13 Q0 25 16 12 Q5 33-10 23Z','#ffbc78')
        oval(-8,-11,8.1,9.4,'white');oval(10,-6,4,3.5,'#ffe2eb')
        star(7,12,7.3,'#fff7ba');oval(-9,13,2.6,2.6,'white')
        if(happy)star(2,1,13,gold,0,.05,5,.5)
      })
      d('M-26-5 Q-23-31 5-33 Q21-32 29-25 L36-29 32-19 39-20 Q34-10 24-9 Q16-28-4-24 Q-20-22-26-5Z',ink,1.7)
      line('M23-24L26-34',4)
      line('M15 25L20 21',2.4,shade)
      if(sad){oval(15,24,13,6,'#baf8fc',2,shade);oval(24,37+12*sin(t*5),4.6,7,'#baf8fc',2,shade)}
    })
  }
  function face() {
    d('M-95-34 Q-111 41-73 64 Q-39 85 0 85 Q39 85 73 64 Q111 41 95-34 Q0-149-95-34Z',skin,5)
    d('M-90-22 Q-97 13-81 29 L-61-9 Q-49-7-16-24 L-27-3 Q15 1 27-26 Q51-2 75-10 L90 22 92-27 Q51-80-90-22Z','#ffbcad')
    sides(i=>{
      oval(65,44,21,10,'#ffb4ab')
      line('M53 46L57 40 M62 48L66 41 M71 47L75 40',2.5,'#ef7582')
      eye(i)
    })
    group(gazeX*.47,54,0,()=>{
      if(sad)line('M-11 3 Q0-7 11 3',3.5)
      else if(sleep)oval(0,3,4,3+2*sin(t*3),shade,2)
      else if(happy||dance||held) {
        let k=happy?1:dance?.62+.34*cos(b*2):.46
        group(0,0,0,()=>{
          d('M-14-4 Q0 0 14-4 Q13 15 0 15 Q-13 15-14-4Z','#a54560',3.5)
          d('M-9 6 Q0 1 9 6 Q0 19-9 6Z','#ff98a1')
          d('M4-1L10-2 8 4Z',cream)
        },.76+.24*k,k)
      } else line('M-12-1Q-6 8 0 0 Q6 8 12-1',3.5)
    })
  }
  function hair() {
    let candy=grad(-112,42,'#ffbdba','#ff889e','#e6537d')
    sides(i=>{
      group(85,-35,.049*sin(b-.4)*i,()=>{
        d('M-5-26 Q28-19 30 15 C35 62 25 79 44 94 Q33 98 21 88 Q17 110-13 117 Q4 97-5 67 L-12 78 Q-5 38-19 4Z',candy,4.4)
        d('M13 39 Q10 86 3 98 Q19 85 13 39Z','#ffb4b5')
        line('M24 28Q26 55 22 63',2.3,'#c64472')
      })
    })
    d('M-107-12 C-117-72-72-116-13-116 Q92-123 108-32 L104 6 Q85-16 80-45 Q79-25 85-15 Q51-12 28-47 Q22-22-25-11 Q-12-24-15-42 Q-31-12-73-10 L-65-27 Q-87-10-96 17Z',candy,4.7)
    d('M-65-87 Q-23-117 36-102 Q-9-105-21-90 L-17-100 Q-47-96-65-87Z','#ffe0ca')
    d('M-93-48 Q-68-74-24-74 L-36-59 -31-69 Q-51-62-54-53 L-56-62 -78-53 -69-66Z','#ffcfbd')
    d('M18-76 Q64-77 91-47 L71-54 75-49 55-60 57-54 38-65 29-63Z','#ffcfbd')
    line('M-15-42 Q-9-56-5-78 M28-47Q31-61 24-72 M-65-27L-58-38 M80-45L75-56',2.5,'#c9416b')
    line('M-5-23Q16-33 19-53 M38-48Q49-28 69-23 M-50-21Q-37-26-26-42',3,'#ffafac')
    oval(-4,-71,4,5,cream);oval(35,-69,3,3,cream)
    group(-83,-24,-.51,()=>{
      box(-22,-11,46,10,5,aqua,3);box(-20,3,38,9,4.5,cream,3)
    })
    group(86,-25,.31,()=>{
      star(0,0,22,gold,3.8,0,5,.57);star(-3,-3,8,'#fff9da',0,0,5,.55)
      star(16,21,9,aqua,2.7,.1)
    })
    group(-18,-111,.15*sin(b-.7),()=>{
      d('M-3 2 C-37-39 15-58 26-35 Q32-21 16-21 Q20-31 10-29 Q-5-26 7 2',pink,4)
      line('M-8-21Q-5-34 8-36',3,cream)
    })
  }
  function drawHead() {
    sides(ear)
    d('M-107-27 Q-121 18-118 51 L-129 70 -111 65 Q-109 91-71 97 L-75 89 Q-35 110 0 89 Q35 110 75 89 L71 97 Q109 91 111 65 L129 70 116 46 Q116 5 107-32Z',grad(-5,100,'#e9507c','#983d68'),5)
    face();hair()
    if(sad||held) {
      group(-92,-64+4*sin(6*t),-.3,()=>{d('M0-14 Q-26 15 0 15 Q24 15 0-14Z','#9ce8ff',3);oval(-5,5,3,5,'white')})
    }
  }
  function fx() {
    let f=sleep?'Z':work?'·':happy?'♥':sad?'!':dance?'♪':'✦'
    for(let i=0;i<4;i++){
      let u=(t*(sleep?.48:.87)+i*.25)%1,x=(i%2?1:-1)*(121+34*u),y=200-141*u+28*i
      if(sleep){x=101+57*u;y=182-132*u}
      if(work||(!dance&&!sleep&&!happy&&!sad&&i>1))continue
      group(x,y,.32*sin(t*4+i),()=>{
        c.globalAlpha=sin(PI*u)
        c.font='bold '+(sleep?18+18*u:30+5*sin(i))+'px sans-serif';c.fillStyle=[aqua,cream,gold,pink][i]
        if(f==='✦'||(!sleep&&i===2))star(0,0,12,c.fillStyle)
        else if(dance)group(0,0,-.16,()=>{
          const tint=c.fillStyle
          oval(-4,0,6,4,tint,0,ink,-.27)
          line('M1 0V-22Q11-14 9-10',3.4,tint)
        })
        else c.fillText(f,-8,0)
      })
    }
  }
  return (now,state,pointer=[0,0],age=0)=>{
    t=now;b=t*PI*4;mode=state
    dance=mode==='dance';work=mode==='type';happy=mode==='yay';sad=mode==='oops';sleep=mode==='nap';held=mode==='drag'
    gazeX=3.4*pointer[0];gazeY=2.7*pointer[1]+(work?3:0)
    blink=t%3.73<.112||t%6.53<.09
    sway=dance?sin(b*.5):happy?.62*sin(b):.14*sin(3*t)
    bounce=dance?.5-.5*cos(b):0
    finale=dance?pow(max(0,cos((b-PI*15)*.125)),6):0
    jump=happy?abs(sin(age*PI*2))*38:dance?(12+26*finale)*bounce:held?23:0
    head=sleep?.27:sad?-.14:held?.17*sin(t*6):sway*.18+(dance?.065*sin(b):.023*sin(t*4))
    bop=sleep?14+3*sin(t*3):sad?10:work?3*sin(2*b)+5:dance?4*cos(b-.7):2.7*sin(t*3)
    c.setTransform(canvas.width/400,0,0,canvas.height/440,0,0)
    c.clearRect(0,0,400,440);c.lineJoin='round';c.lineCap='round'
     c.translate(22,44);c.scale(.89,.89)
    group(200,0,0,()=>{
      if(!held)oval(0,408,86-jump*.75,10-jump*.08,'#130e30aa')
      fx()
      group(sway*(dance?19:10),337-jump,0,()=>{
        group(0,0,0,tail,sad?-1:1)
        sides(leg)
        group(0,-76+bop*.35,-sway*.08,()=>{
          body()
          group(0,-85+bop,head,drawHead)
          sides(arm)
          if(work) {
            group(0,86,0,()=>{
              box(-67,-17,134,35,8,'#625679',4)
              for(let i=0;i<10;i++)for(let j=0;j<2;j++)box(-60+12*i,-12+12*j,10,10,2,(i+Math.floor(t*16))%5===0?coral:cream)
            })
          }
        })
      })
    })
  }
}
