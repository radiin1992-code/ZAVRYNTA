const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const calls=[];
class MockCanvas{
 constructor(width,height){this.width=width;this.height=height;this.context=new MockContext()}
 getContext(){return this.context}
}
class MockContext{
 constructor(){this.filter='none';this.globalCompositeOperation='source-over';this.fillStyle='#000'}
 drawImage(...args){calls.push(['drawImage',...args])}
 beginPath(){calls.push(['beginPath'])}
 moveTo(...args){calls.push(['moveTo',...args])}
 lineTo(...args){calls.push(['lineTo',...args])}
 bezierCurveTo(...args){calls.push(['bezierCurveTo',...args])}
 closePath(){calls.push(['closePath'])}
 rect(...args){calls.push(['rect',...args])}
 ellipse(...args){calls.push(['ellipse',...args])}
 roundRect(...args){calls.push(['roundRect',...args])}
 fill(){calls.push(['fill'])}
 fillRect(...args){calls.push(['fillRect',...args])}
 save(){}
 restore(){}
}
const sandbox={window:{},OffscreenCanvas:MockCanvas,document:{createElement:()=>new MockCanvas(1,1)}};
vm.runInNewContext(fs.readFileSync('mask-engine.js','utf8'),sandbox);
const source={width:100,height:100};
const destination=new MockContext();
sandbox.window.ZAVRYNTA_MASKS.draw(destination,source,100,100,{type:'polygon',points:[{x:50,y:0},{x:100,y:100},{x:0,y:100}],inset:0,feather:0});
assert.deepEqual(calls.filter(x=>x[0]==='moveTo').map(x=>x.slice(1)),[[50,0]]);
assert.deepEqual(calls.filter(x=>x[0]==='lineTo').map(x=>x.slice(1)),[[100,100],[0,100],[50,0]]);
assert.equal(calls.filter(x=>x[0]==='closePath').length,1);
assert.ok(calls.some(x=>x[0]==='drawImage'));
assert.ok(sandbox.window.ZAVRYNTA_MASKS.types.includes('polygon'));
calls.length=0;
sandbox.window.ZAVRYNTA_MASKS.draw(new MockContext(),source,100,100,{type:'polygon',points:[{x:0,y:50,outX:25,outY:0},{x:100,y:50,inX:75,inY:0},{x:100,y:100}],inset:0,feather:0});
assert.equal(calls.filter(x=>x[0]==='bezierCurveTo').length,1);
assert.deepEqual(calls.find(x=>x[0]==='bezierCurveTo').slice(1),[25,0,75,0,100,50]);

calls.length=0;
sandbox.window.ZAVRYNTA_MASKS.draw(new MockContext(),source,100,100,{type:'rounded',roundness:50,inset:0,feather:0});
assert.deepEqual(calls.find(x=>x[0]==='roundRect').slice(1),[0,0,100,100,50]);

console.log('Mask engine tests passed: polygon geometry and compositing.');