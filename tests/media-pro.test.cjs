'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'media-pro.js'), 'utf8');
assert.match(source, /id="proCancelRender"/);
assert.match(source, /cancelToken\?\.cancelled/);
assert.match(source, /cancelToken\}\);/);
assert.match(source, /state\.renderCancel=null/);
assert.match(source, /stream\.getTracks\(\)\.forEach\(t=>t\.stop\(\)\)/);
assert.match(source, /video\/mp4/);
assert.match(source, /video\/webm/);
assert.match(source, /Rendering '\+elapsed\.toFixed\(1\)/);
console.log('ZAVRYNTA media-pro checks passed');

assert.match(source, /data-a-mute/);
assert.match(source, /data-a-solo/);
assert.match(source, /!a\.muted&&\(!state\.audio\.some\(track=>track\.solo\)\|\|a\.solo\)/);
assert.match(source, /muted:!!x\.muted,solo:!!x\.solo/);
console.log('Audio mute/solo persistence and playback checks passed');

assert.match(source, /source\.clips\.length>300\|\|source\.audio\.length>100/);
assert.match(source, /210\*1024\*1024/);
assert.match(source, /backupMediaBytes=0/);
assert.match(source, /checkBackupBlob\(clip\.blob\)/);
assert.match(source, /checkBackupBlob\(audio\.blob\)/);
assert.match(source, /180\*1024\*1024/);
assert.match(source, /media\.base64\.length>280\*1024\*1024/);
assert.match(source, /Backup contains invalid media data/);
assert.match(source, /Backup contains an invalid clip record/);
assert.match(source, /restoreMedia\(media,meta\.kind\)/);
assert.match(source, /restoreMedia\(media,'audio'\)/);
assert.match(source, /mime\.startsWith\(expectedType\+'\/'\)/);
assert.match(source, /unsupported or mismatched media type/);
console.log('Portable backup validation checks passed');

assert.match(source, /id="aLoop"/);
assert.match(source, /loop:!!x\.loop/);
assert.match(source, /x\.audio\.loop=x\.loop/);
assert.match(source, /a\.loop\?elapsed<total/);
assert.match(source, /a\.loop\?total-elapsed:sourceEnd-el\.currentTime/);
assert.match(source, /el\.currentTime=a\.start\|\|0/);
console.log('Audio loop playback, trim, fade, and persistence checks passed');

assert.match(source, /Volume automation/);
assert.match(source, /id="aAddKey"/);
assert.match(source, /data-a-kf-del/);
assert.match(source, /property:'volume'/);
assert.match(source, /keyframeEngine\.evaluate\(a\.keyframes\|\|\[\],'volume',automationTime,a\.volume\)/);
assert.match(source, /JSON\.stringify\(x\.props\.keyframes\|\|\[\]\)/);
assert.match(source, /keyframes:x\.keyframes\|\|\[\]/);
console.log('Audio volume automation editor, playback, persistence, and history checks passed');

assert.match(source, /id="zvMarkerName"/);
assert.match(source, /id="zvAddMarker"/);
assert.match(source, /class="zv-marker-lane"/);
assert.match(source, /data-marker-del/);
assert.match(source, /markers:state\.markers/);
assert.match(source, /state\.markers=Array\.isArray\(record\.markers\)/);
assert.match(source, /source\.markers\|\|\[\]\)\.length>500/);
assert.match(source, /markers:state\.markers\.map/);
console.log('Timeline marker UI, validation, persistence, and history checks passed');

