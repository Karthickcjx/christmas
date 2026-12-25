// A distant layer behind the WebGL scene, driven by the same animation clock.
const flySanta = (() => {
  const canvas = document.getElementById('sleigh');
  const ctx = canvas.getContext('2d');
  const gold = '#ffd06a', snow = '#fff8e7', red = '#ea2536';
  const paths = new Map();
  function paint(d, fill, stroke, width=2) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    const path = paths.get(d);
    if (fill) { ctx.fillStyle=fill; ctx.fill(path); }
    if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke(path); }
  }
  function dot(x,y,r,color) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function santa() {
    // Curled runners, sack, fur-trimmed coat and hat.
    paint('M14 27H94Q124 27 119 12Q116 5 110 11M31 26L38 11M88 26L80 11',null,gold,3);
    paint('M2 1Q-9 -24 18 -32L10 -41L30 -39L25 -31Q50 -32 47 4Z','#a7292f','#f57748');
    paint('M15 -31L27 -35',null,gold,3);
    paint('M34 3Q29 -29 51 -35Q69 -39 74 2Z',red,'#ff7956');
    dot(56,-40,13,'#ffe2b1');
    dot(46,-39,7,snow);
    paint('M42 -42Q31 -23 62 -16Q76 -26 68 -40Q57 -29 42 -42',snow);
    dot(68,-39,4,'#f99a74');
    dot(62,-43,1.6,'#35232b');
    paint('M39 -48Q46 -66 23 -54Q49 -79 66 -49Z',red);
    paint('M39 -47Q54 -53 67 -46',null,snow,6);
    dot(23,-54,5,snow);
    paint('M49 -20Q60 -8 79 -17',null,red,12);
    paint('M74 -20L78 -11',null,snow,5);
    dot(84,-17,5,'#264137');
    paint('M3 -19Q17 -26 24 -10Q29 0 70 0Q89 0 92 -11L109 -12Q106 15 86 18H34Q14 17 12 -9Z','#bc102d',gold,3);
    paint('M21 -5Q30 8 65 8T102 -4',null,'#ff5960',4);
    paint('M51 2L54 8L61 9L55 12L55 18L51 14L45 17L47 11L42 7L49 7Z',gold);
  }
  function deer(phase) {
    const brown='#b96b39';
    // Opposite pairs of legs reach and fold in alternating strides.
    for (const side of [-1,1]) {
      for (const front of [-1,1]) {
        ctx.save();
        ctx.translate(front*14,4);
        ctx.rotate(-front*(.83+.62*side*Math.sin(phase)));
        const coat = side===1 ? brown : '#783f30';
        paint('M0 0L0 13',null,coat,7);
        ctx.translate(0,13);
        ctx.rotate(front*.5*side*Math.cos(phase));
        paint('M0 0L-5 12',null,coat,4);
        paint('M-5 12L-6 15',null,'#342232',5);
        ctx.restore();
      }
    }
    paint('M-15 0Q-31 0 -32 -11Q-21 -10 -15 0',snow);
    paint('M-22 5Q-24 -11 -9 -10Q14 -6 18 -17L24 -26L35 -20Q26 -6 23 2Q19 11 -1 9Q-19 12 -22 5',brown,'#edac6e',1.5);
    paint('M32 -19Q29 -3 18 6L22 -13Z','#ffe3ba');
    paint('M26 -24Q11 -33 12 -44M18 -31L8 -34L5 -39M23 -28L22 -40M29 -26L35 -42M32 -35L41 -39',null,'#ffda91',2.6);
    paint('M24 -23L12 -27Q17 -17 23 -19Q23 -10 42 -14L46 -21L37 -23Q30 -34 24 -23',brown);
    dot(34,-22,1.8,'#26182a');
    dot(45,-19,3,'#331d27');
    paint('M16 -14L30 -8',null,red,5);
    dot(27,-6,3.5,gold);
  }
  const dust=Array.from({length:54},()=>[Math.random(),Math.random()-.5,Math.random()*2+.6]);
  let start=.45, duration=10, direction=1, height=Math.random(), depth=1;
  let nextDrop=0;
  return (time,zoom,wind) => {
    const w=innerWidth,h=innerHeight;
    const scale=Math.min(h/810,w/640)*depth;
    const ratio=Math.min(devicePixelRatio,2);
    // Only repaint a small transparent strip around the moving team.
    const width=Math.ceil(550*scale), strip=Math.ceil(160*scale);
    if(canvas.width!==Math.ceil(width*ratio) || canvas.height!==Math.ceil(strip*ratio)){
      canvas.width=Math.ceil(width*ratio);
      canvas.height=Math.ceil(strip*ratio);
      canvas.style.width=width+'px';
      canvas.style.height=strip+'px';
    }
    const u=(time-start)/duration;
    canvas.hidden=u<0 || u>=1;
    if(u>=1){
      nextDrop=0;
      start=time+4+Math.random()*10;
      duration=8+Math.random()*6;
      direction=Math.random()<.5 ? 1 : -1;
      height=Math.random();
      depth=.78+.22*Math.random();
    }
    if(canvas.hidden)return;
    const x=-410*scale+(w+550*scale)*u;
    const wave=Math.sin(u*Math.PI*2+height*6);
    const drift=.018*(height-.5)+.01*wave;
    const altitude=w<h ? .137+.4*drift : .094+drift;
    const y=h*(altitude+zoom*(.16+.075*height))+wind*scale*4;
    canvas.style.transform='translate('+(direction>0?x-140*scale:w-x-410*scale)+'px,'+(y-80*scale)+'px) scaleX('+direction+')';
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const s=ratio*scale;
    ctx.setTransform(s,0,0,s,140*s,95*s);
    ctx.lineJoin=ctx.lineCap='round';
    for(const [seed,offset,r] of dust){
      const age=(seed+time*.72)%1;
      ctx.globalAlpha=(1-age)*(.7+.3*Math.sin(time*6+seed*25));
      dot(25-age*(160-direction*wind*22),24+offset*age*58,r,gold);
    }
    ctx.globalAlpha=1;
    const bob=3*Math.sin(time*3);
    ctx.save();
    ctx.translate(0,bob);
    santa();
    ctx.restore();
    let px=84,py=bob-17;
    for(let i=0;i<3;i++){
      const phase=time*6-i*1.4;
      const dx=167+i*92,dy=-5-i*6+4*Math.sin(phase);
      ctx.beginPath();
      ctx.moveTo(px,py);
      ctx.quadraticCurveTo((px+dx)/2,dy+16,dx+23,dy-10);
      ctx.lineWidth=1.7;
      ctx.strokeStyle=gold;
      ctx.stroke();
      ctx.save();
      ctx.translate(dx,dy);
      deer(phase);
      ctx.restore();
      px=dx+23;py=dy-10;
    }

    // Measure from the rear of the runner, including the mirrored return trip.
    const across=(x+28*scale)/w;
    if(nextDrop<3 && across>=.12+.32*nextDrop){
      nextDrop++;
      return {
        x:direction>0 ? across : 1-across,
        y:(y+(42+bob)*scale)/h,
        speed:direction*(w+550*scale)/(duration*w),
        time
      };
    }
  };
})();
