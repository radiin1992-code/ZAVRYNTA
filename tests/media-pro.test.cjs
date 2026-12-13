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
