/* ZAVRYNTA Mask Engine — vector clip masks for Canvas 2D layers. */
(()=> {
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 function path(ctx,type,x,y,w,h){
  ctx.beginPath();
  if(type==='circle'||type==='ellipse')ctx.ellipse(x+w/2,y+h/2,Math.max(1,w/2),Math.max(1,h/2),0,0,Math.PI*2);
  else if(type==='diamond'){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+h/2);ctx.lineTo(x+w/2,y+h);ctx.lineTo(x,y+h/2);ctx.closePath()}
  else if(type==='rounded'){const r=Math.min(w,h)*.16;ctx.roundRect(x,y,w,h,r)}
  else ctx.rect(x,y,w,h);
 }
 function apply(ctx,mask,w,h){
  if(!mask||!mask.type||mask.type==='none')return;
  const inset=clamp(mask.inset,0,45)/100,x=w*inset,y=h*inset,mw=w-2*x,mh=h-2*y;
  path(ctx,mask.type,x,y,mw,mh);
  if(mask.invert){
   ctx.beginPath();ctx.rect(0,0,w,h);path(ctx,mask.type,x,y,mw,mh);
   try{ctx.clip('evenodd')}catch(_){ctx.clip()}
  }else ctx.clip();
 }
 window.ZAVRYNTA_MASKS={apply,types:['none','rectangle','rounded','circle','ellipse','diamond']};
})();