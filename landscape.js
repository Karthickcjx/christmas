// Paint the distant scenery once per viewport size.
function landscape(w,h){
  const canvas=document.querySelector('#sky'),ctx=canvas.getContext('2d');
  canvas.width=w;canvas.height=h;
  let seed=123;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const m=Math.min(w,h),tau=2*Math.PI;
  function wash(x,y,r,color){
    const a=ctx.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function gradient(y,bottom,...colors){
    const a=ctx.createLinearGradient(0,y,0,bottom);
    colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));
    ctx.fillStyle=a;
  }
  function shape(color,...points){
    if(color)ctx.fillStyle=color;
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  }
  gradient(0,h*.7,'#030b20','#0b2250','#28558b','#95bcdc');
  ctx.fillRect(0,0,w,h);
  wash(w*.5,h*.62,h*.52,'#7cd8ff55');
  for(let i=0;i<w*h/1800;i++){
    const x=w*rand(),y=h*.58*rand(),r=m*(.0006+.001*rand());
    ctx.globalAlpha=.22+.75*rand();
    ctx.fillStyle='#fffada';ctx.fillRect(x,y,r,r);
    if(rand()<.06){
      wash(x,y,11*r,'#b8ddff66');
      shape('#fffadc',[x,y-6*r],[x+r,y-r],[x+4*r,y],[x+r,y+r],[x,y+6*r],[x-r,y+r],[x-4*r,y],[x-r,y-r]);
    }
  }
  ctx.globalAlpha=1;
  const mx=w*.808,my=h*(w/h<1.5 ? .377 : .238),mr=m*.042;
  wash(mx,my,mr*5,'#ffeeb944');wash(mx,my,mr*2,'#fff6d955');
  ctx.fillStyle='#fff5d1';ctx.beginPath();ctx.arc(mx,my,mr,.3,4.38);
  ctx.bezierCurveTo(mx-.72*mr,my+.08*mr,mx+.19*mr,my+.82*mr,mx+.955*mr,my+.296*mr);
  ctx.fill();
  function pine(x,y,size,color,snow){
    ctx.fillStyle=color;ctx.fillRect(x-size*.012,y-size*.88,.024*size,size*.88);
    for(let i=0;i<16;i++){
      const level=i/16,top=y-size*(1-level*.81),span=(.033+.183*level)*size;
      for(const side of [-1,1]){
        const tip=x+span*(.65+.48*rand())*side,dy=span*.45+.052*size;
        shape(color,[x,top],[tip,top+dy],[tip*.7+x*.3,top+dy*.93],[tip,top+dy*1.17],[x,top+dy*1.1]);
        if(snow){
          shape(snow,[x,top],[tip,top+dy],[x+(tip-x)*.68,top+dy*.88],[x+(tip-x)*.74,top+dy],[x,top+.42*dy]);
        }
      }
    }
  }
  for(let j=0;j<4;j++){
    const color=['#436d9a','#284f79','#15345a','#091d39'][j];
    const line=x=>h*(.585+j*.033-.115*Math.pow(2*x/w-1,2)+.023*Math.sin(10*x/w+j*2));
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,h);
    for(let x=0;x<=w;x++)ctx.lineTo(x,line(x));
    ctx.lineTo(w,h);ctx.fill();
    for(let x=0;x<w;){
      const size=h*(.025+rand()*.075)*(1+j*Math.abs(x/w-.5)*1.4);
      pine(x,line(x)+size*.08,size,color);x+=size*.12;
    }
  }
  gradient(.58*h,h,'#759bca','#abc9ed','#557cb1','#1b3967','#08162e');
  ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,h*.58);
  ctx.bezierCurveTo(.32*w,.68*h,.55*w,.575*h,w,.63*h);ctx.lineTo(w,h);ctx.fill();
  for(let i=0;i<24;i++){
    const x=rand()*w,y=h*(.66+rand()*.31);
    ctx.save();ctx.translate(x,y);ctx.scale(1,.066);
    wash(0,0,w*.32,'#cde6ff24');ctx.restore();
  }
  for(const side of [0,1]){
    for(const [u,b,s] of [[.17,.655,.23],[.10,.69,.38],[.024,.747,.56],[-.045,.79,.7]]){
      const x=Math.abs(side-u)*w,y=h*(b+rand()*.028);
      pine(x,y,Math.min(w*.67,h*s)*(.87+rand()*.26),'#081d38','#5478a0');
    }
  }
  for(let i=0;i<w*h/550;i++){
    const x=rand()*w,y=h*(.65+rand()*.35),r=rand()*m*.002;
    ctx.fillStyle='rgba(234,249,255,'+rand()*.74+')';ctx.fillRect(x,y,r*1.8,r);
  }
  const vignette=ctx.createRadialGradient(w*.5,h*.49,m*.32,w*.5,h*.49,Math.hypot(w,h)*.54);
  vignette.addColorStop(0,'#02091b00');vignette.addColorStop(1,'#010a20af');
  ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}

