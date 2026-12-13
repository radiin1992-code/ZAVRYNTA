/* ZAVRYNTA Keyframe Engine — local deterministic interpolation and editable Bezier curves. */
(()=> {
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const easings={
  linear:t=>t,
  easeIn:t=>t*t,
  easeOut:t=>1-(1-t)*(1-t),
  easeInOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
  smooth:t=>t*t*(3-2*t),
  hold:t=>0,
  cubicBezier:(t,k)=>{
   const p=k||{},x1=clamp(Number(p.x1??.25),0,1),y1=clamp(Number(p.y1??.1),-2,3),x2=clamp(Number(p.x2??.25),0,1),y2=clamp(Number(p.y2??1),-2,3);
   const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
   const sample=(a,b,c,t)=>((a*t+b)*t+c)*t,derivative=(a,b,c,t)=>(3*a*t+2*b)*t+c;
   let u=t;
   for(let i=0;i<8;i++){const err=sample(ax,bx,cx,u)-t,d=derivative(ax,bx,cx,u);if(Math.abs(err)<1e-6||Math.abs(d)<1e-6)break;u=clamp(u-err/d,0,1)}
   let lo=0,hi=1;for(let i=0;i<12;i++){const x=sample(ax,bx,cx,u);if(Math.abs(x-t)<1e-6)break;if(x<t)lo=u;else hi=u;u=(lo+hi)/2}
   return sample(ay,by,cy,u);
  }
 };
 function evaluate(frames,property,time,fallback){
  const list=(frames||[]).filter(k=>k.property===property).sort((a,b)=>a.time-b.time);
  if(!list.length)return fallback;
  if(time<=list[0].time)return list[0].value;
  if(time>=list[list.length-1].time)return list[list.length-1].value;
  let left=list[0],right=list[list.length-1];
  for(let i=0;i<list.length-1;i++){if(time>=list[i].time&&time<=list[i+1].time){left=list[i];right=list[i+1];break}}
  const span=Math.max(.000001,right.time-left.time),raw=clamp((time-left.time)/span,0,1),ease=easings[left.easing]||easings.linear,t=ease(raw,left.bezier);
  return Number(left.value)+(Number(right.value)-Number(left.value))*t;
 }
 function upsert(frames,key){
  const list=Array.isArray(frames)?frames:[],same=list.findIndex(k=>k.property===key.property&&Math.abs(k.time-key.time)<.001);
  const next={id:key.id||('kf-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6)),time:Math.max(0,Number(key.time)||0),property:String(key.property),value:Number(key.value)||0,easing:easings[key.easing]?key.easing:'linear',bezier:key.bezier||{x1:.25,y1:.1,x2:.25,y2:1}};
  if(same>=0)list[same]=next;else list.push(next);
  list.sort((a,b)=>a.time-b.time);return list;
 }
 function remove(frames,id){return (frames||[]).filter(k=>k.id!==id)}
 window.ZAVRYNTA_KEYFRAMES={evaluate,upsert,remove,easings:Object.keys(easings)};
})();