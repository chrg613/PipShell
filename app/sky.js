// Painted at low resolution. Seeded architecture stays put on every redraw.
function nightSky(canvas) {
  const c=canvas.getContext('2d')
  let w,h,seed
  function rand(n){seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
  function rect(x,y,a,b,color) {c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),a,b)}
  function line(x1,y1,x2,y2,color){
    const n=Math.hypot(x2-x1,y2-y1)
    for(let i=0;i<=n;i++)rect(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,1,1,color)
  }
  function cross(x,y,r,col){rect(x-r,y,r*2+1,1,col);rect(x,y-r,1,r*2+1,col);rect(x-1,y-1,3,3,col+'55')}
  function glow(x,y,r,col) {
    let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)
  }
  function tower(x,base,s) {
    for(const i of [-1,1]){
      const p=a=>x+i*Math.round(a*s)
      line(p(13),base,p(3),base-37*s,'#562857')
      line(p(12),base,p(2),base-37*s,'#ff97aa')
      for(let j=0;j<6;j++){
        let m=11-j*1.5;line(p(m),base-j*6*s,p(-m+1),base-j*6*s,'#ab5483')
        line(p(m),base-j*6*s,p(m-4),base-(j+1)*6*s,'#fc8b9d')
      }
      line(p(3),base-37*s,x,base-70*s,'#ffa89b')
    }
    for(const [y,a] of [[37,6],[55,3],[61,1],[66,1],[70,1]]){
      rect(x-a,base-y*s,2*a+1,3,'#723962');rect(x-a,base-y*s,2*a+1,1,'#ffe4b6')
      glow(x,base-y*s,9,'#ff687975')
    }
  }
  function draw(){
    w=canvas.width=Math.ceil(canvas.clientWidth/2.3);h=canvas.height=Math.ceil(canvas.clientHeight/2.3)
    if(!w||!h)return
    seed=8317
    const gradient=c.createLinearGradient(0,0,0,h)
    ;['#171427','#2a214d','#544388','#c472ab','#f8a298','#251d46'].forEach((color,i)=>gradient.addColorStop([0,.34,.55,.7,.8,1][i],color))
    rect(0,0,w,h,gradient)
    for(let j=0;j<210;j++){
      let x=rand(w),y=rand(h*.68),color=['#d5a6fc','#fde4ec','#8fa2ff','#ffb4ce'][rand(4)]
      if(j%22===0)cross(x,y,2,color)
      else rect(x,y,1,1,color+(rand(2)?'bb':'55'))
    }
    for(let i=0;i<3;i++){
      let x=w*[.48,.72,.87][i],y=h*[.41,.24,.54][i]
      for(let k=0;k<39;k++)rect(x+k,y-k*.39,1,1,'rgba(255,194,222,'+(.73-k/54)+')')
      cross(x,y,1,'#fff4dd');glow(x,y,5,'#ff9bea88')
    }
    let mx=Math.round(w*.87),my=Math.round(h*.16),mr=Math.max(9,Math.floor(h*.056))
    glow(mx,my,4*mr,'#ffabbe55')
    for(let i=-mr;i<=mr;i++)for(let j=-mr;j<=mr;j++){
      if(i*i+j*j<=mr*mr&&(i-mr*.46)**2+(j+mr*.39)**2>mr*mr*.93)rect(mx+i,my+j,1,1,'#ffe5b6')
    }
    cross(mx+mr*.65,my-mr*.44,3,'#fff1d4')
    for(let k=0;k<18;k++){
      let x=rand(w),y=rand(h*.24)+h*.47
      for(let j=-8;j<9;j++){
        let dy=rand(3)+Math.floor(j*j*.08)
        rect(x+j*5,y+dy,6,8-dy,'#cc80bf35');rect(x+j*5-6,y+7,14,1,'#ffb3c35e')
      }
    }
    tower(w*.61,h*.84,h/256)
    for(let layer=0;layer<3;layer++){
      for(let x=-5;x<w;){
        let a=6+rand(11)+layer*5, y=Math.floor(h*(.81+layer*.065)-rand(h*.155))
        let main=['#664d8a','#433868','#231e41'][layer], side=['#815788','#604679','#392e60'][layer]
        rect(x,y,a,h-y,main);rect(x,y,Math.ceil(a/4),h-y,side)
        rect(x+3,y-3,a-6,3,main);rect(x,y,a,1,'#fe9fcd61')
        if(rand(2)){let n=rand(11)+5;rect(x+5,y-n,1,n,main);rect(x+5,y-n,1,1,'#ff99ba')}
        const tint=['#95acfc','#ffacb1','#ffd189','#a680ea'][rand(4)]
        for(let k=x+2;k<x+a-1;k+=3+layer){
          for(let j=y+3;j<h;j+=4+layer)if(rand(4))rect(k,j,rand(2)+1,layer+1,tint+(rand(3)?'99':'32'))
        }
        if(layer===2&&rand(3)===1){
          rect(x-2,y+2,6,18,'#ed789c');rect(x-1,y+3,4,16,'#9c5388')
          for(let j=0;j<3;j++)cross(x+1,y+5+j*5,1,'#ffbcb6')
          glow(x,y+12,17,'#ff6ecd40')
        }
        x+=a+rand(2)
      }
    }
    // power lines & rooftop
    for(let i=0;i<3;i++)for(let x=0;x<w;x++){
      const u=x/w
      rect(x,h*(.56+.085*i+.25*Math.sin(Math.PI*u))+(i===2?u*8:0),1,1,'#1b1733')
    }
    for(let i=0;i<2;i++){
      const x=i?w-13:28,y=h*.54
      rect(x,y,3,h,'#211935')
      for(let j=0;j<3;j++){rect(x-6,y+6+j*9,15,2,'#211935');rect(x-5,y+4+j*9,2,3,'#211935')}
    }
    rect(0,h-16,w,16,'#17152c');rect(0,h-16,w,2,'#705792');rect(0,h-13,w,3,'#332951')
    for(let x=0;x<w;x+=31){rect(x,h-16,1,4,'#191431');rect(x+7,h-16,rand(23),1,'#e899b0')}
  }
  new ResizeObserver(draw).observe(canvas);draw()
}
