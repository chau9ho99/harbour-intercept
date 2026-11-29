'use strict';
// Local harbour coordinates. The summit and Victoria Gap are separate landforms.
globalThis.VictoriaPeak=(()=>{
 const summit=[-1495,-2520],gap=[-1040,-2450];
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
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
  return terrain+(396-terrain)*(1-smooth((distance-.68)/.85));
 }
 // Sample the same diagonal and grid spacing as the rendered island mesh.
 function ground(x,z){
  if(z>=-1750||z< -4270||Math.abs(x)>6500)return 0;
  const west=Math.floor(x/65)*65,north=-1750-Math.floor((-1750-z)/70)*70;
  const u=(x-west)/65,v=(north-z)/70,a=height(west,north),c=height(west+65,north-70);
  return u>=v?a*(1-u)+height(west+65,north)*(u-v)+c*v:
   a*(1-v)+height(west,north-70)*(v-u)+c*u;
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
  landmark('凌霄閣 · 摩天台428',[x,430,z],32);
  // The Galleria is the lower neighbour on the south side of the plaza.
  box(x,395,z-53,74,10,34,[.48,.42,.34],mat);
  box(x-5,405,z-54,56,4,27,blue,steel);
  box(x-5,409,z-54,60,.8,30,[.32,.39,.30],mat);
  box(x,396,z-27,75,.22,15,stone,mat);
  bounds(x,z-53,74,14,34,395);
  // Short uphill tram approach. The rails share the terrain sampler with the paths.
  function path(points,width,lift,col){
   for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
    const sx=-dz*width/(2*length),sz=dx*width/(2*length),steps=Math.ceil(length/6);
    const at=(j,side)=>{const xx=ax+dx*j/steps+side*sx,zz=az+dz*j/steps+side*sz;return [xx,ground(xx,zz)+lift,zz];};
    for(let j=0;j<steps;j++)world.quad(at(j,-1),at(j,1),at(j+1,1),at(j+1,-1),col,mat);
   }
  }
  const approach=[[x+9,z+15],[x+33,z+66],[x+53,z+136],[x+96,z+207],[x+157,z+280]];
  path(approach,4,.45,[.27,.24,.19]);
  for(const side of [-1,1])path(approach.map(([u,v])=>[u+side*.8,v]),.23,.7,stone);
  path([[x-33,z-22],[x-105,z-3],[x-162,z+54],[x-250,z+99],[x-345,z+112],[x-445,z+92],[x-520,z+52]],4.5,.55,[.42,.38,.30]);
  const [sx,sz]=summit,top=ground(sx,sz);
  box(sx,top-.8,sz,17,3,12,[.34,.34,.30],mat);
  for(const dx of [-4,4]){
   const h=dx<0?23:17;
   for(const foot of [-2,2])rod([sx+dx+foot,top+2,sz],[sx+dx,top+h,sz],.25,stone);
   rod([sx+dx,top+h-3,sz],[sx+dx,top+h+4,sz],.22,stone);
  }
  landmark('太平山頂 · 扯旗山',[sx,top+27,sz],27);
  // Grouped tree crowns give the approaching slope depth without extra draw calls.
  for(let i=0;i<220;i++){
   const u=(i*.618033989)%1,v=(i*.414213562)%1,xx=sx-350+u*1040,zz=sz+20+v*495;
   if(Math.hypot((xx-x)/148,(zz-z)/178)<1)continue;
   const y=ground(xx,zz),r=3+5*((i*.73205)%1),c=[.055+(i%3)*.009,.135+(i%7)*.009,.087];
   const ring=j=>[xx+r*Math.cos(j*Math.PI/3),y+2,zz+r*Math.sin(j*Math.PI/3)];
   for(let j=0;j<6;j++)world.tri(ring(j),[xx+.8,y+r+3,zz],ring(j+1),c,mat);
  }
 }
 return {height,ground,build};
})();
