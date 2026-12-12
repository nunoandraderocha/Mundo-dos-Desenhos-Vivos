import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisitors,updateVisitors} from '../src/aquarium/visitors.js';
test('cat appears occasionally and moves through the tank',()=>{
 const v=createVisitors();updateVisitors(v,13,400,300);assert.equal(v.cat.active,true);const x=v.cat.x;updateVisitors(v,1,400,300);assert.ok(v.cat.x>x);
});
test('diver appears on its own schedule and moves across the tank',()=>{
 const v=createVisitors();updateVisitors(v,22,400,300);assert.equal(v.diver.active,true);const x=v.diver.x;updateVisitors(v,1,400,300);assert.ok(v.diver.x>x);
});
test('visitors eventually leave the tank',()=>{
 const v=createVisitors();updateVisitors(v,13,400,300);updateVisitors(v,8,400,300);assert.equal(v.cat.active,false);
 const d=createVisitors();updateVisitors(d,22,400,300);updateVisitors(d,10,400,300);assert.equal(d.diver.active,false);
});
test('visitor positions adapt to aquarium dimensions',()=>{
 const v=createVisitors();updateVisitors(v,13,800,500);assert.equal(v.cat.y,180);
});
