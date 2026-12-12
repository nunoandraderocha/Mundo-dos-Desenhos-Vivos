import test from 'node:test';
import assert from 'node:assert/strict';
import { cropToFishPixels } from '../src/image/crop-to-fish.js';
function image(w,h,color=[255,255,255,255]){const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++)d.set(color,i*4);return d;}
function rect(d,w,x1,y1,x2,y2,color=[25,45,55,255]){for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)d.set(color,(y*w+x)*4);}
function alphaAt(r,x,y){return r.data[(y*r.width+x)*4+3];}
test('crops page margins to the fish bounds',()=>{const d=image(100,100);rect(d,100,30,35,69,64);const r=cropToFishPixels(100,100,d,{margin:0});assert.ok(r.width<50&&r.height<40);assert.deepEqual(r.bounds,{left:28,top:33,right:71,bottom:66});});
test('removes light paper connected to image edges',()=>{const d=image(40,40);rect(d,40,12,12,27,25);const r=cropToFishPixels(40,40,d,{margin:0});assert.equal(alphaAt(r,0,0),0);assert.ok(alphaAt(r,10,10)>0);});
test('preserves enclosed white eye and belly details',()=>{const d=image(50,40);rect(d,50,10,10,39,29,[20,50,70,255]);rect(d,50,20,17,25,22,[255,255,255,255]);const r=cropToFishPixels(50,40,d,{margin:0});assert.ok(alphaAt(r,12,9)>0);});
test('ignores isolated dirt far from the fish',()=>{const d=image(100,80);rect(d,100,30,25,65,50);rect(d,100,4,4,5,5,[20,20,20,255]);const r=cropToFishPixels(100,80,d,{margin:2});assert.ok(r.bounds.left>10&&r.bounds.right<90);});
test('keeps tail and fins connected to the body',()=>{const d=image(100,80);rect(d,100,25,30,65,50);rect(d,100,12,36,24,44);const r=cropToFishPixels(100,80,d,{margin:0});assert.ok(r.bounds.left<=12&&r.bounds.right>=65);});
test('supports transparent source backgrounds',()=>{const d=image(80,60,[0,0,0,0]);rect(d,80,20,15,54,43);const r=cropToFishPixels(80,60,d,{margin:0});assert.ok(r.width<45&&r.height<35);});
test('throws a useful error when no fish pixels are found',()=>assert.throws(()=>cropToFishPixels(20,20,image(20,20)),/Não encontrei o peixe/));
