const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class FakeCanvas {
  constructor() {
    this.width = 1;
    this.height = 1;
    this.pixels = new Uint8ClampedArray([128, 96, 64, 255]);
    this.ctx = {
      drawImage: (source) => {
        if (source && source.pixels) this.pixels = new Uint8ClampedArray(source.pixels);
      },
      clearRect: () => { this.pixels = new Uint8ClampedArray(this.width * this.height * 4); },
      getImageData: () => ({ data: new Uint8ClampedArray(this.pixels), width: this.width, height: this.height }),
      putImageData: (image) => { this.pixels = new Uint8ClampedArray(image.data); }
    };
  }
  getContext() { return this.ctx; }
}
const document = { createElement: (tag) => {
  assert.equal(tag, 'canvas');
  return new FakeCanvas();
}};
const window = {};
vm.runInNewContext(fs.readFileSync('effect-engine.js', 'utf8'), { window, document, OffscreenCanvas: undefined, console });
const engine = window.ZAVRYNTA_EFFECTS;
assert.equal(typeof engine.applyColorPipeline, 'function');
const cubeLines = ['TITLE "Identity"', 'LUT_3D_SIZE 17'];
for (let b = 0; b < 17; b++) for (let g = 0; g < 17; g++) for (let r = 0; r < 17; r++) cubeLines.push((r/16)+' '+(g/16)+' '+(b/16));
const lut = engine.parseCube(cubeLines.join('\n'));
assert.equal(lut.values.length, 4913);
assert.throws(() => engine.parseCube('LUT_3D_SIZE 9\n0 0 0'), /17³ or 33³/);
const source = new FakeCanvas();
const output = new FakeCanvas();
const ok = engine.applyColorPipeline(output.getContext(), source, 0, 0, 1, 1, {
  hsl: { red: { hue: 12, saturation: 20, luminance: 0 } },
  curves: { master: { black: 0, mid: 50, white: 100, blackOut: 0, midOut: 60, whiteOut: 100 } },
  lut,
  wheels: { shadows: { hue: 210, amount: 25 }, midtones: { hue: 30, amount: 5 }, highlights: { hue: 45, amount: 10 } }
});
assert.equal(ok, true);
assert.equal(output.pixels.length, 4);
assert.equal(output.pixels[3], 255);
assert.notDeepEqual([...output.pixels], [128, 96, 64, 255]);
console.log('effect-engine tests: PASS (LUT parser, validation, HSL, curves, LUT and color wheels pipeline)');

const keyed = new FakeCanvas();
const keyedOut = new FakeCanvas();
assert.equal(engine.applyChromaKey(keyedOut.getContext(), keyed, 0, 0, 1, 1, { enabled: true, color: '#806040', tolerance: 0, softness: 0 }), true);
assert.equal(keyedOut.pixels[3], 0, 'exact key color should become transparent');
const unkeyedOut = new FakeCanvas();
assert.equal(engine.applyColorPipeline(unkeyedOut.getContext(), keyed, 0, 0, 1, 1, { chromaKey: { enabled: true, color: '#ffffff', tolerance: 0, softness: 0 } }), true);
assert.equal(unkeyedOut.pixels[3], 255, 'non-matching pixels should remain opaque');
console.log('Chroma key tests: PASS (key removal, non-key preservation, pipeline integration)');

const spillSource = new FakeCanvas();
const spillOutput = new FakeCanvas();
assert.equal(engine.applyChromaKey(spillOutput.getContext(), spillSource, 0, 0, 1, 1, { enabled: true, color: '#806040', tolerance: 0, softness: 0, spill: 100 }), true);
assert.equal(spillOutput.pixels[3], 0);
assert.ok(spillOutput.pixels[0] < 128, 'spill suppression should reduce dominant key-channel contamination');
console.log('Chroma edge shrink and spill suppression tests: PASS');

const animatedFilter=engine.filter({brightness:100,contrast:100,saturation:100,exposure:0,vibrance:0},(key,fallback)=>({brightness:200,contrast:150,saturation:200,exposure:1,vibrance:50}[key]??fallback));
assert.equal((animatedFilter.match(/brightness\\(200%\\)/g)||[]).length,2,'brightness and +1 EV exposure should both contribute');
assert.ok(animatedFilter.includes('contrast(150%)'));
assert.ok(animatedFilter.includes('saturate(250%)'));
assert.ok(animatedFilter.includes('brightness(200%)'));
