import { Aquarium } from './aquarium/aquarium.js';
import { createFish } from './aquarium/fish.js';
import { saveAquarium, loadAquarium } from './storage/database.js';

const canvas=document.querySelector('#aquarium'),count=document.querySelector('#fish-count'),addButton=document.querySelector('#add-fish'),importButton=document.querySelector('#import-drawing'),fileInput=document.querySelector('#drawing-file'),pauseButton=document.querySelector('#pause-toggle'),status=document.querySelector('#save-status'),nameNode=document.querySelector('#selected-name'),descriptionNode=document.querySelector('#selected-description'),avatarNode=document.querySelector('#selected-avatar'),hint=document.querySelector('#tank-hint');
const uploadPanel=document.querySelector('#drawing-upload'),preview=document.querySelector('#drawing-preview'),fileNameNode=document.querySelector('#drawing-file-name'),fileHint=document.querySelector('#drawing-file-hint'),confirmUpload=document.querySelector('#confirm-upload'),changeDrawing=document.querySelector('#change-drawing'),cancelUpload=document.querySelector('#cancel-upload');
let saveTimer,drawingNumber=1,pendingImage=null,previewUrl=null;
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
function removePaperAndCrop(image){
 const source=document.createElement('canvas');
 source.width=image.naturalWidth||image.width;source.height=image.naturalHeight||image.height;
 const ctx=source.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
 const width=source.width,height=source.height,total=width*height;
 const frame=ctx.getImageData(0,0,width,height),pixels=frame.data;
 const visited=new Uint8Array(total),queue=new Int32Array(total);
 const isPaper=i=>{const p=i*4,r=pixels[p],g=pixels[p+1],b=pixels[p+2],low=Math.min(r,g,b),high=Math.max(r,g,b);return pixels[p+3]<12||(low>172&&high-low<72);};
 // Apaga apenas o papel claro ligado às margens. O branco dentro do peixe
 // (olhos, barriga e outros detalhes) fica preservado.
 let head=0,tail=0;
 const add=i=>{if(i<0||i>=total||visited[i]||!isPaper(i))return;visited[i]=1;queue[tail++]=i;};
 for(let x=0;x<width;x++){add(x);add((height-1)*width+x);}
 for(let y=1;y<height-1;y++){add(y*width);add(y*width+width-1);}
 while(head<tail){const i=queue[head++],x=i%width,y=(i/width)|0;if(x)add(i-1);if(x+1<width)add(i+1);if(y)add(i-width);if(y+1<height)add(i+width);}
 for(let i=0;i<total;i++)if(visited[i])pixels[i*4+3]=0;
 // Identifica o maior conjunto de traços ligado: o peixe, não as manchas
 // ou sombras isoladas do papel.
 const seen=new Uint8Array(total),work=new Int32Array(total);let largest=null;
 for(let start=0;start<total;start++){
  if(seen[start]||pixels[start*4+3]<16)continue;
  let h=0,t=0,minX=width,minY=height,maxX=-1,maxY=-1;seen[start]=1;work[t++]=start;
  while(h<t){const i=work[h++],x=i%width,y=(i/width)|0;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=width||ny>=height)continue;const ni=ny*width+nx;if(!seen[ni]&&pixels[ni*4+3]>=16){seen[ni]=1;work[t++]=ni;}}
  }
  if(!largest||t>largest.size)largest={size:t,minX,minY,maxX,maxY};
 }
 if(!largest)throw new Error('Não encontrei o peixe. Tenta uma fotografia mais nítida e bem iluminada.');
 // Mantém pormenores separados, desde que estejam próximos do corpo.
 const margin=Math.max(12,Math.round(Math.max(width,height)*.025));
 const left=Math.max(0,largest.minX-margin),top=Math.max(0,largest.minY-margin),right=Math.min(width-1,largest.maxX+margin),bottom=Math.min(height-1,largest.maxY+margin);
 let minX=width,minY=height,maxX=-1,maxY=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=(y*width+x)*4;if(pixels[p+3]<16)continue;if(x<left||x>right||y<top||y>bottom){pixels[p+3]=0;continue;}minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
 if(maxX<minX||maxY<minY)throw new Error('Não foi possível recortar o peixe.');
 ctx.putImageData(frame,0,0);
 const pad=Math.max(3,Math.round(Math.max(maxX-minX+1,maxY-minY+1)*.035));
 minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(width-1,maxX+pad);maxY=Math.min(height-1,maxY+pad);
 const result=document.createElement('canvas');result.width=maxX-minX+1;result.height=maxY-minY+1;
 result.getContext('2d').drawImage(source,minX,minY,result.width,result.height,0,0,result.width,result.height);
 return result;
}
function clearPending(){
 pendingImage=null;confirmUpload.disabled=true;uploadPanel.hidden=true;fileInput.value='';
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
 preview.removeAttribute('src');
}
async function previewDrawing(file){
 clearPending();if(!file)return;
 if(atCapacity())return;
 if(!file.type.startsWith('image/')){hint.textContent='Escolhe uma fotografia ou imagem.';return;}
 if(file.size>8*1024*1024){hint.textContent='A imagem é muito grande. Escolhe uma imagem até 8 MB.';return;}
 try{
  status.textContent='A preparar a pré-visualização…';
  const originalData=await readAsDataURL(file),originalImage=await loadImage(originalData);
  const croppedCanvas=removePaperAndCrop(originalImage),imageData=croppedCanvas.toDataURL('image/png'),image=await loadImage(imageData);
  pendingImage={image,imageData};previewUrl=URL.createObjectURL(file);preview.src=imageData;
  fileNameNode.textContent=file.name||'O meu desenho';fileHint.textContent='O fundo claro foi removido e o desenho recortado automaticamente. Confirma para o colocar no aquário.';
  uploadPanel.hidden=false;confirmUpload.disabled=false;status.textContent='Desenho pronto para enviar';hint.textContent='Confirma o envio para dar vida ao teu desenho!';
 }catch(error){clearPending();hint.textContent=error.message;status.textContent='Aquário pronto';}
}
async function uploadDrawing(){
 if(!pendingImage||confirmUpload.disabled||atCapacity())return;
 confirmUpload.disabled=true;changeDrawing.disabled=true;cancelUpload.disabled=true;status.textContent='A enviar o desenho…';
 try{
  const fish=createFish(aquarium.width,aquarium.height,aquarium.fish.length);
  fish.id=`drawing-${Date.now()}`;fish.name=`Desenho ${drawingNumber++}`;fish.image=pendingImage.image;fish.imageData=pendingImage.imageData;fish.radius=34;fish.scale=1;
  aquarium.addFish(fish);selectFish(fish);updateCount();scheduleSave();hint.textContent=`${fish.name} ganhou vida e já está a nadar!`;clearPending();status.textContent='Desenho adicionado ao aquário';
 }catch(error){confirmUpload.disabled=false;hint.textContent='Não foi possível adicionar o desenho. Tenta novamente.';status.textContent='Erro no envio';}
 finally{changeDrawing.disabled=false;cancelUpload.disabled=false;}
}
addButton.addEventListener('click',addFish);
importButton.addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',event=>previewDrawing(event.target.files?.[0]));
confirmUpload.addEventListener('click',uploadDrawing);
changeDrawing.addEventListener('click',()=>fileInput.click());
cancelUpload.addEventListener('click',()=>{clearPending();status.textContent='Aquário pronto';hint.textContent='Podes escolher outro desenho quando quiseres.';});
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
window.addEventListener('pagehide',()=>{clearTimeout(saveTimer);persist();if(previewUrl)URL.revokeObjectURL(previewUrl);});