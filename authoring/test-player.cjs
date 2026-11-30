const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync('deck-player.js','utf8'),context);
const p=new context.window.WorkshopPlayer([],[]);p.show=n=>p.page=Math.max(1,Math.min(80,n));
const e=(x,y,id=1,type='touch')=>({clientX:x,clientY:y,pointerId:id,pointerType:type});
let passed=0;function check(name,fn){p.page=40;p.zoom=1;p.swipe=null;p.pointers.clear();fn();passed++;}
check('swipe left advances',()=>{p.touchStart(e(250,50));p.touchEnd(e(100,55));assert.equal(p.page,41)});
check('swipe right returns',()=>{p.touchStart(e(100,50));p.touchEnd(e(250,55));assert.equal(p.page,39)});
check('vertical scroll preserves page',()=>{p.touchStart(e(100,50));p.touchEnd(e(120,250));assert.equal(p.page,40)});
check('short gesture preserves page',()=>{p.touchStart(e(100,50));p.touchEnd(e(140,55));assert.equal(p.page,40)});
check('zoom disables slide swipe',()=>{p.zoom=2;p.touchStart(e(250,50));p.touchEnd(e(100,55));assert.equal(p.page,40)});
check('pinch never advances',()=>{p.touchStart(e(250,50));p.touchStart(e(280,50,2));p.touchEnd(e(100,55,2));p.touchEnd(e(100,55));assert.equal(p.page,40)});
check('cancelled gesture never advances',()=>{p.touchStart(e(250,50));p.touchCancel(e(100,55));p.touchEnd(e(100,55));assert.equal(p.page,40)});
check('mouse drag is ignored',()=>{p.touchStart(e(250,50,1,'mouse'));p.touchEnd(e(100,55,1,'mouse'));assert.equal(p.page,40)});
check('first page clamps',()=>{p.page=1;p.touchStart(e(100,50));p.touchEnd(e(250,55));assert.equal(p.page,1)});
check('last page clamps',()=>{p.page=80;p.touchStart(e(250,50));p.touchEnd(e(100,55));assert.equal(p.page,80)});
console.log(JSON.stringify({passed,coverage:'touch gesture, pinch conflict, zoom, cancellation, boundaries',physical_touchscreen_tested:false}));
