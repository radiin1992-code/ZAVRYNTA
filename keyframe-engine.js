/* ZAVRYNTA Keyframe Engine — deterministic local interpolation. */
(()=> {
 const easings={
  linear:t=>t,
  easeIn:t=>t*t,
  easeOut:t=>1-(1-t)*(1-t),
  easeInOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
  smooth:t=>t*t*(3-2*t),
  hold:t=>0
 };
 function evaluate(frames,property,time,fallback){
  const list=(frames||[]).filter(k=>k.property===property).sort((a,b)=>a.time-b.time);
  if(!list.length)return fallback;
  if(time<=list[0].time)return list[0].value;
  if(time>=list[list.length-1].time)return list[list.length-1].value;
  let left=list[0],right=list[list.length-1];
  for(let i=0;i<list.length-1;i++){if(time>=list[i].time&&time<=list[i+1].time){left=list[i];right=list[i+1];break}}
  const span=Math.max(.000001,right.time-left.time),raw=Math.max(0,Math.min(1,(time-left.time)/span)),ease=easings[left.easing]||easings.linear,t=ease(raw);
  return Number(left.value)+(Number(right.value)-Number(left.value))*t;
 }
 function upsert(frames,key){
  const list=Array.isArray(frames)?frames:[],same=list.findIndex(k=>k.property===key.property&&Math.abs(k.time-key.time)<.001);
  const next={id:key.id||('kf-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6)),time:Math.max(0,Number(key.time)||0),property:String(key.property),value:Number(key.value)||0,easing:easings[key.easing]?key.easing:'linear'};
  if(same>=0)list[same]=next;else list.push(next);
  list.sort((a,b)=>a.time-b.time);return list;
 }
 function remove(frames,id){return (frames||[]).filter(k=>k.id!==id)}
 window.ZAVRYNTA_KEYFRAMES={evaluate,upsert,remove,easings:Object.keys(easings)};
})();