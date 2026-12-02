'use strict';
// Local harbour coordinates. The summit and Victoria Gap are separate landforms.
globalThis.VictoriaPeak=(()=>{
 const summit=[-1495,-2520],gap=[-1040,-2450];
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
 const waypoints=[[-1031,-2426],[-1043,-2390],[-1088,-2346],[-1120,-2310],
  [-1107,-2270],[-1064,-2238],[-989,-2200],[-889,-2164],[-773,-2114],[-641,-2054],[-510,-1990],[-420,-1940]];
 const alignment=[waypoints[0]];
 for(let i=1;i<waypoints.length-1;i++){
  const prev=waypoints[i-1],p=waypoints[i],next=waypoints[i+1];
  const a=p.map((v,j)=>v*.72+prev[j]*.28),b=p.map((v,j)=>v*.72+next[j]*.28);
  for(let j=0;j<=6;j++){
   const u=j/6;
   alignment.push(p.map((v,k)=>(1-u)**2*a[k]+2*(1-u)*u*v+u*u*b[k]));
  }
 }
 alignment.push(waypoints[waypoints.length-1]);
 const stations=[0];
 for(let i=1;i<alignment.length;i++){
  const [x,z]=alignment[i],[u,v]=alignment[i-1];
  stations.push(stations[i-1]+Math.hypot(x-u,z-v));
 }
 // Blend the hillside around the funicular cutting so the tram climbs a
 // continuous grade, including at the seams of the coarse terrain mesh.
 function gradeCut(x,z,terrain){
  if(x< -1330||x> -240||z< -2590||z> -1780)return terrain;
  let closest=Infinity,along=0;
  for(let i=1;i<alignment.length;i++){
   const [ax,az]=alignment[i-1],[bx,bz]=alignment[i],dx=bx-ax,dz=bz-az;
   const u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
   const distance=Math.hypot(x-ax-u*dx,z-az-u*dz);
   if(distance<closest){closest=distance;along=stations[i-1]+u*(stations[i]-stations[i-1]);}
  }
  const travel=Math.min(1,Math.max(0,(along-28)/(stations.at(-1)-48)));
  const grade=396-377*(travel*.72+.28*smooth(travel));
  return terrain+(grade-terrain)*(1-smooth((closest-50)/105));
 }
 function height(x,z){
  const depth=-z-1750;
  if(depth<=0)return 0;
  const fade=smooth(depth/1150);
  const peaks=300*Math.exp(-(((x+950)/510)**2))+195*Math.exp(-(((x-300)/580)**2))+130*Math.exp(-(((x+2200)/480)**2));
  const folds=40*Math.sin(x*.0025+z*.0006)+24*Math.sin(x*.0051-z*.0008);
  const gullies=48*Math.max(0,Math.sin(x*.004+z*.0014))**4;
  const detail=12*Math.sin(x*.011+z*.009)+7*Math.sin(x*.019-z*.016);
  const background=fade*Math.max(0,85+peaks+folds-gullies+detail);
  const dx=(x-summit[0])/660,dz=(z-summit[1])/455;
  const ridge=552*Math.exp(-(dx*dx+dz*dz))*smooth(depth/560);
  const terrain=Math.max(background,ridge);
  const distance=Math.hypot((x-gap[0])/190,(z-gap[1])/155);
  const graded=gradeCut(x,z,terrain);
  return graded+(396-graded)*(1-smooth((distance-.43)/.35));
 }
 // Sample the same diagonal and grid spacing as the rendered island mesh.
 function ground(x,z){
  if(z>=-1750||z< -4270||Math.abs(x)>6500)return 0;
  const w=x>=-1950&&x< -195?32.5:65,d=z<=-1750&&z> -2870?35:70;
  const west=Math.floor(x/w)*w,north=-1750-Math.floor((-1750-z)/d)*d;
  const u=(x-west)/w,v=(north-z)/d,a=height(west,north),c=height(west+w,north-d);
  return u>=v?a*(1-u)+height(west+w,north)*(u-v)+c*v:
   a*(1-v)+height(west,north-d)*(v-u)+c*u;
 }
 // Upper terminus to the lower hillside. The passing loop and both trains
 // sample the same plan alignment. Distances include the rise between sleepers.
 const track=[];
 let trackLength=0;
 for(let i=1;i<alignment.length;i++){
  const [ax,az]=alignment[i-1],[bx,bz]=alignment[i];
  const count=Math.ceil(Math.hypot(bx-ax,bz-az)/4);
  for(let j=i===1?0:1;j<=count;j++){
   const u=j/count,x=ax+(bx-ax)*u,z=az+(bz-az)*u,y=Math.max(8.1,ground(x,z));
   const prev=track[track.length-1];
   if(prev)trackLength+=Math.hypot(x-prev.x,y-prev.y,z-prev.z);
   track.push({x,y,z,d:trackLength});
  }
 }
 // Set the railheads on a level cross-section, then smooth crests and
 // raise the approaches where a coarse terrain triangle would be too steep.
 for(let i=0;i<track.length;i++){
  const p=track[i],a=track[Math.max(0,i-1)],b=track[Math.min(i+1,track.length-1)];
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  const width=Math.abs(p.d/trackLength-.5)<.12?4.3:1.75;
  for(const side of [-1,1])p.y=Math.max(p.y,ground(p.x+side*width*dz/len,p.z-side*width*dx/len));
 }
 for(const direction of [1,-1]){
  for(let i=direction>0?1:track.length-2;i>=0&&i<track.length;i+=direction){
   const p=track[i],prev=track[i-direction];
   p.y=Math.max(p.y,prev.y-.495*Math.hypot(p.x-prev.x,p.z-prev.z));
  }
 }
 trackLength=0;
 track.forEach((p,i)=>{
  if(i){const prev=track[i-1];trackLength+=Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z);}
  p.d=trackLength;
 });
 function railPoint(distance,lane=0,offset=0){
  const d=Math.max(0,Math.min(trackLength,distance));
  let lo=0,hi=track.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(track[mid].d<d)lo=mid;else hi=mid;}
  const a=track[lo],b=track[hi],u=(d-a.d)/(b.d-a.d);
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz);
  const loop=smooth((.115-Math.abs(d/trackLength-.5))/.055);
  const side=lane*2.45*loop+offset;
  const x=a.x+dx*u+side*dz/n,z=a.z+dz*u-side*dx/n;
  return [x,a.y+(b.y-a.y)*u+.85,z];
 }
 function tramState(t,train=0,car=0){
  const phase=((t%208)+208)%208,leg=phase%104;
  let u=smooth((leg-10)/94);
  if(phase>=104)u=1-u;
  if(train)u=1-u;
  const d=15+(trackLength-30)*u+(car?7:-7),lane=train?1:-1;
  const a=railPoint(d-6.65,lane),b=railPoint(d+6.65,lane);
  const dx=b[0]-a[0],dz=b[2]-a[2];
  return {pos:a.map((v,i)=>(v+b[i])/2),yaw:Math.atan2(dx,dz),
   pitch:-Math.atan2(b[1]-a[1],Math.hypot(dx,dz))};
 }
 function carriage(b){
  const green=[.025,.225,.139],ivory=[.72,.74,.63],glass=[.06,.20,.23];
  const paint=[.36,.4,0,0],window=[.18,.48,0,0];
  b.box(0,.14,0,2.45,.45,11.7,[.065,.075,.073],paint);
  b.box(0,.59,0,2.92,1.02,13.25,green,paint);
  b.box(0,1.61,0,2.82,1.61,13.05,glass,window);
  b.box(0,3.22,0,3.0,.19,13.3,green,paint);
  b.box(0,3.41,0,1.86,.10,10.7,glass,window);
  for(const side of [-1,1]){
   for(let z=-6.45;z<6.6;z+=1.85)b.box(side*1.418,1.6,z,.07,1.65,.11,green,paint);
   b.box(side*1.47,1.42,0,.036,.11,12.96,ivory,paint);
   for(const end of [-1,1])b.box(side*.86,.97,end*6.64,.27,.16,.05,ivory,paint);
  }
  return b.mesh();
 }
 function build({world,landmark,bounds}){
  const [x,z]=gap, stone=[.56,.55,.49],blue=[.11,.24,.25],steel=[.28,.49,0,0],mat=[.72,.13,0,0];
  const box=(...args)=>world.box(...args),rod=(a,b,r,col)=>world.rod(a,b,r,col,steel);
  // The glass trunk carries a concave silver bowl; the ends rise to the roof deck.
  box(x,395.6,z,65,3.4,40,stone,mat);
  box(x,399,z,40,15,28,blue,[.22,.42,0,6]);bounds(x,z,40,18,28,396);
  for(let i=0;i<16;i++){
   const edge=j=>{const t=j/8-1;return [x+38*t,410+14*t*t];};
   const [a,ya]=edge(i),[b,yb]=edge(i+1);
   for(const side of [-1,1]){
    const f=z+side*18;
    const face=[[a,ya,f],[a,426.5,f],[b,426.5,f],[b,yb,f]];
    if(side>0)face.reverse();
    world.quad(...face,stone,mat);
    world.quad([a,ya+1,f+side*.1],[a,ya+2.3,f+side*.1],[b,yb+2.3,f+side*.1],[b,yb+1,f+side*.1],blue,mat);
   }
   world.quad([a,ya,z-18],[b,yb,z-18],[b,yb,z+18],[a,ya,z+18],stone,mat);
   bounds((a+b)/2,z,b-a,427-Math.min(ya,yb),36,Math.min(ya,yb));
  }
  for(const side of [-1,1]){
   const xx=x+38*side;
   box(xx,424,z,.35,2.5,36,stone,mat);
  }
  box(x,426.5,z,77,1.5,37,[.55,.54,.47],mat);
  for(const side of [-1,1]){
   rod([x-38,429.25,z+side*18],[x+38,429.25,z+side*18],.12,stone);
   for(let xx=-36;xx<=36;xx+=6)rod([x+xx,428,z+side*18],[x+xx,429.3,z+side*18],.1,stone);
  }
  for(const side of [-1,1]){
   for(let j=-2;j<=2;j++)box(x+side*20.06,399,z+j*5.4,.36,11,.25,stone,steel);
   box(x+side*20.18,405.4,z,.48,.32,28,stone,steel);
   for(const y of [411,415,419])
    box(x+side*6,y,z,17,.55,34,[.37,.43,.42],mat);
  }
  landmark('凌霄閣 · 摩天台428',[x,430,z],32);
  // Deep glazed bays beneath the bowl, with silver cladding joints and a
  // recessed entrance visible from the uphill terminus and viewing camera.
  for(const side of [-1,1]){
   for(let bay=-4;bay<=4;bay++)box(x+bay*4.7,399,z+side*14,.28,12,.65,stone,steel);
   for(const y of [403.4,407.5])box(x,y,z+side*14.2,40,.32,.4,stone,steel);
   for(let j=-7;j<=7;j++){
    const dx=j*4.75,lower=410+14*(dx/38)**2;
    box(x+dx,lower+.4,z+side*18.11,.09,426.3-lower,.11,[.36,.39,.38],steel);
    if(Math.abs(j)<7){
     box(x+dx,422.4,z+side*18.19,4.44,2.62,.12,[.15,.24,.25],steel);
     box(x+dx,425.05,z+side*18.30,4.7,.16,.42,stone,steel);
    }
   }
  }
  // The Galleria is the lower neighbour on the south side of the plaza.
  box(x,395,z-53,74,10,34,[.48,.42,.34],mat);
  box(x-5,405,z-54,56,4,27,blue,steel);
  box(x-5,409,z-54,60,.8,30,[.32,.39,.30],mat);
  box(x,396,z-27,75,.22,15,stone,mat);
  bounds(x,z-53,74,14,34,395);
  // Glazed entrance under a projecting canopy faces the public plaza.
  for(let j=-4;j<=4;j++){
   const xx=x+j*7.5;
   box(xx,397,z-35.85,6.75,6.6,.25,[.10,.17,.18],steel);
   box(xx,397,z-35.65,.18,6.6,.2,stone,mat);
  }
  box(x,402,z-33.1,39,.65,7,[.38,.40,.36],steel);
  for(const dx of [-16,0,16])box(x+dx,396.2,z-30.3,.38,5.8,.38,stone,mat);
  for(let j=0;j<4;j++)box(x-24+j*12,409.85,z-54,9,.35,6,[.23,.29,.23],mat);
  // Short uphill tram approach. The rails share the terrain sampler with the paths.
  function path(points,width,lift,col){
   for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
    const sx=-dz*width/(2*length),sz=dx*width/(2*length),steps=Math.ceil(length/6);
    const at=(j,side)=>{const xx=ax+dx*j/steps+side*sx,zz=az+dz*j/steps+side*sz;return [xx,ground(xx,zz)+lift,zz];};
    for(let j=0;j<steps;j++)world.quad(at(j,-1),at(j,1),at(j+1,1),at(j+1,-1),col,mat);
   }
  }
  for(const lane of [-1,1]){
   for(let j=1;j<track.length;j++){
    const d=track[j].d,prev=track[j-1].d;
    if(lane===1&&(d<trackLength*.38||prev>trackLength*.62))continue;
    const strip=(w,offset,lift,c)=>{
     const corner=(t,o)=>{const p=railPoint(t,lane,o);p[1]+=lift;return p;};
     world.quad(corner(prev,offset-w),corner(d,offset-w),corner(d,offset+w),corner(prev,offset+w),c,mat);
    };
    strip(1.72,0,-.25,[.24,.22,.19]);
    for(const side of [-1,1]){
     const a=railPoint(prev,lane,side*1.72),b=railPoint(d,lane,side*1.72);
     a[1]-=.25;b[1]-=.25;
     world.quad(a,b,[b[0],ground(b[0],b[2])-.1,b[2]],[a[0],ground(a[0],a[2])-.1,a[2]],[.38,.36,.31],mat);
    }
    for(const side of [-1,1])strip(.10,.82*side,0,stone);
   }
  }
  for(const end of [0,trackLength]){
   const p=railPoint(end===0?15:end-15),side=end===0?-1:1;
   // Narrow platforms follow the local track heading.
   const start=end===0?0:end-28,finish=start+28;
   for(let d=start;d<finish;d+=2){
    const corner=(v,o)=>{const a=railPoint(v,0,side*o);a[1]+=.55;return a;};
    world.quad(corner(d,1.65),corner(d+2,1.65),corner(d+2,4.8),corner(d,4.8),stone,mat);
   }
   if(end===trackLength)landmark('山頂纜車 · 山腰月台',p,4);
  }
  path([[x-33,z-22],[x-105,z-3],[x-162,z+54],[x-250,z+99],[x-345,z+112],[x-445,z+92],[x-520,z+52]],4.5,.55,[.42,.38,.30]);
  const [sx,sz]=summit,top=ground(sx,sz);
  box(sx,top-.8,sz,17,3,12,[.34,.34,.30],mat);
  for(const dx of [-4,4]){
   const h=dx<0?23:17;
   for(const foot of [-2,2])rod([sx+dx+foot,top+2,sz],[sx+dx,top+h,sz],.25,stone);
   rod([sx+dx,top+h-3,sz],[sx+dx,top+h+4,sz],.22,stone);
  }
  landmark('太平山頂 · 扯旗山',[sx,top+27,sz],27);
  // Residential bands follow the slope, with individual retaining walls and
  // planted drives. Lower villas leave gaps between the taller apartment slabs.
  const homes=[
   [-1260,-2400,30,17,6],[-1308,-2378,22,14,3],[-1360,-2348,33,18,7],
   [-1410,-2326,22,14,3],[-1460,-2308,28,16,5],
   [-968,-2360,28,16,5],[-923,-2352,31,18,7],[-865,-2340,20,14,3],
   [-810,-2322,34,17,8],[-757,-2308,23,14,3],
   [-1200,-2200,32,18,8],[-1254,-2180,29,18,9],[-1307,-2154,23,14,4]];
  const finishes=[[.67,.57,.40],[.48,.58,.51],[.66,.45,.35],[.56,.59,.62]];
  for(const [index,[hx,hz,w,d,floors]] of homes.entries()){
   const corners=[-1,1].flatMap(a=>[-1,1].map(b=>ground(hx+a*(w/2+2),hz+b*(d/2+2))));
   const bottom=Math.min(...corners)-.45,tall=floors>=5;
   const base=ground(hx,hz)+1.1;
   const h=floors*3.15,wall=finishes[index%finishes.length];
   // Sink each terrace into the slope. A lower planted ledge softens the
   // downhill retaining face instead of exposing a single tall blank plinth.
   box(hx,bottom,hz,w+2,base-bottom,d+2,[.38,.36,.30],mat);
   const ledgeZ=hz+d/2+2.6,ledgeTop=(base+bottom)*.5;
   box(hx,bottom-.4,ledgeZ,w+3,ledgeTop-bottom+.4,3.4,[.37,.37,.31],mat);
   box(hx,ledgeTop,ledgeZ,w+2,.55,3,[.19,.26,.14],mat);
   bounds(hx,hz,w+2,h+base-bottom,d+2,bottom);
   const bays=tall?3:2;
   for(let f=0;f<floors;f++){
    const y=base+f*3.15,inset=f===floors-1?(tall?1.4:2.1):0;
    const width=w-2*inset,depth=d-2*inset,front=hz+depth/2;
    box(hx,y,hz,width,3.15,depth,wall,mat);
    for(let j=0;j<bays;j++){
     const bayWidth=width/bays,cx=hx-width/2+(j+.5)*bayWidth;
     box(cx,y+.65,front+.06,bayWidth*.78,2.12,.14,[.145,.20,.205],steel);
     box(cx,y+.65,front+.16,.14,2.12,.16,stone,mat);
     const balcony=tall||f===0;
     if(balcony){
      box(cx,y+.12,front+.72,bayWidth*.85,.26,1.6,stone,mat);
      box(cx,y+.38,front+1.45,bayWidth*.85,.68,.15,[.32,.41,.38],steel);
     }
    }
    for(const side of [-1,1])for(const dz of [-.23,.23]){
     box(hx+side*(width/2+.06),y+.83,hz+depth*dz,.14,1.65,depth*.24,[.18,.24,.24],steel);
    }
   }
   if(tall){
    box(hx,base+h,hz,w-1.8,.38,d-1.8,stone,mat);
    box(hx-w*.16,base+h+.38,hz,w*.30,2.3,d*.36,[.36,.37,.33],mat);
   }else{
    const y=base+h,L=w/2-1.25,D=d/2-1.25,ridge=L-D*.64;
    const a=[hx-L,y,hz-D],b=[hx+L,y,hz-D],c=[hx+L,y,hz+D],k=[hx-L,y,hz+D];
    const l=[hx-ridge,y+2.2,hz],r=[hx+ridge,y+2.2,hz],tile=[.29,.23,.19];
    world.quad(a,l,r,b,tile,mat);world.quad(c,r,l,k,tile,mat);
    world.tri(k,l,a,tile,mat);world.tri(b,r,c,tile,mat);
   }
   path([[hx,hz-d/2-2],[hx+8,hz-d/2-6],[hx+12,hz-d/2-10]],3.4,.38,stone);
  }
  for(const row of [homes.slice(0,5),homes.slice(5,10),homes.slice(10)])
   path(row.map(([u,v,w,d])=>[u+12,v-d/2-10]),5.7,.36,[.23,.24,.22]);
  // Grouped tree crowns give the approaching slope depth without extra draw calls.
  for(let i=0;i<220;i++){
   const u=(i*.618033989)%1,v=(i*.414213562)%1,xx=sx-350+u*1040,zz=sz+20+v*495;
   if(Math.hypot((xx-x)/148,(zz-z)/178)<1||
      homes.some(([hx,hz,w,d])=>Math.abs(xx-hx)<w/2+10&&Math.abs(zz-hz)<d/2+12)||
      track.some(p=>Math.abs(xx-p.x)<12&&Math.abs(zz-p.z)<12))continue;
   const y=ground(xx,zz),radius=3+5*((i*.73205)%1);
   // Rounded broadleaf crowns with interpolated normals. Two offset lobes
   // share a palette but break the repetitive pointed silhouette on the ridge.
   for(let lobe=0;lobe<2;lobe++){
    const r=radius*(lobe?.68:1),cx=xx+lobe*r*Math.cos(i),cz=zz+lobe*r*Math.sin(i);
    const cy=y+radius*.58+lobe*r*.32;
    const point=(row,j)=>{
     const lat=-Math.PI/2+Math.PI*row/5,lon=(j%9)*Math.PI*2/9+i;
     const nx=Math.cos(lat)*Math.cos(lon),ny=Math.sin(lat),nz=Math.cos(lat)*Math.sin(lon);
     const shape=1+.09*Math.sin(3*lon+i)*Math.cos(lat);
     return [cx+r*nx*shape,cy+r*.79*ny,cz+r*nz*shape,nx,ny,nz,0,0,
      .08,.15+(i%5)*.006,.073,.95,.02,0,22];
    };
    for(let row=0;row<5;row++)for(let j=0;j<9;j++){
     const a=point(row,j),b=point(row,j+1),c=point(row+1,j+1),d=point(row+1,j);
     if(row>0)world.a.push(...a,...d,...b);
     if(row<4)world.a.push(...b,...d,...c);
    }
   }
  }
 }
 return {height,ground,build,carriage,tramState};
})();
