'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'media-editor.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'media-editor.css'), 'utf8');

assert.match(source, /rotated=Math\.abs\(o\.rotate%180\)===90/);
assert.match(source, /sourceW=rotated\?photo\.height:photo\.width/);
assert.match(source, /sourceH=rotated\?photo\.width:photo\.height/);
assert.match(source, /sourceScale=Math\.min\(1,4096\/Math\.max\(sourceW,sourceH\)\)/);
assert.match(source, /wh=o\.ratio==='free'\?\[Math\.max\(1,Math\.round\(sourceW\*sourceScale\)\),Math\.max\(1,Math\.round\(sourceH\*sourceScale\)\)\]:ratio\(o\.ratio,1080,1080\)/);
console.log('ZAVRYNTA media editor tests passed (source aspect ratio, rotation-aware canvas sizing and safe dimension cap).');

assert.match(source, /sc=rotated\?Math\.min\(h\/photo\.width,w\/photo\.height\):Math\.min\(w\/photo\.width,h\/photo\.height\)/);
assert.match(source, /target=o\.ratio==='original'\?\[baseW,baseH\]:ratio\(o\.ratio,baseW,baseH\)/);
assert.match(source, /s=rotated\?Math\.min\(h\/v\.videoWidth,w\/v\.videoHeight\):Math\.min\(w\/v\.videoWidth,h\/v\.videoHeight\)/);

assert.match(source, /o\.textPlace==='top'\?/);
assert.match(source, /o\.textPlace==='bottom'\?/);
assert.match(source, /function saveFrame\(\)[\s\S]*?target=o\.ratio==='original'\?\[baseW,baseH\]:ratio\(o\.ratio,baseW,baseH\)/);
assert.match(source, /function saveFrame\(\)[\s\S]*?x\.rotate\(o\.rotate\*Math\.PI\/180\)/);
assert.match(source, /scale=Math\.min\(qualityScale,4096\/Math\.max\(target\[0\],target\[1\]\)\)/);
assert.match(source, /function saveFrame\(\)[\s\S]*?brand\(x,w,h,o\)/);

assert.match(source, /id="videoTextOverlay"/);
assert.match(source, /function videoDraw\(\)[\s\S]*?text\.textContent=o\.text\|\|''/);
assert.match(source, /watermark\.textContent=o\.watermark\?'ZAVRYNTA':''/);
assert.match(styles, /\.media-video-overlay\[data-place="top"\]/);
assert.match(styles, /\.media-video-overlay\[data-place="bottom"\]/);
