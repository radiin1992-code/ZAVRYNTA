/* ZAVRYNTA PRO timeline layer — local, browser-native multi-clip editor. */
(()=> {
 const $=s=>document.querySelector(s), state={items:[],selected:null,overlays:[],audio:[],transition:'fade',duration:0,rendering:false,urls:[],ctx:null,projectId:'zavrynta-autosave',autosaveTimer:null};
 const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 const DB_NAME='zavrynta-projects-v1',DB_STORE='projects';
 function openProjectDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(DB_STORE))req.result.createObjectStore(DB_STORE,{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
 async function putProject(record){const db=await openProjectDB();return new Promise((resolve,reject)=>{const tx=db.transaction(DB_STORE,'readwrite');tx.objectStore(DB_STORE).put(record);tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=()=>{db.close();reject(tx.error)}})}
 async function getProjects(){const db=await openProjectDB();return new Promise((resolve,reject)=>{const req=db.transaction(DB_STORE,'readonly').objectStore(DB_STORE).getAll();req.onsuccess=()=>{db.close();resolve(req.result||[])};req.onerror=()=>{db.close();reject(req.error)}})}
 async function saveProject(silent=false){
  try{
   const name=($('#proProjectName')?.value||'Untitled project').trim().slice(0,70)||'Untitled project';
   const clips=state.items.map(x=>({id:x.id,name:x.name,kind:x.kind,blob:x.file||null,duration:x.duration,trimStart:x.trimStart,trimEnd:x.trimEnd,speed:x.speed,start:x.start||0,track:x.track||1,volume:x.volume,brightness:x.brightness,contrast:x.contrast,saturation:x.saturation,effectBlur:x.effectBlur||0,effectGrayscale:x.effectGrayscale||0,effectSepia:x.effectSepia||0,effectHue:x.effectHue||0,effectInvert:x.effectInvert||0,effectGlow:x.effectGlow||0,effectVignette:x.effectVignette||0,rotation:x.rotation,fit:x.fit,width:x.width,height:x.height,keyframes:x.keyframes||[],mask:x.mask||{type:'none',invert:false,inset:0,feather:0},blendMode:x.blendMode||'source-over'}));
   const audio=state.audio.map(x=>({id:x.id,name:x.name,blob:x.file||null,volume:x.volume,start:x.start,end:x.end,fadeIn:x.fadeIn||0,fadeOut:x.fadeOut||0}));
   await putProject({id:state.projectId,name,updatedAt:Date.now(),version:1,clips,audio,overlays:state.overlays,transition:state.transition,selected:state.selected});
   if(!silent)notify('Project saved on this device.');
   return true;
  }catch(err){console.error('ZAVRYNTA project save failed',err);if(!silent)notify('Could not save this project. Device storage may be full or unavailable.');return false}
 }
 function scheduleAutosave(){if(state.autosaveTimer)clearTimeout(state.autosaveTimer);if(!state.items.length&&!state.overlays.length&&!state.audio.length)return;state.autosaveTimer=setTimeout(()=>saveProject(true),900)}
 async function loadProject(id){
  try{
   const records=await getProjects(),record=records.find(x=>x.id===id);if(!record)return notify('Saved project not found.');
   state.urls.forEach(u=>URL.revokeObjectURL(u));state.urls=[];state.items=[];state.audio=[];state.overlays=record.overlays||[];state.transition=record.transition||'fade';state.selected=null;state.projectId=record.id;
   $('#proProjectName').value=record.name||'Untitled project';$('#proTransition').value=state.transition;
   for(const meta of (record.clips||[])){
    if(!meta.blob)continue;
    const file=new File([meta.blob],meta.name||'restored-media',{type:meta.blob.type|| (meta.kind==='image'?'image/png':'video/mp4')});
    importClip(file,meta);
   }
   for(const meta of (record.audio||[])){
    if(!meta.blob)continue;
    const file=new File([meta.blob],meta.name||'restored-audio',{type:meta.blob.type||'audio/mpeg'});
    importAudio(file,meta);
   }
   state.selected=record.selected||state.items[0]?.id||null;
   renderTracks();notify('Project opened. Media is restored from local device storage.');
  }catch(err){console.error('ZAVRYNTA project load failed',err);notify('Could not open this project in this browser.')}
 }
 async function openSavedProject(){
  try{const records=await getProjects();if(!records.length)return notify('No saved projects on this device yet.');
   const choices=records.sort((a,b)=>b.updatedAt-a.updatedAt).map((x,i)=>(i+1)+'. '+x.name+' — '+new Date(x.updatedAt).toLocaleString()).join('\\n');
   const answer=prompt('Enter the project number to open:\\n\\n'+choices);if(answer===null)return;
   const index=Number(answer)-1;if(!Number.isInteger(index)||index<0||index>=records.length)return notify('That project number is not valid.');
   await loadProject(records[index].id);
  }catch(err){console.error(err);notify('Local project storage is unavailable in this browser.')}
 }

 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const notify=s=>window.zavryntaToast?window.zavryntaToast(s):alert(s);
 const oldMount=window.ZAVRYNTA_MEDIA&&window.ZAVRYNTA_MEDIA.mount;
 function extension(f){return (f.name.split('.').pop()||'').toUpperCase()}
 function addStyles(){if($('#mediaProStyles'))return;let l=document.createElement('link');l.id='mediaProStyles';l.rel='stylesheet';l.href='media-pro.css';document.head.appendChild(l)}
 function mount(){
  if(oldMount)oldMount();
  if($('#proTimeline'))return;
  addStyles();
  const work=$('.media-workspace');if(!work)return;
  const section=document.createElement('section');section.id='proTimeline';section.className='pro-timeline';
  section.innerHTML='<div class="pro-head"><div><div class="eyebrow">MULTI-TRACK WORKSPACE</div><h3>Timeline <span>Editor</span></h3><p>Build a sequence from multiple clips, images, titles and audio.</p></div><div class="pro-actions"><button class="secondary-button" id="proAddMedia">＋ Add clips</button><button class="secondary-button" id="proAddAudio">♫ Add audio</button><button class="secondary-button" id="proSaveProject">Save project</button><button class="secondary-button" id="proOpenProject">Open project</button><button class="primary-button" id="proExport">Render project ↓</button></div></div><input id="proMediaInput" type="file" accept="video/*,image/*" multiple hidden><input id="proAudioInput" type="file" accept="audio/*" multiple hidden><div class="pro-toolbar"><label>Project <input id="proProjectName" type="text" maxlength="70" value="Untitled project" aria-label="Project name"></label><button id="proNewProject">＋ New project</button><button id="proAddTitle">＋ Text layer</button><label>Transition <select id="proTransition"><option value="fade">Crossfade</option><option value="wipe">Wipe</option><option value="zoom">Zoom</option><option value="cut">Cut</option></select></label><label>Canvas <select id="proRatio"><option value="16:9">16:9 Landscape</option><option value="9:16">9:16 Story</option><option value="1:1">1:1 Square</option><option value="4:5">4:5 Portrait</option><option value="original">Original</option></select></label><label>Resolution <select id="proResolution"><option value="1080">1080p</option><option value="720">720p</option><option value="480">480p</option></select></label><span id="proDuration">0.0 sec</span><button id="proClear">Clear timeline</button></div><div class="pro-tracklist"><div class="pro-track"><div class="pro-track-label"><b>VIDEO / IMAGE</b><small>Drag cards to reorder</small></div><div class="pro-track-items" id="proClips"><div class="pro-empty">Add multiple video clips or images to build your sequence.</div></div></div><div class="pro-track"><div class="pro-track-label"><b>TEXT / GRAPHICS</b><small>Timed overlays</small></div><div class="pro-track-items" id="proOverlays"><div class="pro-empty">Add title layers to place text over your video.</div></div></div><div class="pro-track"><div class="pro-track-label"><b>AUDIO</b><small>Music and sound</small></div><div class="pro-track-items" id="proAudio"><div class="pro-empty">Add music or sound effects.</div></div></div></div><div class="pro-preview-controls"><button id="proPreview">▶ Preview sequence</button><span id="proStatus">Project ready</span><div class="pro-progress"><span id="proProgress"></span></div></div><div class="pro-overlay-editor" id="proOverlayEditor" hidden></div><div class="pro-disclaimer">Exports are rendered in real time by your browser. WebM is the usual output format; MP4 depends on browser encoder support. Keep this page open while rendering.</div>';
  work.insertAdjacentElement('afterend',section);
  $('#proAddMedia').onclick=()=>$('#proMediaInput').click();$('#proAddAudio').onclick=()=>$('#proAudioInput').click();$('#proSaveProject').onclick=()=>{if(state.projectId==='zavrynta-autosave')state.projectId='project-'+uid();saveProject(false)};$('#proOpenProject').onclick=openSavedProject;$('#proMediaInput').onchange=e=>{[...e.target.files].forEach(importClip);e.target.value=''};$('#proAudioInput').onchange=e=>{[...e.target.files].forEach(importAudio);e.target.value=''};
  $('#proNewProject').onclick=()=>{if(!confirm('Start a new project? Save the current project first if you need it.'))return;state.items=[];state.overlays=[];state.audio=[];state.selected=null;state.projectId='zavrynta-autosave';$('#proProjectName').value='Untitled project';renderTracks()};$('#proAddTitle').onclick=()=>editOverlay();$('#proTransition').onchange=e=>state.transition=e.target.value;$('#proClear').onclick=()=>{if(!confirm('Clear all timeline tracks?'))return;state.items=[];state.overlays=[];state.audio=[];renderTracks()};$('#proPreview').onclick=preview;$('#proExport').onclick=renderExport;
  renderTracks();
 }
 function importClip(file,restored=null){
  const kind=file.type.startsWith('image/')?'image':'video';if(!['image','video'].includes(kind))return;
  const startAt=state.items.reduce((end,item)=>Math.max(end,(item.start||0)+Math.max(.1,(item.kind==='video'?Math.max(.1,item.trimEnd-item.trimStart):item.duration)/Math.max(.01,item.speed||1))),0);
  const url=URL.createObjectURL(file);state.urls.push(url);const item={id:restored?.id||uid(),file,url,name:file.name,kind,duration:kind==='image'?4:0,trimStart:0,trimEnd:0,speed:1,start:startAt,track:1,volume:100,brightness:100,contrast:100,saturation:100,effectBlur:0,effectGrayscale:0,effectSepia:0,effectHue:0,effectInvert:0,effectGlow:0,effectVignette:0,rotation:0,fit:'contain',...(restored||{}),file,url,name:file.name,kind};
  if(kind==='image'){const im=new Image();im.onload=()=>{item.duration=restored?.duration||4;item.width=im.naturalWidth;item.height=im.naturalHeight;renderTracks()};im.src=url;item.image=im}
  else {const v=document.createElement('video');v.preload='metadata';v.src=url;v.muted=true;v.onloadedmetadata=()=>{item.duration=v.duration;item.trimStart=restored?.trimStart||0;item.trimEnd=restored?.trimEnd||v.duration;item.width=v.videoWidth;item.height=v.videoHeight;item.video=v;renderTracks()};item.video=v}
  state.items.push(item);state.selected=item.id;renderTracks();
 }
 function importAudio(file,restored=null){if(!file.type.startsWith('audio/'))return;const url=URL.createObjectURL(file);state.urls.push(url);const a=new Audio();a.src=url;a.preload='metadata';const item={id:restored?.id||uid(),file,url,name:file.name,audio:a,volume:75,start:0,end:0,fadeIn:0,fadeOut:0,...(restored||{}),file,url,name:file.name,audio:a};a.onloadedmetadata=()=>{item.end=restored?.end||a.duration;renderTracks()};state.audio.push(item);renderTracks()}
 function totalDuration(){return sequence().reduce((n,s)=>Math.max(n,s.end),0)}
 function renderTracks(){
  const clips=$('#proClips'),over=$('#proOverlays'),aud=$('#proAudio');if(!clips)return;const duration=totalDuration();
  clips.innerHTML=(state.items.length?state.items.map((x,i)=>'<div class="pro-clip '+(state.selected===x.id?'selected':'')+'" draggable="true" data-id="'+x.id+'"><div class="pro-thumb">'+(x.kind==='image'?'▧':'▶')+'</div><div class="pro-clip-info"><b>'+esc(x.name)+'</b><small>Track '+(x.track||1)+' · '+(x.start||0).toFixed(1)+'s · '+(x.kind==='video'?'Video':'Image')+' · '+(x.kind==='video'?Math.max(0,x.trimEnd-x.trimStart).toFixed(1):x.duration.toFixed(1))+'s</small></div><button data-edit="'+x.id+'" title="Edit clip">⚙</button><button data-del="'+x.id+'" title="Remove">×</button></div>').join(''):'<div class="pro-empty">Add media to the timeline.</div>')+'<div class="zv-timeline-map">'+[1,2,3,4].map(track=>'<div class="zv-track-lane"><span>V'+track+'</span><div class="zv-track-ruler">'+state.items.filter(x=>(x.track||1)===track).map(x=>{const len=Math.max(.1,(x.kind==='video'?Math.max(.1,x.trimEnd-x.trimStart):x.duration)/Math.max(.01,x.speed||1)),left=Math.max(0,(x.start||0)/Math.max(.1,duration)*100),width=Math.max(1,len/Math.max(.1,duration)*100);return '<button class="zv-track-block '+(state.selected===x.id?'active':'')+'" data-map-edit="'+x.id+'" style="left:'+left+'%;width:'+Math.min(100-left,width)+'%" title="'+esc(x.name)+'">'+esc(x.name)+'</button>'}).join('')+'</div></div>').join('')+'</div>';
  over.innerHTML=state.overlays.length?state.overlays.map(x=>'<div class="pro-clip pro-layer"><div class="pro-thumb">T</div><div class="pro-clip-info"><b>'+esc(x.text||'Text layer')+'</b><small>'+x.start.toFixed(1)+'s → '+x.end.toFixed(1)+'s</small></div><button data-overlay="'+x.id+'">Edit</button><button data-odel="'+x.id+'">×</button></div>').join(''):'<div class="pro-empty">Add title layers to place text over your video.</div>';
  aud.innerHTML=state.audio.length?state.audio.map(x=>'<div class="pro-clip pro-audio-clip"><div class="pro-thumb">♫</div><div class="pro-clip-info"><b>'+esc(x.name)+'</b><small>'+x.volume+'% volume · '+(x.end||0).toFixed(1)+'s</small></div><button data-audio="'+x.id+'">Edit</button><button data-adel="'+x.id+'">×</button></div>').join(''):'<div class="pro-empty">Add music or sound effects.</div>';
  $('#proDuration').textContent=duration.toFixed(1)+' sec total';scheduleAutosave();
  clips.querySelectorAll('[data-id]').forEach(el=>{el.onclick=e=>{if(e.target.closest('button'))return;state.selected=el.dataset.id;renderTracks()};el.ondragstart=e=>{e.dataTransfer.setData('text/plain',el.dataset.id)};el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.preventDefault();const from=state.items.findIndex(x=>x.id===e.dataTransfer.getData('text/plain')),to=state.items.findIndex(x=>x.id===el.dataset.id);if(from<0||to<0)return;const [v]=state.items.splice(from,1);state.items.splice(to,0,v);renderTracks()}});
  clips.querySelectorAll('[data-map-edit]').forEach(b=>b.onclick=()=>editClip(b.dataset.mapEdit));
  clips.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{state.items=state.items.filter(x=>x.id!==b.dataset.del);renderTracks()});
  clips.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editClip(b.dataset.edit));clips.querySelectorAll('[data-animate]').forEach(b=>b.onclick=()=>editAnimation(b.dataset.animate));
  over.querySelectorAll('[data-overlay]').forEach(b=>b.onclick=()=>editOverlay(b.dataset.overlay));
  over.querySelectorAll('[data-odel]').forEach(b=>b.onclick=()=>{state.overlays=state.overlays.filter(x=>x.id!==b.dataset.odel);renderTracks()});
  aud.querySelectorAll('[data-adel]').forEach(b=>b.onclick=()=>{state.audio=state.audio.filter(x=>x.id!==b.dataset.adel);renderTracks()});
  aud.querySelectorAll('[data-audio]').forEach(b=>b.onclick=()=>editAudio(b.dataset.audio));
 }
 function editAnimation(id){
  const x=state.items.find(v=>v.id===id);if(!x)return;
  if(!Array.isArray(x.keyframes))x.keyframes=[];
  const p=$('#proOverlayEditor'),engine=window.ZAVRYNTA_KEYFRAMES;
  const props=[['positionX','Position X (%)',50],['positionY','Position Y (%)',50],['scale','Scale (%)',100],['rotation','Rotation (°)',0],['opacity','Opacity (%)',100],['effectBlur','Blur (px)',0],['effectGrayscale','Grayscale (%)',0],['effectSepia','Sepia (%)',0],['effectHue','Hue (°)',0],['effectInvert','Invert (%)',0],['effectGlow','Glow (%)',0],['effectVignette','Vignette (%)',0]];
  let selectedProperty='positionX',selectedEase='linear';
  const duration=Math.max(.1,x.kind==='video'?(x.trimEnd-x.trimStart)/Math.max(.01,x.speed):x.duration);
  const escAttr=v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const getList=()=>x.keyframes.filter(k=>k.property===selectedProperty).sort((a,b)=>a.time-b.time);
  const render=()=>{
   const list=getList(),values=list.map(k=>Number(k.value)),min=Math.min(0,...values),max=Math.max(100,...values),span=Math.max(1,max-min),lo=min-span*.12,hi=max+span*.12;
   const X=t=>Math.max(0,Math.min(600,t/duration*600)),Y=v=>170-(v-lo)/(hi-lo)*145;
   let path='';
   if(list.length>1){const samples=80,pts=[];for(let i=0;i<=samples;i++){const t=duration*i/samples,v=engine?engine.evaluate(x.keyframes,selectedProperty,t,props.find(a=>a[0]===selectedProperty)[2]):0;pts.push((i?'L':'M')+X(t).toFixed(1)+' '+Y(v).toFixed(1))}path='<path class="kf-curve" d="'+pts.join(' ')+'"/>'}
   const dots=list.map(k=>'<circle class="kf-point" data-kfid="'+escAttr(k.id)+'" cx="'+X(k.time).toFixed(1)+'" cy="'+Y(k.value).toFixed(1)+'" r="6"><title>'+k.time.toFixed(2)+'s · '+k.value+'</title></circle>').join('');
   p.innerHTML='<div class="pro-edit-head"><b>Motion & keyframes · '+esc(x.name)+'</b><button id="proEditClose">×</button></div>'+
    '<div class="kf-controls"><label>Property<select id="kfProperty">'+props.map(v=>'<option value="'+v[0]+'" '+(v[0]===selectedProperty?'selected':'')+'>'+v[1]+'</option>').join('')+'</select></label>'+
    '<label>Time (s)<input id="kfTime" type="number" min="0" max="'+duration.toFixed(2)+'" step=".01" value="'+(list[0]?.time||0)+'"></label>'+
    '<label>Value<input id="kfValue" type="number" step=".1" value="'+(list[0]?.value??props[0][2])+'"></label>'+
    '<label>Interpolation<select id="kfEase"><option value="linear" '+(selectedEase==='linear'?'selected':'')+'>Linear</option><option value="easeIn" '+(selectedEase==='easeIn'?'selected':'')+'>Ease In</option><option value="easeOut" '+(selectedEase==='easeOut'?'selected':'')+'>Ease Out</option><option value="easeInOut" '+(selectedEase==='easeInOut'?'selected':'')+'>Ease In Out</option><option value="smooth" '+(selectedEase==='smooth'?'selected':'')+'>Smooth</option><option value="hold" '+(selectedEase==='hold'?'selected':'')+'>Hold</option><option value="cubicBezier" '+(selectedEase==='cubicBezier'?'selected':'')+'>Cubic Bezier</option></select></label></div>'+
    '<div class="kf-graph-wrap"><div class="kf-graph-title"><b>Animation curve</b><small>Drag keyframe points to change time and value</small></div><svg id="kfGraph" viewBox="0 0 600 180" role="img" aria-label="Interactive animation curve"><path class="kf-grid" d="M0 25H600 M0 60H600 M0 95H600 M0 130H600 M0 165H600 M150 10V175 M300 10V175 M450 10V175"/>'+path+dots+'</svg><div class="kf-axis"><span>0.00s</span><span>'+duration.toFixed(2)+'s</span></div></div>'+
    '<div class="kf-bezier" id="kfBezier" '+(selectedEase==='cubicBezier'?'':'hidden')+'><label>X1<input id="kfX1" type="number" min="0" max="1" step=".01" value=".25"></label><label>Y1<input id="kfY1" type="number" min="-2" max="3" step=".01" value=".1"></label><label>X2<input id="kfX2" type="number" min="0" max="1" step=".01" value=".25"></label><label>Y2<input id="kfY2" type="number" min="-2" max="3" step=".01" value="1"></label></div>'+
    '<button class="primary-button" id="kfAdd">＋ Add / update keyframe</button><div class="kf-list">'+(list.length?list.map(k=>'<div class="kf-row"><span><b>'+esc(k.property)+'</b><small>'+k.time.toFixed(2)+'s · '+k.value+' · '+esc(k.easing)+'</small></span><button data-kfdel="'+escAttr(k.id)+'">×</button></div>').join(''):'<div class="pro-empty">Add at least two keyframes to create an animation.</div>')+'</div>';
   $('#proEditClose').onclick=()=>p.hidden=true;
   $('#kfProperty').onchange=e=>{selectedProperty=e.target.value;render()};
   $('#kfEase').onchange=e=>{selectedEase=e.target.value;$('#kfBezier').hidden=selectedEase!=='cubicBezier'};
   const bezier=()=>({x1:+$('#kfX1').value,y1:+$('#kfY1').value,x2:+$('#kfX2').value,y2:+$('#kfY2').value});
   $('#kfAdd').onclick=()=>{
    if(!engine)return notify('Keyframe engine did not load.');
    const time=Math.max(0,Math.min(duration,+$('#kfTime').value||0)),value=Number($('#kfValue').value);
    x.keyframes=engine.upsert(x.keyframes,{property:selectedProperty,time,value:Number.isFinite(value)?value:0,easing:selectedEase,bezier:bezier()});
    render();renderTracks();
   };
   p.querySelectorAll('[data-kfdel]').forEach(b=>b.onclick=()=>{x.keyframes=engine.remove(x.keyframes,b.dataset.kfdel);render();renderTracks()});
   const graph=$('#kfGraph');
   graph.querySelectorAll('.kf-point').forEach(dot=>{
    dot.onpointerdown=e=>{
     e.preventDefault();const key=x.keyframes.find(k=>k.id===dot.dataset.kfid);if(!key)return;
     graph.setPointerCapture?.(e.pointerId);
     const move=ev=>{const rect=graph.getBoundingClientRect(),px=(ev.clientX-rect.left)/rect.width*600,py=(ev.clientY-rect.top)/rect.height*180;key.time=Math.max(0,Math.min(duration,px/600*duration));const vals=getList().map(k=>+k.value),mn=Math.min(0,...vals),mx=Math.max(100,...vals),sp=Math.max(1,mx-mn),low=mn-sp*.12,high=mx+sp*.12;key.value=Number((low+(170-py)/145*(high-low)).toFixed(2));render();renderTracks()};
     const stop=()=>{graph.removeEventListener('pointermove',move);graph.removeEventListener('pointerup',stop);graph.removeEventListener('pointercancel',stop)};
     graph.addEventListener('pointermove',move);graph.addEventListener('pointerup',stop);graph.addEventListener('pointercancel',stop);
    };
   });
  };
  p.hidden=false;render();
 }
 function editClip(id){const x=state.items.find(v=>v.id===id);if(!x)return;const p=$('#proOverlayEditor');p.hidden=false;p.innerHTML='<div class="pro-edit-head"><b>Edit clip · '+esc(x.name)+'</b><button id="proEditClose">×</button></div><div class="pro-edit-grid">'+(x.kind==='video'?'<label>Trim start (sec)<input id="cStart" type="number" min="0" max="'+x.duration+'" step=".1" value="'+x.trimStart+'"></label><label>Trim end (sec)<input id="cEnd" type="number" min=".1" max="'+x.duration+'" step=".1" value="'+x.trimEnd+'"></label><label>Speed<select id="cSpeed">'+[.25,.5,.75,1,1.25,1.5,2].map(n=>'<option '+(x.speed===n?'selected':'')+' value="'+n+'">'+n+'×</option>').join('')+'</select></label><label>Clip audio<input id="cVolume" type="range" min="0" max="100" value="'+x.volume+'"></label>':'<label>Image duration (sec)<input id="cDuration" type="number" min=".5" max="60" step=".5" value="'+x.duration+'"></label>')+'<label>Brightness<input id="cBright" type="range" min="40" max="180" value="'+x.brightness+'"></label><label>Contrast<input id="cContrast" type="range" min="40" max="180" value="'+x.contrast+'"></label><label>Saturation<input id="cSat" type="range" min="0" max="200" value="'+x.saturation+'"></label><label>Blur<input id="cEffectBlur" type="range" min="0" max="30" value="'+(x.effectBlur||0)+'"></label><label>Grayscale<input id="cEffectGrayscale" type="range" min="0" max="100" value="'+(x.effectGrayscale||0)+'"></label><label>Sepia<input id="cEffectSepia" type="range" min="0" max="100" value="'+(x.effectSepia||0)+'"></label><label>Hue (deg)<input id="cEffectHue" type="range" min="-180" max="180" value="'+(x.effectHue||0)+'"></label><label>Invert<input id="cEffectInvert" type="range" min="0" max="100" value="'+(x.effectInvert||0)+'"></label><label>Glow<input id="cEffectGlow" type="range" min="0" max="100" value="'+(x.effectGlow||0)+'"></label><label>Vignette<input id="cEffectVignette" type="range" min="0" max="100" value="'+(x.effectVignette||0)+'"></label><label>Rotation<select id="cRotate">'+[0,90,180,270].map(n=>'<option '+(x.rotation===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Fit<select id="cFit"><option value="contain">Fit</option><option value="cover" '+(x.fit==='cover'?'selected':'')+'>Fill / crop</option></select></label><label>Timeline start (sec)<input id="cTimelineStart" type="number" min="0" step=".05" value="'+(x.start||0)+'"></label><label>Video track<select id="cTrack">'+[1,2,3,4].map(n=>'<option value="'+n+'" '+((x.track||1)===n?'selected':'')+'>Track '+n+'</option>').join('')+'</select></label><label>Blend mode<select id="cBlend">'+['source-over','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','exclusion'].map(v=>'<option value="'+v+'" '+((x.blendMode||'source-over')===v?'selected':'')+'>'+v.replace(/-/g,' ')+'</option>').join('')+'</select></label><label>Mask shape<select id="cMask"><option value="none">None</option><option value="rectangle">Rectangle</option><option value="rounded">Rounded rectangle</option><option value="circle">Circle</option><option value="ellipse">Ellipse</option><option value="diamond">Diamond</option></select></label><label><input id="cMaskInvert" type="checkbox" '+(x.mask?.invert?'checked':'')+'> Invert mask</label><label>Mask inset %<input id="cMaskInset" type="range" min="0" max="45" value="'+(x.mask?.inset||0)+'"></label><label>Mask feather (px)<input id="cMaskFeather" type="range" min="0" max="80" value="'+(x.mask?.feather||0)+'"></label></div><button class="primary-button" id="proSaveClip">Apply clip settings</button>';
  $('#proEditClose').onclick=()=>p.hidden=true;$('#proSaveClip').onclick=()=>{if(x.kind==='video'){x.trimStart=Math.max(0,Math.min(x.duration-.1,+$('#cStart').value||0));x.trimEnd=Math.max(x.trimStart+.1,Math.min(x.duration,+$('#cEnd').value||x.duration));x.speed=+$('#cSpeed').value;x.volume=+$('#cVolume').value}else x.duration=Math.max(.5,Math.min(60,+$('#cDuration').value||4));x.brightness=+$('#cBright').value;x.contrast=+$('#cContrast').value;x.start=Math.max(0,+$('#cTimelineStart').value||0);x.track=Math.max(1,Math.min(4,+$('#cTrack').value||1));x.saturation=+$('#cSat').value;x.effectBlur=+$('#cEffectBlur').value;x.effectGrayscale=+$('#cEffectGrayscale').value;x.effectSepia=+$('#cEffectSepia').value;x.effectHue=+$('#cEffectHue').value;x.effectInvert=+$('#cEffectInvert').value;x.effectGlow=+$('#cEffectGlow').value;x.effectVignette=+$('#cEffectVignette').value;x.rotation=+$('#cRotate').value;x.fit=$('#cFit').value;x.blendMode=$('#cBlend').value;x.mask={type:$('#cMask').value,invert:$('#cMaskInvert').checked,inset:+$('#cMaskInset').value,feather:+$('#cMaskFeather').value};p.hidden=true;renderTracks()};
 }
 function editOverlay(id){const x=state.overlays.find(v=>v.id===id)||{id:uid(),text:'Your title',start:0,end:Math.max(3,totalDuration()),color:'#ffffff',size:54,position:'center',background:false,animation:'fade'};if(!state.overlays.includes(x))state.overlays.push(x);const p=$('#proOverlayEditor');p.hidden=false;p.innerHTML='<div class="pro-edit-head"><b>Text / graphic layer</b><button id="proEditClose">×</button></div><div class="pro-edit-grid"><label>Text<input id="oText" maxlength="160" value="'+esc(x.text)+'"></label><label>Text color<input id="oColor" type="color" value="'+x.color+'"></label><label>Font size<input id="oSize" type="range" min="14" max="120" value="'+x.size+'"></label><label>Start time (sec)<input id="oStart" type="number" min="0" step=".1" value="'+x.start+'"></label><label>End time (sec)<input id="oEnd" type="number" min=".1" step=".1" value="'+x.end+'"></label><label>Position<select id="oPos"><option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option></select></label><label>Entrance animation<select id="oAnim"><option value="fade">Fade in</option><option value="slide">Slide up</option><option value="pop">Pop in</option><option value="none">None</option></select></label><label><input id="oBg" type="checkbox" '+(x.background?'checked':'')+'> Text background</label></div><button class="primary-button" id="proSaveOverlay">Save text layer</button>';
  $('#oPos').value=x.position;$('#oAnim').value=x.animation||'fade';$('#proEditClose').onclick=()=>p.hidden=true;$('#proSaveOverlay').onclick=()=>{x.text=$('#oText').value;x.color=$('#oColor').value;x.size=+$('#oSize').value;x.start=Math.max(0,+$('#oStart').value||0);x.end=Math.max(x.start+.1,+$('#oEnd').value||x.start+3);x.position=$('#oPos').value;x.animation=$('#oAnim').value;x.background=$('#oBg').checked;p.hidden=true;renderTracks()};
 }
 function editAudio(id){const x=state.audio.find(v=>v.id===id);if(!x)return;const p=$('#proOverlayEditor');p.hidden=false;p.innerHTML='<div class="pro-edit-head"><b>Audio track · '+esc(x.name)+'</b><button id="proEditClose">×</button></div><div class="pro-edit-grid"><label>Volume %<input id="aVol" type="range" min="0" max="150" value="'+x.volume+'"></label><label>Start offset (sec)<input id="aStart" type="number" min="0" step=".1" value="'+x.start+'"></label><label>End (sec)<input id="aEnd" type="number" min=".1" step=".1" value="'+x.end+'"></label><label>Fade in (sec)<input id="aFadeIn" type="number" min="0" max="10" step=".1" value="'+(x.fadeIn||0)+'"></label><label>Fade out (sec)<input id="aFadeOut" type="number" min="0" max="10" step=".1" value="'+(x.fadeOut||0)+'"></label></div><button class="primary-button" id="proSaveAudio">Apply audio settings</button>';$('#proEditClose').onclick=()=>p.hidden=true;$('#proSaveAudio').onclick=()=>{x.volume=+$('#aVol').value;x.start=Math.max(0,+$('#aStart').value||0);x.end=Math.max(.1,+$('#aEnd').value||x.end);x.fadeIn=Math.max(0,Math.min(10,+$('#aFadeIn').value||0));x.fadeOut=Math.max(0,Math.min(10,+$('#aFadeOut').value||0));p.hidden=true;renderTracks()}}
 function drawItem(ctx,item,t,w,h,alpha=1){
  const engine=window.ZAVRYNTA_KEYFRAMES,frames=item.keyframes||[],val=(p,d)=>engine?engine.evaluate(frames,p,t,d):d,effects=window.ZAVRYNTA_EFFECTS;
  ctx.save();
  ctx.globalCompositeOperation=['source-over','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','exclusion'].includes(item.blendMode)?item.blendMode:'source-over';
  ctx.globalAlpha=alpha*Math.max(0,Math.min(1,val('opacity',100)/100));
  const effectValue=(key,fallback)=>val(key,item[key]??fallback);ctx.filter=effects?effects.filter(item,effectValue):'brightness('+item.brightness+'%) contrast('+item.contrast+'%) saturate('+item.saturation+'%)';
  const source=item.kind==='image'?item.image:item.video;
  if(source){
   const sw=source.videoWidth||source.naturalWidth,sh=source.videoHeight||source.naturalHeight;
   if(sw&&sh){
    ctx.translate(w/2+(val('positionX',50)-50)*w/100,h/2+(val('positionY',50)-50)*h/100);
    ctx.rotate((item.rotation+val('rotation',0))*Math.PI/180);
    const animatedScale=Math.max(.01,val('scale',100)/100),scale=(item.fit==='cover'?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh))*animatedScale,dw=sw*scale,dh=sh*scale,maskEngine=window.ZAVRYNTA_MASKS;
    if(maskEngine&&item.mask&&item.mask.type&&item.mask.type!=='none')maskEngine.draw(ctx,source,dw,dh,item.mask);else ctx.drawImage(source,-dw/2,-dh/2,dw,dh);
    if(effects)effects.overlay(ctx,item,dw,dh,effectValue);
   }
  }
  ctx.restore();
 }
 function drawNext(ctx,next,alpha,w,h,mode){ctx.save();if(mode==='wipe'){ctx.beginPath();ctx.rect(0,0,w*alpha,h);ctx.clip();drawItem(ctx,next.item,0,w,h)}else if(mode==='zoom'){ctx.translate(w/2,h/2);ctx.scale(.78+.22*alpha,.78+.22*alpha);ctx.translate(-w/2,-h/2);drawItem(ctx,next.item,0,w,h)}else drawItem(ctx,next.item,0,w,h,alpha);ctx.restore()}
 function drawTitles(ctx,t,w,h){state.overlays.forEach(o=>{if(t<o.start||t>o.end||!o.text)return;ctx.save();const enter=Math.max(0,Math.min(1,(t-o.start)/.35));ctx.globalAlpha=o.animation==='fade'?enter:1;ctx.font='700 '+o.size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';let y=o.position==='top'?h*.16:o.position==='bottom'?h*.84:h*.5;if(o.animation==='slide')y+=(1-enter)*80;if(o.animation==='pop'){const sc=.7+.3*enter;ctx.translate(w/2,y);ctx.scale(sc,sc);ctx.translate(-w/2,-y)}const lines=[];let line='';o.text.split(/\s+/).forEach(word=>{const test=line?line+' '+word:word;if(ctx.measureText(test).width>w*.84&&line){lines.push(line);line=word}else line=test});if(line)lines.push(line);if(o.background){ctx.fillStyle='rgba(0,0,0,.58)';ctx.fillRect(w*.07,y-o.size, w*.86,(lines.length+1)*o.size*1.25)}ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle=o.color;lines.forEach((s,i)=>{const yy=y+(i-(lines.length-1)/2)*o.size*1.25;ctx.strokeText(s,w/2,yy);ctx.fillText(s,w/2,yy)});ctx.restore()})}
 function sequence(){let cursor=0;return state.items.map((item,i)=>{const duration=item.kind==='video'?Math.max(.1,item.trimEnd-item.trimStart)/Math.max(.01,item.speed||1):Math.max(.1,item.duration||4);const start=Number.isFinite(+item.start)?Math.max(0,+item.start):cursor,seg={item,start,end:start+duration,index:i,track:Math.max(1,Math.min(4,+(item.track||1)))};cursor=Math.max(cursor,seg.end);return seg}).sort((a,b)=>a.track-b.track||a.start-b.start)}
 async function playSegments({record=false,recorder=null,canvas=null,stream=null}={}){
  const segs=sequence(),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,total=totalDuration();let cancelled=false,active=new Set();
  for(const x of state.audio){try{x.audio.pause();x.audio.currentTime=Math.min(x.start,x.audio.duration||x.start);x.audio.volume=0;await x.audio.play()}catch(e){}}
  const startTime=performance.now();
  const loop=(now)=>{
   if(cancelled)return;
   const elapsed=(now-startTime)/1000,visible=segs.filter(seg=>elapsed>=seg.start&&elapsed<seg.end),nextActive=new Set(visible);
   active.forEach(seg=>{if(!nextActive.has(seg)&&seg.item.kind==='video')seg.item.video.pause()});
   visible.forEach(seg=>{if(active.has(seg))return;if(seg.item.kind==='video'){const v=seg.item.video;v.pause();v.muted=!record;v.volume=seg.item.volume/100;v.playbackRate=seg.item.speed;try{v.currentTime=seg.item.trimStart+(elapsed-seg.start)*seg.item.speed}catch(e){};v.play().catch(()=>{})}});
   active=nextActive;
   state.audio.forEach(a=>{const el=a.audio,local=el.currentTime-(a.start||0),fadeIn=Math.max(0,a.fadeIn||0),fadeOut=Math.max(0,a.fadeOut||0),inGain=fadeIn?Math.min(1,Math.max(0,local/fadeIn)):1,outGain=fadeOut?Math.min(1,Math.max(0,((a.end||el.duration)-el.currentTime)/fadeOut)):1;el.volume=Math.max(0,Math.min(1,(a.volume/100)*inGain*outGain));if(a.end&&el.currentTime>=a.end)el.pause()});
   ctx.fillStyle='#08080d';ctx.fillRect(0,0,w,h);
   visible.forEach(seg=>{const local=elapsed-seg.start;drawItem(ctx,seg.item,local,w,h)});
   drawTitles(ctx,elapsed,w,h);
   if(record){$('#proProgress').style.width=Math.min(100,elapsed/Math.max(.1,total)*100)+'%';$('#proStatus').textContent='Rendering '+elapsed.toFixed(1)+' / '+total.toFixed(1)+' sec'}
   else $('#proStatus').textContent='Preview '+Math.min(elapsed,total).toFixed(1)+' / '+total.toFixed(1)+' sec';
   if(elapsed>=total){cancelled=true;active.forEach(seg=>{if(seg.item.kind==='video')seg.item.video.pause()});state.audio.forEach(x=>x.audio.pause());return}
   requestAnimationFrame(loop)
  };
  requestAnimationFrame(loop);
  if(record){await new Promise(resolve=>{const check=()=>cancelled?resolve():setTimeout(check,80);check()});return}
  return {stop:()=>{cancelled=true;active.forEach(seg=>{if(seg.item.kind==='video')seg.item.video.pause()});state.audio.forEach(x=>x.audio.pause())}}
 }
 let previewState=null;
 async function preview(){if(!state.items.length)return notify('Add at least one clip or image to preview.');if(previewState){previewState.stop();previewState=null;$('#proPreview').textContent='▶ Preview sequence';return}const c=document.createElement('canvas');c.width=1280;c.height=720;c.style.cssText='position:fixed;z-index:9999;inset:10% 5%;width:90%;height:auto;max-height:75vh;object-fit:contain;background:#000;box-shadow:0 10px 60px #000';const close=document.createElement('button');close.textContent='Close preview';close.style.cssText='position:fixed;z-index:10000;top:5%;right:5%;padding:12px';document.body.append(c,close);const stop=()=>{if(previewState)previewState.stop();previewState=null;c.remove();close.remove();$('#proPreview').textContent='▶ Preview sequence'};close.onclick=stop;$('#proPreview').textContent='Ⅱ Stop preview';const p=await playSegments({canvas:c});previewState={stop:()=>{p&&p.stop();stop()}}}
 async function renderExport(){if(!state.items.length)return notify('Add clips or images before rendering.');if(state.rendering)return;const c=document.createElement('canvas'),first=state.items.find(x=>x.width&&x.height),original=first?first.width/first.height:16/9,ratioValue=$('#proRatio').value,ratios={'16:9':16/9,'9:16':9/16,'1:1':1,'4:5':4/5},ratio=ratioValue==='original'?original:ratios[ratioValue],height=+$('#proResolution').value;c.width=Math.round(height*ratio/2)*2;c.height=Math.round(height/2)*2;const stream=c.captureStream(30);for(const seg of sequence()){const v=seg.item.kind==='video'?seg.item.video:null;if(v&&v.captureStream){try{seg.item.capture=v.captureStream();seg.item.capture.getAudioTracks().forEach(t=>stream.addTrack(t))}catch(e){}}}for(const x of state.audio){if(x.audio.captureStream){try{x.capture=x.audio.captureStream();x.capture.getAudioTracks().forEach(t=>stream.addTrack(t))}catch(e){}}}let mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));let rec;try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:6500000}:undefined)}catch(e){return notify('This browser does not support video rendering.')}state.rendering=true;$('#proExport').disabled=true;$('#proProgress').style.width='0%';const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{const type=rec.mimeType||'video/webm',blob=new Blob(chunks,{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='zavrynta-project.'+(type.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);stream.getTracks().forEach(t=>t.stop());state.rendering=false;$('#proExport').disabled=false;$('#proStatus').textContent='Export complete';notify('Project rendered and downloaded.')};rec.onerror=()=>{state.rendering=false;$('#proExport').disabled=false;notify('Render failed. Try fewer or shorter clips.')};rec.start(300);try{await playSegments({record:true,recorder:rec,canvas:c,stream});if(rec.state!=='inactive')rec.stop()}catch(e){if(rec.state!=='inactive')rec.stop();state.rendering=false;$('#proExport').disabled=false;notify('Could not render this project on this browser.')}}
 window.ZAVRYNTA_MEDIA_PRO={mount};
 if(window.ZAVRYNTA_MEDIA)window.ZAVRYNTA_MEDIA.mount=mount;
})();
