/* ZAVRYNTA Effects Engine — Canvas filter stack and lightweight overlays. */
(()=> {
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 const number=(item,key,fallback)=>Number.isFinite(+item[key])?+item[key]:fallback;
 function filter(item,get=(k,d)=>number(item,k,d)){
  const blur=clamp(get('effectBlur',0),0,30);\n  const exposure=clamp(number(item,'exposure',0),-2,2);\n  const vibrance=clamp(number(item,'vibrance',0),-100,100);\n  const saturation=clamp(number(item,'saturation',100),0,300);
  const gray=clamp(get('effectGrayscale',0),0,100);
  const sepia=clamp(get('effectSepia',0),0,100);
  const hue=clamp(get('effectHue',0),-180,180);
  const invert=clamp(get('effectInvert',0),0,100);
  return ['brightness('+clamp(number(item,'brightness',100),0,250)+'%)','contrast('+clamp(number(item,'contrast',100),0,250)+'%)','saturate('+clamp(saturation*(1+vibrance/200),0,400)+'%)','brightness('+Math.round(Math.pow(2,exposure)*100)+'%)','blur('+blur+'px)','grayscale('+gray+'%)','sepia('+sepia+'%)','hue-rotate('+hue+'deg)','invert('+invert+'%)'].join(' ');
 }
 function overlay(ctx,item,w,h,get=(k,d)=>number(item,k,d)){
  const vignette=clamp(get('effectVignette',0),0,100);\n  const temperature=clamp(number(item,'temperature',0),-100,100);\n  const tint=clamp(number(item,'tint',0),-100,100);\n  if(temperature||tint){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=Math.min(.32,Math.max(Math.abs(temperature),Math.abs(tint))/360);ctx.fillStyle=temperature>0?'#ff9b55':temperature<0?'#579fff':tint>0?'#bd68d4':'#63c58b';ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
  const glow=clamp(get('effectGlow',0),0,100);
  if(glow){const g=ctx.createRadialGradient(0,0,Math.min(w,h)*.08,0,0,Math.max(w,h)*.72);g.addColorStop(0,'rgba(255,255,255,'+(glow/260)+')');g.addColorStop(.55,'rgba(255,255,255,'+(glow/900)+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
  if(vignette){const r=Math.max(w,h)*.72,g=ctx.createRadialGradient(0,0,Math.min(w,h)*.18,0,0,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.65,'rgba(0,0,0,'+(vignette/900)+')');g.addColorStop(1,'rgba(0,0,0,'+(vignette/115)+')');ctx.save();ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
 }
 window.ZAVRYNTA_EFFECTS={filter,overlay};
})();