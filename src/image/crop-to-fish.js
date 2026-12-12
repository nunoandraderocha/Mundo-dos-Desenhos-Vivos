// Recorta a imagem ao maior elemento opaco (o peixe), removendo o papel claro ligado às margens.
export function cropToFishPixels(width,height,input,options={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||input.length!==width*height*4)throw new TypeError('Dimensões ou dados de imagem inválidos.');
 const pixels=new Uint8ClampedArray(input),total=width*height,visited=new Uint8Array(total),queue=new Int32Array(total);
 const isPaper=i=>{const p=i*4,r=pixels[p],g=pixels[p+1],b=pixels[p+2],low=Math.min(r,g,b),high=Math.max(r,g,b);return pixels[p+3]<12||(low> (options.paperThreshold??172)&&high-low<72);};
 let head=0,tail=0;const add=i=>{if(i<0||i>=total||visited[i]||!isPaper(i))return;visited[i]=1;queue[tail++]=i;};
 for(let x=0;x<width;x++){add(x);add((height-1)*width+x);}for(let y=1;y<height-1;y++){add(y*width);add(y*width+width-1);}
 while(head<tail){const i=queue[head++],x=i%width,y=(i/width)|0;if(x)add(i-1);if(x+1<width)add(i+1);if(y)add(i-width);if(y+1<height)add(i+width);}
 for(let i=0;i<total;i++)if(visited[i])pixels[i*4+3]=0;
 const seen=new Uint8Array(total),work=new Int32Array(total);let largest=null;
 for(let start=0;start<total;start++){if(seen[start]||pixels[start*4+3]<16)continue;let h=0,t=0,minX=width,minY=height,maxX=-1,maxY=-1;seen[start]=1;work[t++]=start;
  while(h<t){const i=work[h++],x=i%width,y=(i/width)|0;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=width||ny>=height)continue;const ni=ny*width+nx;if(!seen[ni]&&pixels[ni*4+3]>=16){seen[ni]=1;work[t++]=ni;}}
  }if(!largest||t>largest.size)largest={size:t,minX,minY,maxX,maxY};
 }
 if(!largest)throw new Error('Não encontrei o peixe. Tenta uma fotografia mais nítida e bem iluminada.');
 const margin=options.margin??Math.max(3,Math.round(Math.max(width,height)*.025)),left=Math.max(0,largest.minX-margin),top=Math.max(0,largest.minY-margin),right=Math.min(width-1,largest.maxX+margin),bottom=Math.min(height-1,largest.maxY+margin);
 let minX=width,minY=height,maxX=-1,maxY=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=(y*width+x)*4;if(pixels[p+3]<16)continue;if(x<left||x>right||y<top||y>bottom){pixels[p+3]=0;continue;}minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
 if(maxX<minX||maxY<minY)throw new Error('Não foi possível recortar o peixe.');
 const pad=Math.max(2,Math.round(Math.max(maxX-minX+1,maxY-minY+1)*.025));minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(width-1,maxX+pad);maxY=Math.min(height-1,maxY+pad);
 const outWidth=maxX-minX+1,outHeight=maxY-minY+1,data=new Uint8ClampedArray(outWidth*outHeight*4);
 for(let y=0;y<outHeight;y++){const from=((minY+y)*width+minX)*4;data.set(pixels.subarray(from,from+outWidth*4),y*outWidth*4);}
 return{width:outWidth,height:outHeight,data,bounds:{left:minX,top:minY,right:maxX,bottom:maxY}};
}
