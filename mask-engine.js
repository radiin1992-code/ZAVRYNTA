/* ZAVRYNTA Mask Engine — vector masks with optional feathered alpha edges. */
(()=> {
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 function path(ctx,type,x,y,w,h,points=null,roundness=16){
  ctx.beginPath();
  if(type==='circle'||type==='ellipse')ctx.ellipse(x+w/2,y+h/2,Math.max(1,w/2),Math.max(1,h/2),0,0,Math.PI*2);
  else if(type==='diamond'){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+h/2);ctx.lineTo(x+w/2,y+h);ctx.lineTo(x,y+h/2);ctx.closePath()}
  else if(type==='polygon'&&Array.isArray(points)&&points.length>=3){const px=point=>x+clamp(point.x,0,100)/100*w,py=point=>y+clamp(point.y,0,100)/100*h,segment=(from,to)=>{if(Number.isFinite(from.outX)&&Number.isFinite(from.outY)&&Number.isFinite(to.inX)&&Number.isFinite(to.inY)&&ctx.bezierCurveTo)ctx.bezierCurveTo(px(from.outX===undefined?from: {x:from.outX}),py(from.outY===undefined?from:{y:from.outY}),px({x:to.inX}),py({y:to.inY}),px(to),py(to));else ctx.lineTo(px(to),py(to))};ctx.moveTo(px(points[0]),py(points[0]));for(let i=1;i<points.length;i++)segment(points[i-1],points[i]);segment(points[points.length-1],points[0]);ctx.closePath()}
  else if(type==='rounded'){const r=Math.min(w,h)*clamp(roundness,0,50)/100;if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
  else ctx.rect(x,y,w,h);
 }
 function makeCanvas(w,h){if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function draw(ctx,source,dw,dh,mask){
  if(!mask||!mask.type||mask.type==='none'){ctx.drawImage(source,-dw/2,-dh/2,dw,dh);return}
  const inset=clamp(mask.inset,0,45)/100,x=dw*inset,y=dh*inset,mw=dw-2*x,mh=dh-2*y,feather=clamp(mask.feather,0,80);
  const out=makeCanvas(Math.max(1,Math.ceil(dw)),Math.max(1,Math.ceil(dh))),oc=out.getContext('2d');
  oc.drawImage(source,0,0,dw,dh);
  const alpha=makeCanvas(out.width,out.height),ac=alpha.getContext('2d');
  if(mask.invert){ac.fillStyle='#fff';ac.fillRect(0,0,out.width,out.height);ac.globalCompositeOperation='destination-out'}
  ac.filter=feather?'blur('+feather+'px)':'none';ac.fillStyle='#fff';path(ac,mask.type,x,y,mw,mh,mask.points,mask.roundness??16);ac.fill();
  oc.globalCompositeOperation='destination-in';oc.drawImage(alpha,0,0);
  ctx.drawImage(out,-dw/2,-dh/2,dw,dh);
 }
 window.ZAVRYNTA_MASKS={draw,types:['none','rectangle','rounded','circle','ellipse','diamond','polygon']};
})();