// Eventos ocasionais dos visitantes do aquário. O relógio usa segundos de animação.
export function createVisitors(){
 return {clock:0,cat:{active:false,x:-1,y:0,phase:0},diver:{active:false,x:-1,y:0,phase:0},nextCat:13,nextDiver:22,catDuration:0,diverDuration:0};
}
export function updateVisitors(state,dt,width,height){
 state.clock+=Math.max(0,Math.min(dt,.1));
 const t=state.clock;
 if(!state.cat.active&&t>=state.nextCat){state.cat.active=true;state.cat.x=-.18*width;state.cat.y=height*.36;state.cat.phase=0;state.catDuration=7;state.nextCat=t+31;}
 if(state.cat.active){state.cat.phase+=dt;state.cat.x+=dt*width*.19;if(state.cat.phase>=state.catDuration||state.cat.x>width*.83)state.cat.active=false;}
 if(!state.diver.active&&t>=state.nextDiver){state.diver.active=true;state.diver.x=-.12*width;state.diver.y=height*.58;state.diver.phase=0;state.diverDuration=9;state.nextDiver=t+39;}
 if(state.diver.active){state.diver.phase+=dt;state.diver.x+=dt*width*.14;if(state.diver.phase>=state.diverDuration||state.diver.x>width*1.12)state.diver.active=false;}
 return state;
}