assert.match(source, /b\.onpointerdown=e=>\{if\(e\.button!==undefined&&e\.button!==0\)return;const ruler=b\.closest\('\.zv-marker-ruler'\)/);
assert.match(source, /b\.onpointermove=e=>\{if\(!drag\)return;const dx=e\.clientX-drag\.x/);
assert.match(source, /b\.dataset\.pendingTime/);
assert.match(source, /Marker added at/);
assert.match(source, /scheduleAutosave\(\);notify\('Marker added at '\+playhead\.toFixed\(2\)\+'s\.'\)/);
console.log('Draggable timeline marker and snapping checks passed');

assert.match(source, /window\.addEventListener\('keydown'/);
assert.match(source, /if\(tag==='input'\|\|tag==='textarea'\|\|tag==='select'\|\|target\?\.isContentEditable\)return/);
assert.match(source, /e\.code==='Space'/);
assert.match(source, /e\.key==='ArrowLeft'\|\|e\.key==='ArrowRight'/);
assert.match(source, /e\.key\.toLowerCase\(\)==='m'/);
assert.match(source, /stepHistory\(e\.shiftKey\?1:-1\)/);
console.log('Timeline keyboard shortcuts and editable-field guard checks passed');

assert.match(source, /class="zv-time-ruler"/);
assert.match(source, /data-time-seek/);
assert.match(source, /querySelectorAll\('\[data-time-seek\]'\)/);
assert.match(source, /previewState\?\.seek\?\.\(t\)/);
console.log('Timeline time ruler tick generation and click-to-seek checks passed');

assert.match(source, /ondblclick=e=>\{e\.preventDefault\(\);e\.stopPropagation\(\)/);
assert.match(source, /Rename timeline marker/);
assert.match(source, /marker\.label=String\(label\)\.trim\(\)\.slice\(0,50\)/);
console.log('Timeline marker rename and label validation checks passed');

assert.match(source, /id='proDuplicateClip'/);
assert.match(source, /state\.items\.length>=300/);
assert.match(source, /keyframes:\(x\.keyframes\|\|\[\]\)\.map\(k=>\(\{\.\.\.k\}\)\)/);
assert.match(source, /start:\(x\.start\|\|0\)\+\(x\.kind==='video'/);
assert.match(source, /state\.items\.push\(clone\)/);
console.log('Clip duplication, unique ID, nested settings clone, and project limit checks passed');

assert.match(source, /id="cAudioFadeIn"/);
assert.match(source, /id="cAudioFadeOut"/);
assert.match(source, /audioFadeIn:x\.audioFadeIn\|\|0,audioFadeOut:x\.audioFadeOut\|\|0/);
assert.match(source, /x\.audioFadeIn=Math\.max\(0,Math\.min\(10/);
assert.match(source, /x\.audioFadeOut=Math\.max\(0,Math\.min\(10/);
assert.match(source, /fadeGain=\(fadeIn\?Math\.min\(1,clipTime\/fadeIn\):1\)\*\(fadeOut\?Math\.min\(1,\(clipDuration-clipTime\)\/fadeOut\):1\)/);
console.log('Video clip audio fade controls, playback envelope, bounds, and project persistence checks passed');

assert.match(source, /id="cAudioMuted"/);
assert.match(source, /x\.audioMuted=\$\('#cAudioMuted'\)\.checked/);
assert.match(source, /audioMuted:!!x\.audioMuted/);
assert.match(source, /!!x\.props\.audioMuted/);
assert.match(source, /v\.muted=!!seg\.item\.audioMuted/);
console.log('Video audio mute UI, preview/export playback, split and persistence checks passed');


assert.match(source, /id="cAudioKeyTime"/);
assert.match(source, /id="cAudioKeyValue"/);
assert.match(source, /id="cAudioKeyEase"/);
assert.match(source, /id="cAddAudioKey"/);
assert.match(source, /audioKeyframes:x\.audioKeyframes\|\|\[\]/);
assert.match(source, /JSON\.stringify\(x\.props\.audioKeyframes\|\|\[\]\)/);
assert.match(source, /audioEngine\.evaluate\(seg\.item\.audioKeyframes\|\|\[\],'volume',clipTime,seg\.item\.volume\)/);
assert.match(source, /allAudioKeys\.filter\(k=>k\.time<=splitOffset\)/);
assert.match(source, /time:k\.time-splitOffset/);
console.log('Video clip audio volume automation, persistence, split offsets, and playback checks passed');

assert.match(source, /clips\.querySelectorAll\('\[data-ripple-del\]'\)/);
assert.match(source, /shiftFollowing\(end,-removedDuration\)/);
assert.match(source, /state\.items=state\.items\.filter\(x=>x\.id!==item\.id\)/);
assert.match(source, /Clip removed and following timeline content shifted/);
console.log('Ripple Delete action and following visual/title/audio shift checks passed');

assert.match(source, /state\.markers\.forEach\(marker=>\{if\(marker\.time>=after-\.001\)marker\.time=Math\.max\(0,marker\.time\+delta\)\}\)/);
console.log('Ripple edits also preserve marker alignment');

assert.match(source, /id="cChromaEnabled"/);
assert.match(source, /id="cChromaColor"/);
assert.match(source, /id="cChromaTolerance"/);
assert.match(source, /id="cChromaSoftness"/);
assert.match(source, /chromaKey:x\.chromaKey\|\|\{enabled:false,color:'#00ff00',tolerance:55,softness:25,shrink:0,spill:35\}/);
assert.match(source, /x\.chromaKey=\{enabled:\$\('#cChromaEnabled'\)\.checked/);
assert.match(source, /hasColorPipeline=item\.lut\|\|item\.hsl\|\|item\.curves\|\|item\.wheels\|\|item\.chromaKey\?\.enabled/);
assert.match(source, /chromaKey:x\.props\.chromaKey/);
console.log('Chroma key editor, render path, history and persistence checks passed');

assert.match(source, /id="cChromaShrink"/);
assert.match(source, /id="cChromaSpill"/);
assert.match(source, /shrink:Math\.max\(0,Math\.min\(80/);
assert.match(source, /spill:Math\.max\(0,Math\.min\(100/);
console.log('Chroma edge cleanup controls and persistence checks passed');

assert.match(source, /id="zvSrtInput"/);
assert.match(source, /id="zvImportSrt"/);
assert.match(source, /id="zvExportSrt"/);
assert.match(source, /No valid SRT subtitle cues were found/);
assert.match(source, /state\.overlays\.length\+parsed\.length>1000/);
assert.match(source, /zavrynta-subtitles\.srt/);
assert.match(source, /Imported '\+parsed\.length\+' subtitle cues from SRT/);
assert.match(source, /function totalDuration\(\)[\s\S]*?state\.overlays\.map\(o=>Number\.isFinite\(\+o\.end\)/);
assert.match(source, /function totalDuration\(\)[\s\S]*?state\.overlays\.map\(o=>Number\.isFinite\(\+o\.end\)/);
console.log('SRT subtitle import/export UI and safety checks passed');

assert.match(source, /zv-subtitle-lane/);
assert.match(source, /data-map-subtitle/);
assert.match(source, /editOverlay\(b\.dataset\.mapSubtitle\)/);
assert.match(source, /cue\.start=Math\.max\(0,cue\.start\+delta\)/);

assert.match(source, /id="zvSplitAtPlayhead"/);
assert.match(source, /Move the playhead inside the selected clip/);
assert.match(source, /item\.trimStart\+\(playhead-segment\.start\)\*Math\.max\(\.01,item\.speed\|\|1\)/);
assert.match(source, /\$\('#proSplitClip'\)\?\.click\(\)/);

assert.match(source, /Playback speed \(0\.1×–4×\)/);
assert.match(source, /id="cSpeed" type="number" min="\.1" max="4" step="\.05"/);
assert.match(source, /x\.speed=Math\.max\(\.1,Math\.min\(4,\+\$\('#cSpeed'\)\.value\|\|1\)\)/);

assert.match(source, /hiddenTracks:\[\]/);
assert.match(source, /data-track-toggle=/);
assert.match(source, /state\.hiddenTracks\.includes\(track\)/);
assert.match(source, /!state\.hiddenTracks\.includes\(seg\.track\)/);
assert.match(source, /hiddenTracks:state\.hiddenTracks/);
assert.match(source, /record\.hiddenTracks/);
assert.match(source, /snap\.hiddenTracks/);

assert.match(source, /mutedTracks:\[\]/);
assert.match(source, /data-track-mute=/);
assert.match(source, /state\.mutedTracks\.includes\(track\)/);
assert.match(source, /state\.mutedTracks\.includes\(seg\.track\)/);
assert.match(source, /mutedTracks:state\.mutedTracks/);
assert.match(source, /record\.mutedTracks/);
assert.match(source, /snap\.mutedTracks/);

assert.match(source, /soloTracks:\[\]/);
assert.match(source, /data-track-solo=/);
assert.match(source, /state\.soloTracks\.includes\(track\)/);
assert.match(source, /state\.soloTracks\.length>0&&!state\.soloTracks\.includes\(seg\.track\)/);
assert.match(source, /soloTracks:state\.soloTracks/);
assert.match(source, /record\.soloTracks/);
assert.match(source, /snap\.soloTracks/);

assert.match(source, /lockedTracks:\[\]/);
assert.match(source, /data-track-lock=/);
assert.match(source, /state\.lockedTracks\.includes\(track\)/);
assert.match(source, /record\.lockedTracks/);
assert.match(source, /lockedTracks:state\.lockedTracks/);
assert.match(source, /This video track is locked/);
assert.match(source, /snap\.lockedTracks/);

assert.match(source, /destination video track is locked/);

assert.match(source, /id="zvLiveCaption"/);
assert.match(source, /window\.SpeechRecognition\|\|window\.webkitSpeechRecognition/);
assert.match(source, /speechRecognizer\.continuous=true/);
assert.match(source, /speechCaptionTimelineStart/);
assert.match(source, /state\.overlays\.push\(\{id:uid\(\),text:text\.slice/);
assert.match(source, /id="zvDetectScenes"/);
assert.match(source, /difference\(previous,current\)>.34/);
assert.match(source, /Scene '\+String\(i\+1\)/);
assert.match(source, /video\.currentTime=time/);

assert.match(source, /id="cMaskKeyTime"/);
assert.match(source, /id="cMaskKeyProp"/);
assert.match(source, /id="cMaskKeyValue"/);
assert.match(source, /id="cAddMaskKey"/);
assert.match(source, /window\.ZAVRYNTA_KEYFRAMES\.upsert\(x\.keyframes/);
assert.match(source, /val\('maskInset',item\.mask\.inset\|\|0\)/);
assert.match(source, /val\('maskFeather',item\.mask\.feather\|\|0\)/);
assert.match(source, /JSON\.stringify\(x\.props\.keyframes\|\|\[\]\)/);

assert.match(source, /id="cTrackObject"/);
assert.match(source, /id="cTrackX"/);
assert.match(source, /id="cTrackY"/);
assert.match(source, /id="cTrackSize"/);
assert.match(source, /id="cTrackInterval"/);
assert.match(source, /bestScore>58/);
assert.match(source, /property:'positionX',time,value:px/);
assert.match(source, /property:'positionY',time,value:py/);
assert.match(source, /points<300/);

assert.match(source, /for\(let y=-radius;y<=radius;y\+=2\)for\(let xx=-radius;xx<=radius;xx\+=2\)patch\.push/);

assert.match(source, /id="oKeyTime"/);
assert.match(source, /id="oKeyProp"/);
assert.match(source, /id="oKeyValue"/);
assert.match(source, /id="oAddKey"/);
assert.match(source, /property,time,value,easing:\$\('#oKeyEase'\)\.value/);
assert.match(source, /value\('titleOpacity',100\)/);
assert.match(source, /value\('titleScale',100\)/);
assert.match(source, /value\('titleRotation',0\)/);
assert.match(source, /JSON\.stringify\(x\.props\.keyframes\|\|\[\]\)\]\),markers/);

assert.match(source, /copyProps=ref=>\{const props=\{\.\.\.ref\};\['keyframes','audioKeyframes','mask','hsl','curves','wheels','chromaKey'\]/);
assert.match(source, /props\[key\]=clonePlain\(ref\[key\]\)/);
assert.match(source, /overlays=state\.overlays\.map\(ref=>\(\{ref,props:copyProps\(ref\)\}\)\)/);

assert.match(source, /height=Math\.max\(24,Math\.min\(320,Math\.round\(160\*video\.videoHeight\/video\.videoWidth\)\)\)/);
assert.match(source, /if\(startX<radius\|\|startX>=width-radius\|\|startY<radius\|\|startY>=height-radius\)return notify/);
assert.match(source, /button\.disabled=true;button\.textContent='Tracking…';video\.pause\(\);\n   try\{/);

assert.match(source, /\['brightness','Brightness \(%\)',100\]/);
assert.match(source, /\['contrast','Contrast \(%\)',100\]/);
assert.match(source, /\['saturation','Saturation \(%\)',100\]/);
assert.match(source, /\['exposure','Exposure \(EV\)',0\]/);
assert.match(source, /\['vibrance','Vibrance \(%\)',0\]/);
assert.match(source, /\['temperature','Temperature',0\]/);
assert.match(source, /\['tint','Tint',0\]/);

assert.match(source, /tolerance:Math\.max\(0,Math\.min\(255,val\('chromaTolerance'/);
assert.match(source, /softness:Math\.max\(0,Math\.min\(100,val\('chromaSoftness'/);
assert.match(source, /shrink:Math\.max\(0,Math\.min\(80,val\('chromaShrink'/);
assert.match(source, /spill:Math\.max\(0,Math\.min\(100,val\('chromaSpill'/);
assert.match(source, /\['chromaTolerance','Chroma tolerance',55\]/);
assert.match(source, /\['chromaSoftness','Chroma softness',25\]/);
assert.match(source, /\['chromaShrink','Chroma edge shrink',0\]/);
assert.match(source, /\['chromaSpill','Chroma spill suppression',35\]/);

assert.match(source, /hue:val\('shadowHue'/);
assert.match(source, /amount:val\('shadowAmount'/);
assert.match(source, /hue:val\('midtoneHue'/);
assert.match(source, /amount:val\('midtoneAmount'/);
assert.match(source, /hue:val\('highlightHue'/);
assert.match(source, /amount:val\('highlightAmount'/);
assert.match(source, /\['shadowHue','Shadow wheel hue',0\]/);
assert.match(source, /\['highlightAmount','Highlight wheel amount',0\]/);

assert.match(source, /id="proManageProjects"/);
assert.match(source, /async function manageSavedProjects\(\)/);
assert.match(source, /data-project-open=/);
assert.match(source, /data-project-duplicate=/);
assert.match(source, /data-project-delete=/);
assert.match(source, /async function deleteSavedProject\(id\)/);
assert.match(source, /await putProject\(copy\)/);
assert.match(source, /await deleteSavedProject\(record\.id\)/);

assert.match(source, /captureButton\.id='proCaptureFrame'/);
assert.match(source, /Capture processed frame as image/);
assert.match(source, /drawItem\(ctx,x,localTime,canvas\.width,canvas\.height,1\)/);
assert.match(source, /drawTitles\(ctx,playhead,canvas\.width,canvas\.height\)/);
assert.match(source, /canvas\.toBlob\(resolve,'image\/jpeg',\.94\)/);
assert.match(source, /importClip\(file,\{start:segment\.end,track:segment\.track,duration:3,fit:'contain'\}\)/);

assert.match(source, /hiddenTracks:\[\.\.\.\(source\.hiddenTracks\|\|\[\]\)\]/);
assert.match(source, /mutedTracks:\[\.\.\.\(source\.mutedTracks\|\|\[\]\)\]/);
assert.match(source, /soloTracks:\[\.\.\.\(source\.soloTracks\|\|\[\]\)\]/);
assert.match(source, /lockedTracks:\[\.\.\.\(source\.lockedTracks\|\|\[\]\)\]/);
assert.match(source, /transition:source\.transition\|\|'fade'/);
assert.match(source, /audioKeyframes:\(x\.audioKeyframes\|\|\[\]\)\.map/);
assert.match(source, /lut:x\.lut\?JSON\.parse\(JSON\.stringify\(x\.lut\)\):x\.lut/);

assert.match(source, /<option value="polygon">Freeform polygon<\/option>/);
assert.match(source, /id="cMaskPoints"/);
assert.match(source, /maskPointRows=maskPointsRaw\.split\(';'/);
assert.match(source, /maskPoints\.length<3\|\|maskPoints\.length>32/);
assert.match(source, /points:\(x\.mask\.points\|\|\[\]\)\.map/);

assert.match(source, /data-track-opacity=/);
assert.match(source, /state\.trackOpacity\[track\]=Math\.max\(0,Math\.min\(100/);
assert.match(source, /trackAlpha=Math\.max\(0,Math\.min\(1,\(state\.trackOpacity\?\.\[seg\.track\]\?\?100\)\/100\)\)/);
assert.match(source, /trackOpacity:state\.trackOpacity/);
assert.match(source, /state\.trackOpacity=safeTrackValues\(record\.trackOpacity\)/);
assert.match(source, /trackOpacity:\{\.\.\.state\.trackOpacity\}/);
assert.match(source, /trackOpacity:\{\.\.\.\(source\.trackOpacity\|\|\{1:100,2:100,3:100,4:100\}\)\}/);

assert.match(source, /id="proBackgroundColor"/);
assert.match(source, /state\.backgroundColor=\$\('#proBackgroundColor'\)\.value/);
assert.match(source, /ctx\.fillStyle=\/\^#\[0-9a-f\]\{6\}\$\/i\.test\(state\.backgroundColor/);
assert.match(source, /backgroundColor:state\.backgroundColor/);
assert.match(source, /state\.backgroundColor=\/\^#\[0-9a-f\]\{6\}\$\/i\.test\(record\.backgroundColor/);
assert.match(source, /state\.backgroundColor=snap\.backgroundColor/);
assert.match(source, /backgroundColor:source\.backgroundColor\|\|'#08080d'/);

assert.match(source, /state\.audio\.forEach\(a=>a\.audio\.pause\(\)\);state\.urls\.forEach\(url=>URL\.revokeObjectURL\(url\)\)/);
assert.match(source, /state\.markers=\[\];state\.hiddenTracks=\[\];state\.mutedTracks=\[\];state\.soloTracks=\[\];state\.lockedTracks=\[\]/);
assert.match(source, /state\.trackOpacity=\{1:100,2:100,3:100,4:100\};state\.trackVolume=\{1:100,2:100,3:100,4:100\};state\.backgroundColor='#08080d'/);
assert.match(source, /timelineHistory=\[\];historyIndex=-1/);
assert.match(source, /\$\('#proBackgroundColor'\)\.value=state\.backgroundColor;\$\('#proRatio'\)\.value='16:9';/);

assert.match(source, /if\(state\.rendering\)return notify\('Wait for the current render to finish or cancel it first\.'\)/);
assert.match(source, /if\(previewState\)\{previewState\.stop\(\);previewState=null\}/);

assert.match(source, /data-track-volume=/);
assert.match(source, /state\.trackVolume\[track\]=Math\.max\(0,Math\.min\(100/);
assert.match(source, /automatedClipVolume\/100\)\*fadeGain\*\(state\.trackVolume\?\.\[seg\.track\]\?\?100\)\/100/);
assert.match(source, /v\.volume=\(seg\.item\.volume\/100\)\*\(state\.trackVolume\?\.\[seg\.track\]\?\?100\)\/100/);
assert.match(source, /trackVolume:state\.trackVolume/);
assert.match(source, /state\.trackVolume=safeTrackValues\(record\.trackVolume\)/);
assert.match(source, /trackVolume:\{\.\.\.state\.trackVolume\}/);
assert.match(source, /state\.trackVolume=\{\.\.\.\(snap\.trackVolume/);
assert.match(source, /trackVolume:\{\.\.\.\(source\.trackVolume/);

assert.match(source, /if\(dragged&&state\.lockedTracks\.includes\(\+\(dragged\.track\|\|1\)\)\)\{e\.preventDefault\(\);return\}/);
assert.match(source, /Unlock both tracks before reordering clips/);
assert.match(source, /state\.lockedTracks\.includes\(\+\(state\.items\[from\]\.track\|\|1\)\)\|\|state\.lockedTracks\.includes\(\+\(state\.items\[to\]\.track\|\|1\)\)/);

assert.match(source, /record\.id===state\.projectId\)return notify\('Start or open another project before deleting the active project\.'\)/);

assert.match(source, /exportSettings:\{ratio:\$\('#proRatio'\)\?\.value\|\|'16:9'/);
assert.match(source, /const exportSettings=record\.exportSettings\|\|\{\}/);
assert.match(source, /\$\('#proResolution'\)\.value=\['480','720','1080'\]/);
assert.match(source, /\$\('#proFps'\)\.value=\['24','30','60'\]/);
assert.match(source, /\$\('#proFormat'\)\.value=\['auto','webm','mp4'\]/);
assert.match(source, /\$\('#proBitrate'\)\.value='6500000'/);

assert.match(source, /const exportSettings=record\.exportSettings\|\|\{\}/);
assert.match(source, /state\.selected=snap\.selected;restoringHistory=false/);

assert.match(source, /\['#proRatio','#proResolution','#proFps','#proBitrate','#proFormat'\]\.forEach\(selector=>\$\(selector\)\.onchange=\(\)=>scheduleAutosave\(\)\)/);

assert.match(source, /class="zv-project-search"/);
assert.match(source, /aria-label="Search saved projects"/);
assert.match(source, /projectSearch\.oninput=\(\)=>\{const query=projectSearch\.value\.trim\(\)\.toLowerCase\(\)/);
assert.match(source, /card\.hidden=!card\.textContent\.toLowerCase\(\)\.includes\(query\)/);

assert.match(source, /audioKeyframes:\(x\.audioKeyframes\|\|\[\]\)\.map\(k=>\(\{\.\.\.k\}\)\)/);
assert.match(source, /mask:x\.mask\?\{\.\.\.x\.mask,points:\(x\.mask\.points\|\|\[\]\)\.map\(point=>\(\{\.\.\.point\}\)\)\}:x\.mask/);
assert.match(source, /chromaKey:x\.chromaKey\?\{\.\.\.x\.chromaKey\}:x\.chromaKey/);

assert.match(source, /id="cMaskRoundness"/);
assert.match(source, /value="\x27\+\(x\.mask\?\.roundness\?\?16\)\+\x27"/);
assert.match(source, /value="maskRoundness">Corner radius %/);
assert.match(source, /prop==='maskRoundness'\?50:80/);
assert.match(source, /val\('maskRoundness',item\.mask\.roundness\?\?16\)/);
assert.match(source, /roundness:\+\$\('#cMaskRoundness'\)\.value/);

assert.equal((source.match(/edges\.push\(Math\.max\(0,\+\(\$\('#zvPlayhead'\)\?\.value\|\|0\)\)\)/g)||[]).length,3);

assert.match(source, /querySelectorAll\('\[data-track-opacity\]'\)\.forEach\(input=>input\.onchange=\(\)=>commitHistory\(\)\)/);
assert.match(source, /querySelectorAll\('\[data-track-volume\]'\)\.forEach\(input=>input\.onchange=\(\)=>commitHistory\(\)\)/);

assert.match(source, /row\.length===2\|\|row\.length===6/);
assert.match(source, /inX:Math\.max\(0,Math\.min\(100,row\[2\]\)\)/);
assert.match(source, /outY:Math\.max\(0,Math\.min\(100,row\[5\]\)\)/);
assert.match(source, /x,y,inX,inY,outX,outY/);

assert.match(source, /Wait for the current render to finish or cancel it before opening a project/);
assert.match(source, /if\(previewState\)\{previewState\.stop\(\);previewState=null\}\n   const records=await getProjects\(\)/);

assert.match(source, /Preview is unavailable while a render is running/);
assert.match(source, /if\(previewState\)\{previewState\.stop\(\);previewState=null\}const c=document\.createElement\('canvas'\)/);

assert.match(source, /let p=null,stopped=false;const stop=\(\)=>\{if\(stopped\)return;stopped=true;if\(p\)p\.stop\(\);previewState=null;c\.remove\(\);close\.remove\(\)/);
assert.match(source, /previewState=\{stop\}/);
assert.doesNotMatch(source, /previewState=\{stop:\(\)=>\{p&&p\.stop\(\);stop\(\)\}\}/);

assert.match(source, /onComplete=null/);
assert.match(source, /if\(typeof onComplete==='function'\)onComplete\(\)/);
assert.match(source, /startAt:\+\(\$\('#zvPlayhead'\)\?\.value\|\|0\),onComplete:stop/);

assert.match(source, /if\(!cancelToken\.cancelled&&blob\.size\)\{const url=URL\.createObjectURL\(blob\)/);

assert.match(source, /rec\.onerror=\(\)=>\{recorderFailed=true;cancelToken\.cancelled=true;try\{if\(rec\.state!=='inactive'\)rec\.stop\(\)\}catch\(e\)\{\}stream\.getTracks\(\)\.forEach\(t=>t\.stop\(\)\)/);
assert.match(source, /catch\(e\)\{recorderFailed=true;cancelToken\.cancelled=true;if\(rec\.state!=='inactive'\)rec\.stop\(\)/);

assert.match(source, /pt=>\[pt\.x,pt\.y,\.\.\.\(Number\.isFinite\(pt\.inX\)&&Number\.isFinite\(pt\.inY\)&&Number\.isFinite\(pt\.outX\)&&Number\.isFinite\(pt\.outY\)\?\[pt\.inX,pt\.inY,pt\.outX,pt\.outY\]:\[\]\)\]/);
assert.match(source, /A polygon mask needs 3–32 valid x,y or x,y,inX,inY,outX,outY points/);

assert.match(source, /const channels=Array\.from\(\{length:decoded\.numberOfChannels\}/);
assert.match(source, /for\(const data of channels\)for\(let j=i\*step/);
assert.match(source, /finally\(\(\)=>ac\.close\(\)\)/);

assert.match(source, /const setEditorLocked=locked=>section\.querySelectorAll\('button,input,select,textarea'\)\.forEach\(el=>\{if\(el\.id!=='proCancelRender'\)el\.disabled=locked\}\)/);
assert.match(source, /state\.rendering=true;setEditorLocked\(true\)/);
assert.match(source, /setEditorLocked\(false\);\$\('#proExport'\)\.disabled=false/);
assert.match(source, /let recorderFailed=false/);
assert.match(source, /recorderFailed\?'Render failed'/);
assert.match(source, /try\{rec\.start\(300\);await playSegments/);
assert.match(source, /catch\(e\)\{recorderFailed=true;cancelToken\.cancelled=true/);

assert.match(source, /size=Math\.max\(7,Math\.min\(19,Math\.round\(\(\(\+\$\('#cTrackSize'\)\.value\|\|11\)-1\)\/2\)\*2\+1\)\)/);

assert.match(source, /typeof MediaRecorder==='undefined'/);
assert.match(source, /typeof c\.captureStream!=='function'/);
assert.match(source, /try\{stream=c\.captureStream\(fps\)\}catch\(e\)/);
assert.match(source, /typeof MediaRecorder\.isTypeSupported!=='function'\?/);

assert.match(source, /function totalDuration\(\)[\s\S]*?state\.overlays\.map\(o=>Number\.isFinite\(\+o\.end\)/);

assert.match(source, /targetX=Number\.isFinite\(Number\(\$\('#cTrackX'\)\.value\)\)/);
assert.match(source, /targetY=Number\.isFinite\(Number\(\$\('#cTrackY'\)\.value\)\)/);
assert.match(source, /projectAspect=ratio\.length===2[\s\S]*?renderScale=x\.fit==='cover'\?/);

assert.doesNotMatch(source, /data-(?:id|edit|del|ripple-del|map-edit|map-audio|wave|overlay|odel|a-mute|a-solo|audio|adel)="'\+[xa]\.id/);

assert.match(source, /safeOverlays=\(source\.overlays\|\|\[\]\)\.map\(o=>\{/);
assert.match(source, /safeTitleKeys=keys=>Array\.isArray\(keys\)/);
assert.match(source, /data-mask-key-del="'\+esc\(k\.id\)\+'"/);
assert.match(source, /data-title-key-del="'\+esc\(k\.id\)\+'"/);

assert.match(source, /o=o&&typeof o==='object'&&!Array\.isArray\(o\)\?o:\{\}/);

assert.match(source, /if\(!restored&&state\.items\.length>=300\)/);
assert.match(source, /if\(!restored&&state\.audio\.length>=100\)/);
assert.match(source, /\[\.\.\.e\.target\.files\]\.forEach\(file=>importClip\(file\)\)/);
assert.match(source, /\[\.\.\.e\.target\.files\]\.forEach\(file=>importAudio\(file\)\)/);

assert.match(source, /const restoreMedia=\(media,expectedType\)=>/);
assert.match(source, /unsupported or mismatched media type/);
assert.match(source, /restoreMedia\(media,meta\.kind\)/);
assert.match(source, /restoreMedia\(media,'audio'\)/);

assert.match(source, /safeTrackValues=value=>Object\.fromEntries/);
assert.match(source, /state\.trackOpacity=safeTrackValues\(record\.trackOpacity\)/);
assert.match(source, /state\.trackVolume=safeTrackValues\(record\.trackVolume\)/);
assert.match(source, /\['fade','wipe','zoom','cut'\]\.includes\(record\.transition\)/);
assert.match(source, /Math\.max\(\.1,Math\.min\(3,restoredTransitionDuration\)\)/);
assert.match(source, /a-zA-Z0-9_-\]\{1,80\}\$\/\.test\(m\.id\)/);
