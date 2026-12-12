import { Aquarium } from './aquarium/aquarium.js';
import { createFish } from './aquarium/fish.js';
import { saveAquarium, loadAquarium } from './storage/database.js';
const canvas=document.querySelector('#aquarium'),count=document.querySelector('#fish-count'),addButton=document.querySelector('#add-fish'),pauseButton=document.querySelector('#pause-toggle'),status=document.querySelector('#save-status'),nameNode=document.querySelector('#selected-name'),descriptionNode=document.querySelector('#selected-description'),avatarNode=document.querySelector('#selected-avatar'),hint=document.querySelector('#tank-hint');
let saveTimer;
const aquarium=new Aquarium(canvas,selectFish);
function selectFish(fish){nameNode.textContent=fish.name;descriptionNode.textContent='Gosta de explorar o aquário e fazer bolhinhas.';avatarNode.textContent='🐟';hint.textContent=`${fish.name} diz olá!`;}
function updateCount(){count.textContent=String(aquarium.fish.length);}
async function persist(){
 status.textContent='A guardar…';
 try{
  const state=aquarium.fish.map(({id,name,x,y,vx,radius,scale,palette})=>({id,name,xRatio:x/aquarium.width,yRatio:y/aquarium.height,vx,radius,scale,palette}));
  await saveAquarium({fish:state,savedAt:new Date().toISOString()});status.textContent='Aquário guardado';
 }catch(error){status.textContent='Sessão temporária';console.warn('Não foi possível guardar o aquário:',error);}
}
function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(persist,350);}
function addFish(){
 if(aquarium.fish.length>=20){hint.textContent='O aquário já está cheio de amigos! (máximo: 20)';return;}
 const fish=createFish(aquarium.width,aquarium.height,aquarium.fish.length);aquarium.addFish(fish);selectFish(fish);updateCount();scheduleSave();hint.textContent=`${fish.name} chegou ao aquário!`;
}
addButton.addEventListener('click',addFish);
pauseButton.addEventListener('click',()=>{aquarium.paused=!aquarium.paused;pauseButton.setAttribute('aria-pressed',String(aquarium.paused));pauseButton.innerHTML=aquarium.paused?'<span aria-hidden="true">▶</span> Continuar':'<span aria-hidden="true">Ⅱ</span> Pausar';});
document.querySelector('#sound-toggle').addEventListener('click',event=>{const button=event.currentTarget,enabled=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(enabled));button.title=enabled?'Sons ainda não disponíveis':'Ligar ou desligar sons';hint.textContent=enabled?'Os sons chegam numa próxima aventura!':'O aquário está em silêncio.';});
async function initialise(){
 try{const saved=await loadAquarium();if(saved?.fish?.length)saved.fish.forEach((item,index)=>{const fish=createFish(aquarium.width,aquarium.height,index);Object.assign(fish,item,{x:item.xRatio*aquarium.width,y:item.yRatio*aquarium.height});delete fish.xRatio;delete fish.yRatio;aquarium.addFish(fish);});}catch(error){console.info('A iniciar um aquário novo:',error.message);}
 if(!aquarium.fish.length)for(let i=0;i<3;i++)aquarium.addFish(createFish(aquarium.width,aquarium.height,i));
 updateCount();selectFish(aquarium.fish[0]);aquarium.start();
}
initialise();window.addEventListener('pagehide',()=>{clearTimeout(saveTimer);persist();});
