import { Aquarium } from './aquarium/aquarium.js';
import { createFish } from './aquarium/fish.js';
import { saveAquarium, loadAquarium } from './storage/database.js';

const canvas=document.querySelector('#aquarium'),count=document.querySelector('#fish-count'),addButton=document.querySelector('#add-fish'),importButton=document.querySelector('#import-drawing'),fileInput=document.querySelector('#drawing-file'),pauseButton=document.querySelector('#pause-toggle'),status=document.querySelector('#save-status'),nameNode=document.querySelector('#selected-name'),descriptionNode=document.querySelector('#selected-description'),avatarNode=document.querySelector('#selected-avatar'),hint=document.querySelector('#tank-hint');
let saveTimer, drawingNumber=1;
const aquarium=new Aquarium(canvas,selectFish);
function selectFish(fish){nameNode.textContent=fish.name;descriptionNode.textContent=fish.image?'Um desenho original a explorar o oceano!':'Gosta de explorar o aquário e fazer bolhinhas.';avatarNode.textContent=fish.image?'🎨':'🐟';hint.textContent=`${fish.name} diz olá!`;}
function updateCount(){count.textContent=String(aquarium.fish.length);}
async function persist(){
 status.textContent='A guardar…';
 try{
  const state=aquarium.fish.map(({id,name,x,y,vx,radius,scale,palette,imageData})=>({id,name,xRatio:x/aquarium.width,yRatio:y/aquarium.height,vx,radius,scale,palette,imageData}));
  await saveAquarium({fish:state,savedAt:new Date().toISOString()});status.textContent='Aquário guardado';
 }catch(error){status.textContent='Sem espaço para guardar';console.warn('Não foi possível guardar o aquário:',error);}
}
function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(persist,350);}
function atCapacity(){if(aquarium.fish.length>=20){hint.textContent='O aquário já está cheio de amigos! (máximo: 20)';return true;}return false;}
function addFish(){
 if(atCapacity())return;
 const fish=createFish(aquarium.width,aquarium.height,aquarium.fish.length);aquarium.addFish(fish);selectFish(fish);updateCount();scheduleSave();hint.textContent=`${fish.name} chegou ao aquário!`;
}
function readAsDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Não foi possível ler a imagem.'));reader.readAsDataURL(file);});}
function loadImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Este ficheiro de imagem não é válido.'));image.src=src;});}
async function importDrawing(file){
 if(!file)return;
 if(atCapacity()){fileInput.value='';return;}
 if(!file.type.startsWith('image/')){hint.textContent='Escolhe uma fotografia ou imagem.';fileInput.value='';return;}
 if(file.size>8*1024*1024){hint.textContent='A imagem é muito grande. Escolhe uma imagem até 8 MB.';fileInput.value='';return;}
 try{
  status.textContent='A preparar o desenho…';
  const imageData=await readAsDataURL(file),image=await loadImage(imageData);
  const fish=createFish(aquarium.width,aquarium.height,aquarium.fish.length);
  fish.id=`drawing-${Date.now()}`;fish.name=`Desenho ${drawingNumber++}`;fish.image=image;fish.imageData=imageData;fish.radius=34;fish.scale=1;
  aquarium.addFish(fish);selectFish(fish);updateCount();scheduleSave();hint.textContent=`${fish.name} ganhou vida e já está a nadar!`;
 }catch(error){hint.textContent=error.message;status.textContent='Aquário pronto';}
 finally{fileInput.value='';}
}
addButton.addEventListener('click',addFish);
importButton.addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',event=>importDrawing(event.target.files?.[0]));
pauseButton.addEventListener('click',()=>{aquarium.paused=!aquarium.paused;pauseButton.setAttribute('aria-pressed',String(aquarium.paused));pauseButton.innerHTML=aquarium.paused?'<span aria-hidden="true">▶</span> Continuar':'<span aria-hidden="true">Ⅱ</span> Pausar';});
document.querySelector('#sound-toggle').addEventListener('click',event=>{const button=event.currentTarget,enabled=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(enabled));button.title=enabled?'Sons ainda não disponíveis':'Ligar ou desligar sons';hint.textContent=enabled?'Os sons chegam numa próxima aventura!':'O aquário está em silêncio.';});
async function initialise(){
 try{
  const saved=await loadAquarium();
  if(saved?.fish?.length)for(const [index,item] of saved.fish.entries()){
   const fish=createFish(aquarium.width,aquarium.height,index);
   Object.assign(fish,item,{x:item.xRatio*aquarium.width,y:item.yRatio*aquarium.height});
   delete fish.xRatio;delete fish.yRatio;
   if(item.imageData){try{fish.image=await loadImage(item.imageData);drawingNumber++;}catch{fish.imageData=null;}}
   aquarium.addFish(fish);
  }
 }catch(error){console.info('A iniciar um aquário novo:',error.message);}
 if(!aquarium.fish.length)for(let i=0;i<3;i++)aquarium.addFish(createFish(aquarium.width,aquarium.height,i));
 updateCount();selectFish(aquarium.fish[0]);aquarium.start();
}
initialise();
window.addEventListener('pagehide',()=>{clearTimeout(saveTimer);persist();});