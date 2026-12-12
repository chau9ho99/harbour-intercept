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
  if(x< -1340||x> -220||z< -2630||z> -1740)return terrain;
  let closest=Infinity,along=0;
  for(let i=1;i<alignment.length;i++){
   const [ax,az]=alignment[i-1],[bx,bz]=alignment[i],dx=bx-ax,dz=bz-az;
   const u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
   const distance=Math.hypot(x-ax-u*dx,z-az-u*dz);
   if(distance<closest){closest=distance;along=stations[i-1]+u*(stations[i]-stations[i-1]);}
  }
  const travel=Math.min(1,Math.max(0,(along-28)/(stations.at(-1)-48)));
  const grade=396-377*(travel*.72+.28*smooth(travel));
  return terrain+(grade-terrain)*(1-smooth((closest-28)/166));
 }
 // Smooth, repeatable relief in metres, independent of the city generator.
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);
  function sample(a,b){
   let n=Math.imul(a,374761393)+Math.imul(b,668265263);
   n=Math.imul(n^(n>>>13),1274126177);
   return (n^(n>>>16))/2147483648;
  }
  return (1-v)*((1-u)*sample(i,j)+u*sample(i+1,j))+
   v*((1-u)*sample(i,j+1)+u*sample(i+1,j+1));
 }
 // North-facing spurs run downhill, with narrow ravines between them.
 function relief(x,z){
  const bend=x+83*noise(x/390,z/345)+z*.21;
  return 46*noise(bend/255,z/460)+22*noise(bend/109,z/215)
   +9*noise(x/72,z/88)-32*(1-Math.abs(noise(bend/140,z/320)))**5;
 }
 // Compressed northern skyline, outside the flight boundary. The ridges
 // overlap at different depths so the saddles shift with the viewpoint.
 function kowloon(x,z){
  const front=smooth((z-2780)/560);
  const back=smooth((z-3360)/570);
  const crest=(cx,w,h)=>h*Math.exp(-(((x-cx)/w)**2));
  const near=135+crest(-1910,780,217)+crest(150,900,208)
   +crest(635,330,117)+crest(540,109,74)+crest(2820,678,405)+crest(3950,480,190);
  const far=235+crest(-2400,1300,466)+crest(-390,840,190)+crest(1650,830,256);
  const fold=relief(x,z);
  return Math.max(front*(near+fold)*smooth((4220-z)/780),
   back*(far+fold*1.4)*smooth((5250-z)/1290),0);
 }
 function height(x,z){
  const depth=-z-1750;
  if(depth<=0)return 0;
  const fade=smooth(depth/1150);
  const peaks=300*Math.exp(-(((x+950)/510)**2))+195*Math.exp(-(((x-300)/580)**2))+130*Math.exp(-(((x+2200)/480)**2));
  const background=fade*(140+peaks+69*noise(x/675,z/490));
  const radius=Math.hypot(x-summit[0],z-summit[1]);
  const shoulder=smooth((radius-22)/225);
  const dx=(x-summit[0]+shoulder*85*noise(x/370,z/350))/685;
  const dz=(z-summit[1]+shoulder*66*noise(x/270,z/390))/475;
  const ridge=552*Math.exp(-(dx*dx+dz*dz))*smooth(depth/560);
  const terrain=Math.max(58*fade,Math.min(552,Math.max(background,ridge)+
   shoulder*smooth(depth/465)*relief(x,z)));
  const distance=Math.hypot((x-gap[0])/190,(z-gap[1])/155);
  const graded=gradeCut(x,z,terrain);
  return graded+(396-graded)*(1-smooth((distance-.43)/.35));
 }
 // Sample the same diagonal and grid spacing as the rendered island mesh.
 function ground(x,z,sample=height){
  if(z>=-1750||z< -4270||Math.abs(x)>6500)return 0;
  const w=x>=-1950&&x< -195?32.5:65,d=z<=-1750&&z> -2870?35:70;
  const west=Math.floor(x/w)*w,north=-1750-Math.floor((-1750-z)/d)*d;
  const u=(x-west)/w,v=(north-z)/d,a=sample(west,north),c=sample(west+w,north-d);
  return u>=v?a*(1-u)+sample(west+w,north)*(u-v)+c*v:
   a*(1-v)+sample(west,north-d)*(v-u)+c*u;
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
 // Fit small stepped plots to the downhill side of each street block.
 function foothillParcel({world,bounds},x,z,row,col){
  const stone=[.84,.06,0,0],tile=[.78,.08,0,7],glass=[.28,.31,0,0];
  const trim=[.58,.56,.49],plinth=[.33,.32,.285],foliage=[.94,0,0,22];
  const paints=[
   [[.68,.63,.53],[.34,.31,.25]],[[.54,.63,.59],[.16,.32,.29]],
   [[.68,.51,.41],[.42,.25,.18]],[[.57,.59,.61],[.24,.32,.38]],
   [[.65,.61,.54],[.33,.39,.36]],[[.54,.46,.39],[.29,.255,.23]]];
  const parcelSeed=Math.imul(col+1,73856093)^Math.imul(row+1,19349663);
  const key=(parcelSeed^(parcelSeed>>>13))>>>0,level=(a,b)=>Math.max(8.06,ground(a,b));
  const count=row===8&&key%3===0?1:2;
  let built=0;
  for(let i=0;i<count;i++){
   const n=key+i*(17+key%15),tx=x+(count===1?0:i?27:-27);
   const w=24+2*(n%5),d=20+3*(n%3),pw=w+10,pd=d+17;
   // Try the upper terrace first. On steeper sites move down towards the road.
   for(const offset of [row===8?15:(n%5-2)*12,31]){
    const tz=z+offset;
    if(track.some(p=>Math.abs(p.x-tx)<pw/2+12&&Math.abs(p.z-tz)<pd/2+12))continue;
    const heights=[level(tx,tz)];
    for(const a of [-1,0,1])for(const b of [-1,0,1])heights.push(level(tx+a*pw/2,tz+b*pd/2));
    const bottom=Math.min(...heights)-.4,top=Math.max(...heights);
    if(top-bottom>14||top>58)continue;
    const deck=Math.max(top+1.2,bottom+5.6+n%4);
    const [paint,accent]=paints[(key+(key%3?0:i))%paints.length];
    const floors=row===8?5+n%10:row===7?10+n%19:16+n%24;
    const h=floors*3.15,front=tz+d/2;
    // Stone retaining terrace with a shaded entrance and planted front edge.
    world.box(tx,bottom,tz,pw,deck-bottom,pd,plinth,stone);
    bounds(tx,tz,pw,deck-bottom,pd,bottom);
    world.box(tx,deck-3.9,tz+pd/2+.12,pw*.61,3,.32,[.067,.112,.115],glass);
    world.box(tx,deck-.9,tz+pd/2+.8,pw*.75,.32,2,trim,stone);
    world.box(tx,deck,front+6.3,pw-2,.72,3,[.095,.225,.09],foliage);
    world.box(tx,deck,tz,w,h,d,paint,tile);
    if(h<=20)bounds(tx,tz,w,h,d,deck);
    // Projecting window bays flank a recessed band of balconies.
    for(const side of [-1,1]){
     world.box(tx+side*w*.325,deck,front+1.4,w*.28,h,3.2,accent,tile);
     // Narrow tile piers leave the existing windows exposed. Paired projecting
     // bays remain visible when flying parallel to the hillside streets.
     const flank=tx+side*w/2,bay=[.7,.12,0,24];
     const span=d*(n%3===0?.31:.36);
     for(const end of [-1,1]){
      const reach=end===1?1.18:.86;
      world.box(flank+side*reach*.5,deck,tz+end*d*.245,reach,h,span,end===1?trim:paint,bay);
     }
     world.box(flank+side*.18,deck,tz,.42,h+.6,d*.08,accent,stone);
     for(let f=5+n%4;f<floors;f+=7)
      world.box(flank+side*.62,deck+f*3.15,tz,1.34,.44,d*.91,trim,stone);
    }
    const half=w*.18;
    for(let f=1;f<floors;f++){
     const y=deck+f*3.15;
     world.quad([tx-half,y,front],[tx-half,y,front+2.6],[tx+half,y,front+2.6],[tx+half,y,front],trim,stone);
     world.quad([tx-half,y,front+2.6],[tx+half,y,front+2.6],[tx+half,y+1,front+2.6],[tx-half,y+1,front+2.6],f%4?[.131,.23,.24]:trim,glass);
    }
    // Rear service spine and stair head break the roofline from above.
    const side=n%2?1:-1;
    world.box(tx+side*w*.19,deck,tz-d/2-1,w*.32,h+3.6,4,accent,stone);
    world.box(tx,deck+h,tz,w+.65,.52,d+.65,trim,stone);
    world.box(tx-side*w*.18,deck+h+.52,tz,w*.27,2+n%4,d*.38,plinth,stone);
    // On flat sites reserve the deeper side of the lot for a shared court
    // or a planted courtyard. Leave the uphill sites open to the tree belt.
    if(row<8){
     const side=offset<0?1:-1,cz=z+side*39;
     const clear=Math.abs(cz-tz)-pd/2;
     if(clear>16&&level(tx,cz-15)<8.4&&level(tx,cz+15)<8.4){
      const court=n%5===0;
      world.box(tx,8.08,cz,39,.44,30,trim,stone);
      world.box(tx,8.52,cz,34,.13,25,[.105,.235,.105],foliage);
      if(court){
       world.box(tx,8.65,cz,28,.07,15,[.12,.295,.285],stone);
       for(const dx of [-13.9,0,13.9])world.box(tx+dx,8.72,cz,.13,.035,15,trim,stone);
       for(const dz of [-7.4,7.4])world.box(tx,8.72,cz+dz,28,.035,.13,trim,stone);
      }else{
       world.box(tx,8.65,cz,34,.12,2.6,trim,stone);
       world.box(tx,8.65,cz,2.8,.14,25,trim,stone);
       for(const dx of [-11,11])for(const dz of [-7,7]){
        const px=tx+dx,pz=cz+dz,r=2.4+(n+dx+dz+20)%3;
        world.box(px,8.65,pz,.5,4,.5,plinth,stone);
        for(let j=0;j<5;j++){
         const edge=(k,t)=>[px+r*t*Math.cos(k*Math.PI*.4),t===1?13.2:11.35,pz+r*t*Math.sin(k*Math.PI*.4)];
         world.quad(edge(j,.66),edge(j,1),edge(j+1,1),edge(j+1,.66),[.05,.142,.063],foliage);
         world.tri(edge(j,1),[px,13.2+r*.62,pz],edge(j+1,1),[.075,.2,.074],foliage);
        }
       }
      }
     }
    }
    built++;
    break;
   }
  }
  return built;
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
  const roads=[];
  function path(points,width,lift,col){
   for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
    const sx=-dz*width/(2*length),sz=dx*width/(2*length),steps=Math.ceil(length/6);
    const at=(j,side)=>{const xx=ax+dx*j/steps+side*sx,zz=az+dz*j/steps+side*sz;return [xx,ground(xx,zz)+lift,zz];};
    for(let j=0;j<=steps;j++)roads.push([ax+dx*j/steps,az+dz*j/steps,width]);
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
  // Overlapping crowns with smoothly shaded sides. A low triangle count lets
  // the groves continue down the foothills and along both shoulders.
  // Avoid recomputing the tram grade at four grid corners for every crown.
  const gridCache=new Map();
  function cachedHeight(x,z){
   const key=x*2+z*32768;
   if(!gridCache.has(key))gridCache.set(key,height(x,z));
   return gridCache.get(key);
  }
  let seed=9147;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<540;i++){
   const fringe=i>=410;
   const gx=fringe?-4400+random()*8800:sx-590+random()*1890;
   const gz=fringe?-2100+random()*230:sz-160+random()*745;
   const count=4+Math.floor(6*random()),shade=random();
   for(let lobe=0;lobe<count;lobe++){
    const angle=lobe*2.4,spread=7*Math.sqrt(lobe);
    const xx=gx+spread*Math.cos(angle),zz=gz+spread*Math.sin(angle);
    const r=4.2+random()*5.6;
    if(Math.hypot(xx-sx,zz-sz)<21||Math.hypot((xx-x)/67,(zz-z)/95)<1||
      homes.some(([hx,hz,w,d])=>Math.abs(xx-hx)<w/2+r+2&&Math.abs(zz-hz)<d/2+r+5)||
      roads.some(([a,b,width])=>Math.hypot(xx-a,zz-b)<r+width*.5+1)||
      track.some(p=>Math.abs(xx-p.x)<r+6&&Math.abs(zz-p.z)<r+6))continue;
    const y=ground(xx,zz,cachedHeight);
    if(y<36||y<68&&zz>-2120)continue;
    const tone=.74+.44*shade+.12*random();
    const point=(dx,dy,dz,ny,light)=>{
     const scale=Math.hypot(dx,ny,dz),k=tone*light;
     return [xx+dx*r,y+dy*r,zz+dz*r,dx/scale,ny/scale,dz/scale,0,0,
      (.047+.035*shade)*k,.158*k,.069*k,.96,.01,0,22];
    };
    const crown=point(.12,1.42,-.09,1,1.2),low=[],high=[];
    for(let j=0;j<5;j++){
     const a=j*Math.PI*.4+i,dx=Math.cos(a),dz=Math.sin(a);
     low.push(point(dx*.76,-.43,dz*.76,-.35,.38));
     high.push(point(dx,.68+random()*.23,dz,.45,.89));
    }
    for(let j=0;j<5;j++){
     const k=(j+1)%5;
     world.a.push(...low[j],...high[j],...low[k],...low[k],...high[j],...high[k],
      ...high[j],...crown,...high[k]);
    }
   }
  }
 }
 return {height,ground,kowloon,foothillParcel,build,carriage,tramState};
})();
