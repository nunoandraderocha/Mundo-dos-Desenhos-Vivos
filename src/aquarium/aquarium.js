import { moveFish, keepFishApart } from '../animation/swimming.js';
import { createBubbles, updateBubbles } from './environment.js';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class Aquarium{
 constructor(canvas,onSelect=()=>{}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.onSelect=onSelect;this.fish=[];this.bubbles=[];this.paused=false;this.lastTime=0;this.width=0;this.height=0;this.dpr=1;this.raf=0;
  this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);this.canvas.addEventListener('pointerdown',event=>this.handlePointer(event));this.resize();
 }
 resize(){
  const rect=this.canvas.getBoundingClientRect();this.dpr=Math.min(window.devicePixelRatio||1,2);this.width=Math.max(1,rect.width);this.height=Math.max(1,rect.height);this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr);this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);this.bubbles=createBubbles(34,this.width,this.height);
  for(const fish of this.fish){fish.x=clamp(fish.x,fish.radius+8,this.width-fish.radius-8);fish.y=clamp(fish.y,fish.radius+8,this.height-fish.radius-8);}this.draw(0);
 }
 addFish(fish){this.fish.push(fish);this.draw(0);}
 removeFish(id){this.fish=this.fish.filter(f=>f.id!==id);}
 start(){if(!this.raf)this.raf=requestAnimationFrame(t=>this.frame(t));}
 stop(){cancelAnimationFrame(this.raf);this.raf=0;}
 frame(time){
  const dt=this.lastTime?Math.min((time-this.lastTime)/1000,.05):0;this.lastTime=time;
  if(!this.paused){for(const fish of this.fish)moveFish(fish,this.width,this.height,dt);keepFishApart(this.fish,Math.min(72,this.width*.16));updateBubbles(this.bubbles,this.width,this.height,dt);}
  this.draw(time/1000);this.raf=requestAnimationFrame(t=>this.frame(t));
 }
 draw(time){
  const c=this.ctx,w=this.width,h=this.height;if(!w||!h)return;
  const water=c.createLinearGradient(0,0,0,h);water.addColorStop(0,'#25b8d0');water.addColorStop(.52,'#078ab5');water.addColorStop(1,'#075b83');c.clearRect(0,0,w,h);c.fillStyle=water;c.fillRect(0,0,w,h);this.drawLight(c,w,h,time);this.drawPlants(c,w,h,time);this.drawSand(c,w,h);for(const bubble of this.bubbles)this.drawBubble(c,bubble);for(const fish of this.fish)this.drawFish(c,fish,time);
 }
 drawLight(c,w,h,time){
  const glow=c.createRadialGradient(w*.16,0,5,w*.16,0,h*.9);glow.addColorStop(0,'#d6ffff38');glow.addColorStop(1,'#d6ffff00');c.fillStyle=glow;c.fillRect(0,0,w,h);c.save();c.globalAlpha=.12;c.fillStyle='#e5ffff';
  for(let i=0;i<5;i++){const x=((i*w/4+Math.sin(time*.12+i)*15)%(w+80))-40;c.beginPath();c.moveTo(x,0);c.lineTo(x+24,0);c.lineTo(x+w*.13,h*.8);c.lineTo(x+w*.08,h*.8);c.closePath();c.fill();}c.restore();
 }
 drawPlants(c,w,h,time){
  c.save();for(let i=0;i<9;i++){const x=(i/8)*w+Math.sin(time*.8+i)*3,height=28+(i%4)*15;c.strokeStyle=i%2?'#36b99b':'#72c98b';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+Math.sin(time+i)*8,h-height/2,x-3,h-height);c.stroke();c.fillStyle=i%2?'#5bc99e':'#9bd58a';
   for(let j=0;j<3;j++){const yy=h-height*(.35+j*.2);c.beginPath();c.ellipse(x+(j%2?10:-9),yy,8,3.5,j%2?-.6:.6,0,Math.PI*2);c.fill();}}
  c.restore();
 }
 drawSand(c,w,h){
  c.fillStyle='#d7c58c';c.beginPath();c.moveTo(0,h-15);for(let x=0;x<=w;x+=20)c.lineTo(x,h-13+Math.sin(x*.035)*4);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();c.fillStyle='#f2e3b1';
  for(let i=0;i<38;i++){const x=(i*73)%w,y=h-5-((i*13)%12);c.beginPath();c.arc(x,y,i%3?1:1.7,0,Math.PI*2);c.fill();}
 }
 drawBubble(c,b){c.save();c.globalAlpha=b.alpha;c.strokeStyle='#e5ffff';c.lineWidth=1.2;c.beginPath();c.arc(b.x,b.y,b.radius,0,Math.PI*2);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(b.x-b.radius*.3,b.y-b.radius*.3,Math.max(.6,b.radius*.2),0,Math.PI*2);c.fill();c.restore();}
 drawFish(c,fish,time){
  const direction=fish.vx>=0?1:-1;c.save();c.translate(fish.x,fish.y+Math.sin(time*2+fish.phase)*1.5);c.scale(direction*fish.scale,fish.scale);
  if(fish.image){const ratio=Math.min(76/fish.image.width,58/fish.image.height);const wag=Math.sin(time*2.8+fish.phase)*.055;c.rotate(wag);c.drawImage(fish.image,-fish.image.width*ratio/2,-fish.image.height*ratio/2,fish.image.width*ratio,fish.image.height*ratio);c.restore();return;}
  const p=fish.palette,tail=Math.sin(fish.tailPhase)*.28;
  c.save();c.rotate(tail);c.fillStyle=p.fin;c.strokeStyle=p.shade;c.lineWidth=2.2;c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(-31,-17,-39,-13);c.quadraticCurveTo(-36,0,-39,13);c.quadraticCurveTo(-28,17,-17,0);c.fill();c.stroke();c.restore();
  c.fillStyle=p.fin;c.strokeStyle=p.shade;c.lineWidth=1.8;c.beginPath();c.moveTo(-4,8);c.quadraticCurveTo(0,24,13,17);c.quadraticCurveTo(8,9,4,5);c.fill();c.stroke();
  c.fillStyle=p.body;c.strokeStyle=p.shade;c.lineWidth=2.4;c.beginPath();c.ellipse(0,0,24,16,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=p.spot;c.globalAlpha=.65;
  for(let i=0;i<4;i++){c.beginPath();c.arc(-11+i*6,-7+(i%2)*4,1.5,0,Math.PI*2);c.fill();}c.globalAlpha=1;c.fillStyle=p.fin;c.beginPath();c.moveTo(-5,-9);c.quadraticCurveTo(2,-25,12,-13);c.quadraticCurveTo(3,-9,-5,-9);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(13,-4,4.2,0,Math.PI*2);c.fill();c.fillStyle='#173b50';c.beginPath();c.arc(14.5,-4,2,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(15,-5,.8,0,Math.PI*2);c.fill();c.strokeStyle=p.shade;c.lineWidth=1;c.beginPath();c.arc(20,4,3,.2,1.6);c.stroke();c.restore();
 }
 handlePointer(event){
  const rect=this.canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;const hit=[...this.fish].reverse().find(f=>Math.hypot(f.x-x,f.y-y)<f.radius*1.5);if(hit)this.onSelect(hit);
 }
}