/* ZAVRYNTA Effects Engine — Canvas filter stack and lightweight overlays. */
(()=> {
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 const number=(item,key,fallback)=>Number.isFinite(+item[key])?+item[key]:fallback;
 function filter(item,get=(k,d)=>number(item,k,d)){
  const blur=clamp(get('effectBlur',0),0,30);
  const gray=clamp(get('effectGrayscale',0),0,100);
  const sepia=clamp(get('effectSepia',0),0,100);
  const hue=clamp(get('effectHue',0),-180,180);
  const invert=clamp(get('effectInvert',0),0,100);
  return ['brightness('+clamp(number(item,'brightness',100),0,250)+'%)','contrast('+clamp(number(item,'contrast',100),0,250)+'%)','saturate('+clamp(number(item,'saturation',100),0,300)+'%)','blur('+blur+'px)','grayscale('+gray+'%)','sepia('+sepia+'%)','hue-rotate('+hue+'deg)','invert('+invert+'%)'].join(' ');
 }
 function overlay(ctx,item,w,h,get=(k,d)=>number(item,k,d)){
  const vignette=clamp(get('effectVignette',0),0,100);
  const glow=clamp(get('effectGlow',0),0,100);
  if(glow){const g=ctx.createRadialGradient(0,0,Math.min(w,h)*.08,0,0,Math.max(w,h)*.72);g.addColorStop(0,'rgba(255,255,255,'+(glow/260)+')');g.addColorStop(.55,'rgba(255,255,255,'+(glow/900)+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
  if(vignette){const r=Math.max(w,h)*.72,g=ctx.createRadialGradient(0,0,Math.min(w,h)*.18,0,0,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.65,'rgba(0,0,0,'+(vignette/900)+')');g.addColorStop(1,'rgba(0,0,0,'+(vignette/115)+')');ctx.save();ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
 }
 window.ZAVRYNTA_EFFECTS={filter,overlay};
})();