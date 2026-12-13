/* Draws the golden rays and floating dust for the Kalam card. Returns a cleanup function. */
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function layer(c,seed,kmin,kmax,lo,hi,pw,gain){
  var S=c.width,x=c.getContext('2d'),R=rng(seed),N=3600,i,k,comps=[],norm=0;
  for(i=0;i<16;i++){var a=.4+R()*.6;comps.push([kmin+Math.floor(R()*(kmax-kmin+1)),R()*6.2832,a]);norm+=a*a}
  norm=Math.sqrt(norm);
  var prof=new Float32Array(N);
  for(i=0;i<N;i++){var th=i/N*6.2832,v=0;for(k=0;k<comps.length;k++)v+=comps[k][2]*Math.sin(comps[k][0]*th+comps[k][1]);
    var t=Math.min(1,Math.max(0,(v/norm-lo)/(hi-lo)));prof[i]=Math.pow(t*t*(3-2*t),pw)}
  var img=x.createImageData(S,S),d=img.data,h=S/2,py,px;
  for(py=0;py<S;py++)for(px=0;px<S;px++){
    var dx=px-h+.5,dy=py-h+.5,r=Math.sqrt(dx*dx+dy*dy)/h,o=(py*S+px)*4;
    if(r>=1)continue;
    var ang=Math.atan2(dy,dx);if(ang<0)ang+=6.2832;
    var f=Math.pow(1-r,1.5)*(.3+.7*Math.exp(-2.2*r))*prof[(ang/6.2832*N)|0]*gain;
    d[o]=255;d[o+1]=Math.round(246-r*52);d[o+2]=Math.round(214-r*110);d[o+3]=Math.min(255,Math.round(f*255));
  }
  x.putImageData(img,0,0);
}

export function startKalamEffects(card) {
  const L = card.querySelectorAll("canvas[data-ray]");
  layer(L[0], 11, 2, 9, 0, 1.5, 1.3, 0.95);
  layer(L[1], 29, 8, 22, 0.25, 1.5, 1.4, 1);
  layer(L[2], 53, 25, 70, 0.5, 1.6, 1.5, 0.9);

  const cv = card.querySelector("canvas[data-dust]");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const cx = cv.getContext("2d");
  const R = rng(5);
  let W = 0, H = 0, dpr = 1, raf = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = cv.clientWidth * dpr;
    H = cv.height = cv.clientHeight * dpr;
  };
  const P = Array.from({ length: 38 }, () => ({ x: R(), y: R(), r: 0.4 + R() * 1.3, v: 0.012 + R() * 0.03, ph: R() * 6.28, sp: 0.6 + R() * 1.4, dr: (R() - 0.5) * 0.01 }));
  const frame = (ts) => {
    const t = ts / 1000;
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v / 60;
      p.x += p.dr / 60 + Math.sin(t * 0.5 + p.ph) * 0.0003;
      if (p.y < -0.02) { p.y = 1.02; p.x = R(); }
      const tw = 0.35 + 0.65 * Math.max(0, Math.sin(t * p.sp + p.ph));
      const rad = p.r * dpr * 3.2;
      const g = cx.createRadialGradient(p.x * W, p.y * H, 0, p.x * W, p.y * H, rad);
      g.addColorStop(0, `rgba(255,238,175,${0.85 * tw})`);
      g.addColorStop(1, "rgba(255,220,140,0)");
      cx.fillStyle = g;
      cx.beginPath();
      cx.arc(p.x * W, p.y * H, rad, 0, 6.2832);
      cx.fill();
    }
    raf = requestAnimationFrame(frame);
  };
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  // animate only while the card is on screen
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) raf = requestAnimationFrame(frame);
  });
  io.observe(card);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
