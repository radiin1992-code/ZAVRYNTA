/* ZAVRYNTA Effects Engine — Canvas filter stack and lightweight overlays. */
(()=> {
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 const number=(item,key,fallback)=>Number.isFinite(+item[key])?+item[key]:fallback;
 function filter(item,get=(k,d)=>number(item,k,d)){
  const blur=clamp(get('effectBlur',0),0,30);
  const exposure=clamp(get('exposure',number(item,'exposure',0)),-2,2);
  const vibrance=clamp(get('vibrance',number(item,'vibrance',0)),-100,100);
  const saturation=clamp(get('saturation',number(item,'saturation',100)),0,300);
  const gray=clamp(get('effectGrayscale',0),0,100);
  const sepia=clamp(get('effectSepia',0),0,100);
  const hue=clamp(get('effectHue',0),-180,180);
  const invert=clamp(get('effectInvert',0),0,100);
  return ['brightness('+clamp(get('brightness',number(item,'brightness',100)),0,250)+'%)','contrast('+clamp(get('contrast',number(item,'contrast',100)),0,250)+'%)','saturate('+clamp(saturation*(1+vibrance/200),0,400)+'%)','brightness('+Math.round(Math.pow(2,exposure)*100)+'%)','blur('+blur+'px)','grayscale('+gray+'%)','sepia('+sepia+'%)','hue-rotate('+hue+'deg)','invert('+invert+'%)'].join(' ');
 }
 function parseCube(text){
  const lines=String(text).split(/\r?\n/);let size=0,min=[0,0,0],max=[1,1,1],values=[];
  for(const raw of lines){const line=raw.replace(/#.*$/,'').trim();if(!line)continue;const p=line.split(/\s+/);if(p[0]==='LUT_3D_SIZE'){size=+p[1];continue}if(p[0]==='DOMAIN_MIN'){min=p.slice(1,4).map(Number);continue}if(p[0]==='DOMAIN_MAX'){max=p.slice(1,4).map(Number);continue}if(p.length===3&&p.every(v=>Number.isFinite(+v)))values.push(p.map(Number))}
  if(![17,33].includes(size)||values.length!==size**3)throw new Error('Only complete 17³ or 33³ .cube LUT files are supported.');
  if(!min.every(Number.isFinite)||!max.every(Number.isFinite)||max.some((v,i)=>v<=min[i]))throw new Error('Invalid LUT domain.');
  return {size,min,max,values};
 }
 function applyLut(ctx,source,dx,dy,dw,dh,lut){
  if(!lut||!lut.values||!source)return false;
  const w=Math.max(1,Math.min(1920,Math.round(Math.abs(dw)))),h=Math.max(1,Math.min(1920,Math.round(Math.abs(dh))));
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:true});if(!c)return false;c.drawImage(source,0,0,w,h);
  const image=c.getImageData(0,0,w,h),d=image.data,n=lut.size-1,lo=lut.min,range=lut.max.map((v,i)=>v-lo[i]),cube=lut.values;
  for(let i=0;i<d.length;i+=4){const q=[0,1,2].map(k=>clamp((d[i+k]/255-lo[k])/range[k],0,1)*n),a=q.map(Math.floor),b=q.map((v,k)=>Math.min(n,a[k]+1)),f=q.map((v,k)=>v-a[k]);
   const sample=(r,g,bl)=>cube[bl*lut.size*lut.size+g*lut.size+r];
   for(let ch=0;ch<3;ch++){let out=0;for(let z=0;z<2;z++)for(let y=0;y<2;y++)for(let x=0;x<2;x++){const weight=(x?f[0]:1-f[0])*(y?f[1]:1-f[1])*(z?f[2]:1-f[2]);out+=sample(x?b[0]:a[0],y?b[1]:a[1],z?b[2]:a[2])[ch]*weight}d[i+ch]=Math.round(clamp(out,0,1)*255)}
  }
  c.putImageData(image,0,0);ctx.drawImage(canvas,dx,dy,dw,dh);return true;
 }
 function applyHsl(ctx,source,dx,dy,dw,dh,settings){
  if(!settings||!Object.values(settings).some(v=>v&&((v.hue||0)!==0||(v.saturation||0)!==0||(v.luminance||0)!==0)))return false;
  const w=Math.max(1,Math.min(960,Math.round(Math.abs(dw)))),h=Math.max(1,Math.min(960,Math.round(Math.abs(dh))));
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:true});if(!c)return false;c.drawImage(source,0,0,w,h);
  const image=c.getImageData(0,0,w,h),d=image.data,groups=['red','orange','yellow','green','cyan','blue','purple','magenta'];
  const ranges=[[345,15],[15,45],[45,75],[75,165],[165,195],[195,255],[255,285],[285,345]];
  const rgbToHsl=(r,g,b)=>{const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;let hue=0,sat=0,l=(max+min)/2;if(delta){sat=delta/(1-Math.abs(2*l-1));if(max===r)hue=60*(((g-b)/delta)%6);else if(max===g)hue=60*((b-r)/delta+2);else hue=60*((r-g)/delta+4)}return [(hue+360)%360,sat,l]};
  const hslToRgb=(h,s,l)=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),z=l-c/2;let v=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return v.map(q=>Math.round((q+z)*255))};
  for(let i=0;i<d.length;i+=4){let [hue,sat,lum]=rgbToHsl(d[i]/255,d[i+1]/255,d[i+2]/255);let idx=ranges.findIndex((r,k)=>k===0?(hue>=345||hue<15):hue>=r[0]&&hue<r[1]);if(idx<0)continue;const v=settings[groups[idx]]||{},weight=Math.max(0,Math.min(1,(sat-.04)/.35));hue=(hue+(v.hue||0)*weight+360)%360;sat=Math.max(0,Math.min(1,sat*(1+(v.saturation||0)/100*weight)));lum=Math.max(0,Math.min(1,lum+(v.luminance||0)/200*weight));const rgb=hslToRgb(hue,sat,lum);d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2]}
  c.putImageData(image,0,0);ctx.drawImage(canvas,dx,dy,dw,dh);return true;
 }
 function applyCurves(ctx,source,dx,dy,dw,dh,curves){
  if(!curves||!Object.values(curves).some(c=>c&&((c.black??0)!==0||(c.mid??50)!==50||(c.white??100)!==100||(c.blackOut??0)!==0||(c.midOut??50)!==50||(c.whiteOut??100)!==100)))return false;
  const w=Math.max(1,Math.min(960,Math.round(Math.abs(dw)))),h=Math.max(1,Math.min(960,Math.round(Math.abs(dh))));
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:true});if(!c)return false;c.drawImage(source,0,0,w,h);
  const image=c.getImageData(0,0,w,h),d=image.data,channels=['master','red','green','blue'],tables={};
  for(const name of channels){const v=curves[name]||{},black=clamp(v.black??0,0,100),mid=clamp(v.mid??50,1,99),white=clamp(v.white??100,0,100),out=[];
   const x0=black/100,x1=mid/100,x2=white/100,y0=clamp(v.blackOut??0,0,100)/100,y1=clamp(v.midOut??50,0,100)/100,y2=clamp(v.whiteOut??100,0,100)/100;
   for(let n=0;n<256;n++){const x=n/255;let y;if(x<=x1){const t=x1===x0?1:clamp((x-x0)/(x1-x0),0,1);y=y0+(y1-y0)*t}else{const t=x2===x1?1:clamp((x-x1)/(x2-x1),0,1);y=y1+(y2-y1)*t}out[n]=Math.round(clamp(y,0,1)*255)}
   tables[name]=out;
  }
  for(let i=0;i<d.length;i+=4){for(let ch=0;ch<3;ch++){const v=tables[['red','green','blue'][ch]][d[i+ch]];d[i+ch]=tables.master[v]}}
  c.putImageData(image,0,0);ctx.drawImage(canvas,dx,dy,dw,dh);return true;
 }
 function applyWheels(ctx,source,dx,dy,dw,dh,wheels){
  if(!wheels||!['shadows','midtones','highlights'].some(k=>Math.abs(+wheels[k]?.amount||0)>.001))return false;
  const w=Math.max(1,Math.min(960,Math.round(Math.abs(dw)))),h=Math.max(1,Math.min(960,Math.round(Math.abs(dh))));
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:true});if(!c)return false;c.drawImage(source,0,0,w,h);
  const image=c.getImageData(0,0,w,h),d=image.data;
  const tint=(hue)=>{const a=((hue%360)+360)%360/60,x=1-Math.abs(a%2-1);return a<1?[1,x,0]:a<2?[x,1,0]:a<3?[0,1,x]:a<4?[0,x,1]:a<5?[x,0,1]:[1,0,x]};
  const colors={};for(const k of ['shadows','midtones','highlights'])colors[k]=tint(+wheels[k]?.hue||0);
  for(let i=0;i<d.length;i+=4){const lum=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;const weights={shadows:Math.pow(1-clamp(lum/.58,0,1),1.5),highlights:Math.pow(clamp((lum-.42)/.58,0,1),1.5),midtones:Math.max(0,1-Math.abs(lum-.5)*2)};
   for(const k of Object.keys(weights)){const amount=clamp(+wheels[k]?.amount||0,0,100)/100*weights[k]*.32;if(!amount)continue;const col=colors[k];for(let ch=0;ch<3;ch++)d[i+ch]=Math.round(clamp(d[i+ch]+(col[ch]-.5)*255*amount,0,255))}
  }
  c.putImageData(image,0,0);ctx.drawImage(canvas,dx,dy,dw,dh);return true;
 }
 function applyChromaKey(ctx,source,dx,dy,dw,dh,settings){
  if(!settings||settings.enabled!==true)return false;
  const w=Math.max(1,Math.min(960,Math.round(Math.abs(dw)))),h=Math.max(1,Math.min(960,Math.round(Math.abs(dh))));
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');if(!c)return false;c.drawImage(source,0,0,w,h);
  let image;try{image=c.getImageData(0,0,w,h)}catch(e){return false}
  const hex=String(settings.color||'#00ff00').replace('#','');if(!/^[0-9a-f]{6}$/i.test(hex))return false;
  const key=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];
  const tolerance=clamp(number(settings,'tolerance',55),0,255),shrink=clamp(number(settings,'shrink',0),0,80),softness=clamp(number(settings,'softness',25),0,100)*2.55,spill=clamp(number(settings,'spill',0),0,100)/100;
  const threshold=tolerance*1.732+shrink*2.5,data=image.data,keyChannel=key.indexOf(Math.max(...key));
  for(let i=0;i<data.length;i+=4){
   const dr=data[i]-key[0],dg=data[i+1]-key[1],db=data[i+2]-key[2],distance=Math.sqrt(dr*dr+dg*dg+db*db);
   const keep=softness>0?clamp((distance-threshold)/softness,0,1):(distance>threshold?1:0);
   data[i+3]=Math.round(data[i+3]*keep);
   if(spill&&keep<1){const other=(data[i+(keyChannel===0?1:0)]+data[i+(keyChannel===2?1:2)])/2,excess=Math.max(0,data[i+keyChannel]-other),remove=excess*spill*(1-keep);data[i+keyChannel]=Math.round(Math.max(0,data[i+keyChannel]-remove));for(let ch=0;ch<3;ch++)if(ch!==keyChannel)data[i+ch]=Math.round(clamp(data[i+ch]+remove*.18,0,255))}
  }
  c.putImageData(image,0,0);ctx.drawImage(canvas,dx,dy,dw,dh);return true;
 }
 function applyColorPipeline(ctx,source,dx,dy,dw,dh,settings){
  if(!settings)return false;
  const hasChroma=!!settings.chromaKey?.enabled,hasLut=!!settings.lut,hasHsl=!!settings.hsl&&Object.values(settings.hsl).some(v=>v&&(v.hue||v.saturation||v.luminance)),hasCurves=!!settings.curves&&Object.values(settings.curves).some(v=>v&&((v.black??0)!==0||(v.mid??50)!==50||(v.white??100)!==100||(v.blackOut??0)!==0||(v.midOut??50)!==50||(v.whiteOut??100)!==100)),hasWheels=!!settings.wheels&&['shadows','midtones','highlights'].some(k=>(settings.wheels[k]?.amount||0)!==0);
  if(!hasLut&&!hasHsl&&!hasCurves&&!hasWheels&&!hasChroma)return false;
  const w=Math.max(1,Math.min(960,Math.round(Math.abs(dw)))),h=Math.max(1,Math.min(960,Math.round(Math.abs(dh))));
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');if(!c)return false;c.drawImage(source,0,0,w,h);
  const run=(fn,arg)=>{if(!arg)return;const next=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');next.width=w;next.height=h;const nc=next.getContext('2d');if(fn(nc,canvas,0,0,w,h,arg)){c.clearRect(0,0,w,h);c.drawImage(next,0,0,w,h)}};
  if(hasHsl)run(applyHsl,settings.hsl);if(hasCurves)run(applyCurves,settings.curves);if(hasLut)run(applyLut,settings.lut);if(hasWheels)run(applyWheels,settings.wheels);if(hasChroma)run(applyChromaKey,settings.chromaKey);
  ctx.drawImage(canvas,dx,dy,dw,dh);return true;
 }
 function overlay(ctx,item,w,h,get=(k,d)=>number(item,k,d)){
  const vignette=clamp(get('effectVignette',0),0,100);
  const temperature=clamp(get('temperature',number(item,'temperature',0)),-100,100);
  const tint=clamp(get('tint',number(item,'tint',0)),-100,100);
  if(temperature||tint){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=Math.min(.32,Math.max(Math.abs(temperature),Math.abs(tint))/360);ctx.fillStyle=temperature>0?'#ff9b55':temperature<0?'#579fff':tint>0?'#bd68d4':'#63c58b';ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
  const glow=clamp(get('effectGlow',0),0,100);
  if(glow){const g=ctx.createRadialGradient(0,0,Math.min(w,h)*.08,0,0,Math.max(w,h)*.72);g.addColorStop(0,'rgba(255,255,255,'+(glow/260)+')');g.addColorStop(.55,'rgba(255,255,255,'+(glow/900)+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
  if(vignette){const r=Math.max(w,h)*.72,g=ctx.createRadialGradient(0,0,Math.min(w,h)*.18,0,0,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.65,'rgba(0,0,0,'+(vignette/900)+')');g.addColorStop(1,'rgba(0,0,0,'+(vignette/115)+')');ctx.save();ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()}
 }
 window.ZAVRYNTA_EFFECTS={filter,overlay,parseCube,applyLut,applyHsl,applyCurves,applyWheels,applyChromaKey,applyColorPipeline};
})();