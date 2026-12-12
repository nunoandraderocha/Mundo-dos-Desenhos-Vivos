import test from 'node:test';
import assert from 'node:assert/strict';
import {moveFish,keepFishApart} from '../src/animation/swimming.js';
test('moveFish advances position according to velocity and elapsed time',()=>{const fish={x:50,y:50,vx:20,radius:10,phase:0,wobble:0,frequency:1,tailPhase:0,tailSpeed:1};moveFish(fish,200,100,.05);assert.equal(fish.x,51);});
test('moveFish reverses direction at the right boundary',()=>{const fish={x:95,y:50,vx:20,radius:10,phase:0,wobble:0,frequency:1,tailPhase:0,tailSpeed:1};moveFish(fish,100,100,.05);assert.equal(fish.x,82);assert.ok(fish.vx<0);});
test('moveFish keeps fish inside vertical bounds',()=>{const fish={x:50,y:2,vx:0,radius:10,phase:0,wobble:0,frequency:1,tailPhase:0,tailSpeed:1};moveFish(fish,100,100,.01);assert.equal(fish.y,18);});
test('keepFishApart nudges overlapping fish away from each other',()=>{const a={x:40,y:50,vx:0},b={x:60,y:50,vx:0};keepFishApart([a,b],40);assert.ok(a.vx<0);assert.ok(b.vx>0);});
