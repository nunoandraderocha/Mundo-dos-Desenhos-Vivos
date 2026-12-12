import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisitors,updateVisitors} from '../src/aquarium/visitors.js';
function advance(v,seconds,width=400,height=300){for(let i=0;i<Math.ceil(seconds/.05);i++)updateVisitors(v,.05,width,height);}
test('cat appears occasionally and moves through the tank',()=>{
 const v=createVisitors();advance(v,13.1);assert.equal(v.cat.active,true);const x=v.cat.x;advance(v,.5);assert.ok(v.cat.x>x);
});
test('diver appears on its own schedule and moves across the tank',()=>{
 const v=createVisitors();advance(v,22.1);assert.equal(v.diver.active,true);const x=v.diver.x;advance(v,.5);assert.ok(v.diver.x>x);
});
test('visitors eventually leave the tank',()=>{
 const v=createVisitors();advance(v,13.1);advance(v,8);assert.equal(v.cat.active,false);
 const d=createVisitors();advance(d,22.1);advance(d,10);assert.equal(d.diver.active,false);
});
test('visitor positions adapt to aquarium dimensions',()=>{
 const v=createVisitors();advance(v,13.1,800,500);assert.equal(v.cat.y,180);
});
