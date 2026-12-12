'use strict';
// Reference-led first waterfront pass. Coordinates fit the game's interpreted harbour.
globalThis.HarbourTST={
 // West Kowloon occupies the projecting headland west of the typhoon shelter.
 westReserved(x,z,w=0,d=0){
  return x+w/2>-1935&&x-w/2<-630&&z+d/2>700&&
   (z-d/2<1195||(x+w/2>-1600&&x-w/2<-1080&&z-d/2<1550));
 },
 buildWest({world,landmark,bounds}){
  const stone=[.88,.04,0,0],glass=[.24,.36,0,0],leaf=[.93,0,0,22];
  const tile=[.51,.48,.4],dark=[.044,.095,.11],green=[.15,.34,.105];
  const box=(...args)=>world.box(...args);
  const shore=x=>this.shore(x);
  // Strips share the seawall's 15 m stations. Winding paths frame open lawns.
  const path=x=>shore(x)+78+23*Math.sin(x*.017)+12*Math.cos(x*.029);
  function strip(x,a,b,y,c,m){
   world.quad([x,y,a(x)],[x,y,b(x)],[x+15,y,b(x+15)],[x+15,y,a(x+15)],c,m);
  }
  function grove(x,z,r){
   box(x,8.1,z,.55,r+2,.55,[.19,.12,.07],stone);
   const point=(j,h,k)=>[x+r*k*Math.cos(j*Math.PI/3),10+r*h,z+.86*r*k*Math.sin(j*Math.PI/3)];
   for(let j=0;j<6;j++){
    const a=point(j,.53,.68),b=point(j,1.19,1),c=point(j+1,1.19,1),d=point(j+1,.53,.68);
    world.quad(a,b,c,d,[.045,.15,.052],leaf);
    world.tri(b,point(0,1.92,0),c,[.095,.24,.058],leaf);
   }
  }
  for(let x=-1830;x<-690;x+=15){
   strip(x,shore,t=>shore(t)+22,8.34,tile,stone);
   strip(x,t=>shore(t)+22,()=>1160,8.24,green,leaf);
   strip(x,path,t=>path(t)+7,8.46,[.59,.53,.4],stone);
   strip(x,t=>shore(t)+1,t=>shore(t)+2,8.65,[.72,.69,.58],stone);
   const a=[x,9.56,shore(x)+1.5],b=[x+15,9.56,shore(x+15)+1.5];
   world.rod(a,b,.095,dark,glass);
   for(let j=0;j<15;j+=5)box(x+j,8.34,shore(x+j)+1.5,.14,1.22,.14,dark,glass);
   if(x%45===0){
    box(x,8.34,shore(x)+16,.22,5.4,.22,dark,glass);
    box(x,13.74,shore(x)+16,1.3,.22,.65,tile,stone);
    box(x+5,8.34,shore(x+5)+17,3,.52,.8,[.31,.18,.082],stone);
   }
   if(x%60!==0)grove(x,shore(x)+31+5*Math.sin(x),4+1.8*Math.cos(x*.08));
   if(x<-810&&x>-1635)grove(x,path(x)+18+7*Math.sin(x),5.5+1.6*Math.cos(x));
  }
  // Access road behind the park is separated from the promenade by the museums.
  box(-1260,8.07,1176,1260,.2,30,[.1,.11,.11],[.9,0,0,19]);
  for(let x=-1875;x<-630;x+=15)box(x,8.3,1176,7,.05,.28,tile,stone);
  for(const x of [-1635,-1425,-1125,-915]){
   const start=shore(x)+19;
   box(x,8.25,(start+1160)/2,10,.32,1160-start,tile,stone);
   for(let z=990;z<1160;z+=16)grove(x+12,z,5+Math.sin(z));
  }
  // Palace Museum: a widening bronze vessel, offset upper lip and recessed entry.
  box(-1730,8.2,1015,172,.46,200,tile,stone);
  box(-1730,8.66,1015,90,12,84,dark,glass);
  bounds(-1730,1015,90,12,84,8.66);
  const gold=[.63,.39,.17],bronze=[.36,.185,.074];
  function rim(y,w,d,shift,c){
   const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[-1730+shift+i*w/2,y,1015+j*d/2]);
   if(c){
    for(let j=0;j<4;j++){
     const k=(j+1)%4;
     world.quad(lower[j],lower[k],corners[k],corners[j],c,stone);
    }
    bounds(-1730+shift,1015,w,y-lower[0][1],d,lower[0][1]);
   }
   return corners;
  }
  let lower=rim(20.66,100,92,0);
  for(const spec of [[41,111,100,3,gold],[43,111,100,3,bronze],[65,129,115,7,gold],[68,130,116,7,bronze]])lower=rim(...spec);
  world.quad(...lower,tile,stone);
  box(-1723,68,1015,80,1,64,bronze,stone);
  for(let i=-9;i<=9;i++)world.rod([-1730+i*5,20.66,969],[-1723+i*6.6,68,956.8],.26,bronze,stone);
  landmark('香港故宮文化博物館',[-1723,70,1015],61);
  // M+ horizontal galleries and dark ceramic screen facing Victoria Harbour.
  const jade=[.065,.166,.153];
  box(-1300,8.24,1054,222,.55,177,tile,stone);
  box(-1300,8.79,1054,164,9,87,dark,glass);
  bounds(-1300,1054,164,9,87,8.79);
  box(-1300,17.79,1054,196,15,110,jade,stone);
  bounds(-1300,1054,196,15,110,17.79);
  box(-1300,32.79,1054,152,45,23,jade,stone);
  box(-1300,36,1042,147,39,1.1,[.033,.081,.095],glass);
  for(let i=-72;i<=72;i+=3)box(-1300+i,35,1041.25,.42,41,.6,[.16,.29,.245],stone);
  for(let y=38;y<76;y+=4)box(-1300,y,1066,151,1.45,1.2,dark,glass);
  for(let i=-93;i<98;i+=6)box(-1300+i,17.79,998.7,.64,15,.75,[.12,.245,.2],stone);
  // Inlaid M+ mark on the western end of the screen.
  const ivory=[.75,.77,.68];
  for(const [a,b] of [[[0,0],[0,15]],[[0,15],[6,6]],[[6,6],[12,15]],[[12,15],[12,0]],[[16,10],[26,10]],[[21,5],[21,15]]])
   world.rod([-1363+a[0],53+a[1],1040],[-1363+b[0],53+b[1],1040],1.23,ivory,stone);
  landmark('M+ 博物館',[-1300,79,1054],70);
  // Freespace black box and the staggered performance halls to the east.
  for(const [x,z,w,h,d,c] of [[-1520,1040,94,22,64,[.075,.085,.08]],[-1030,1080,144,24,100,tile],[-1050,1085,74,51,59,[.48,.31,.19]],[-983,1072,34,38,65,bronze],[-807,1110,110,34,75,[.55,.55,.5]]]){
   box(x,8.24,z,w,h,d,c,stone);
   if(x===-1520)landmark('自由空間',[x,h+10,z],h);
   box(x,8.24+h,z,w*.81,.64,d*.8,[.28,.29,.26],stone);
  }
 },
 // The inbound view across Ocean Terminal looks into the ferry basin.
 // Keep the water, terminal aprons and curved station roof clear of generic blocks.
 basinReserved(x,z,w=0,d=0){
  return x+w/2>-690&&x-w/2<300&&z+d/2>950&&z-d/2<2060;
 },
 buildBasin({world,landmark,bounds}){
  const stone=[.82,.06,0,0],metal=[.36,.52,0,0],windows=[.28,.38,0,1];
  const ivory=[.69,.69,.62],steel=[.31,.36,.37],ink=[.035,.084,.103],slate=[.16,.20,.21];
  const grass=[.12,.275,.105],plant=[.93,0,0,22],gold=[.58,.345,.106],bronze=[.32,.175,.054];
  const box=(x,y,z,w,h,d,c,m=stone)=>world.box(x,y,z,w,h,d,c,m);
  const rod=(a,b,r,c=steel)=>world.rod(a,b,r,c,metal);
  const stats={berths:0,boats:0,towers:0,trees:0};
  function tree(x,z,y=8.42){
   const r=3.6+Math.sin(x*.43+z);
   box(x,y,z,.5,4.8,.5,[.19,.118,.068]);
   const edge=(i,t)=>[x+r*t*Math.cos(i*Math.PI/3),y+(t===1?5.4:3.25),z+r*t*Math.sin(i*Math.PI/3)];
   for(let i=0;i<6;i++){
    world.quad(edge(i,.66),edge(i,1),edge(i+1,1),edge(i+1,.66),[.04,.129,.048],plant);
    world.tri(edge(i,1),[x,y+5.4+r*.72,z],edge(i+1,1),grass,plant);
   }
   stats.trees++;
  }
  // Kowloon waterfront beside the Gateway. The wharf projects beyond the seawall.
  box(66,4,1456,54,4.4,414,slate);
  box(66,8.4,1456,54,.22,414,[.54,.49,.42]);
  for(let z=1260;z<1490;z+=18){
   box(39,2,z,1.1,6.7,1.8,[.033,.04,.041]);
   box(42,8.62,z,.14,1.2,.14,steel);
   box(42,9.82,z+9,.13,.12,18,steel);
   box(74,8.62,z,11,.56,15,grass,plant);
   tree(74,z,9.18);
   box(57,8.62,z,1,.54,4,[.29,.17,.08]);
  }
  // China Ferry Terminal, a low passenger hall and stepped finger pontoons.
  box(12,3.5,1635,116,4.9,258,slate);
  box(13,8.4,1635,110,10,243,[.21,.275,.28],windows);
  bounds(13,1635,110,10,243,8.4);
  box(12,18.4,1635,116,.85,250,ivory);
  for(let z=1520;z<1755;z+=13){
   box(10,19.25,z,86,.65,5,[.17,.3,.33],metal);
   box(-43,8.4,z,2,10,1.2,ivory);
  }
  for(let i=0;i<6;i++){
   const z=1528+i*37,len=88+(i%3)*13;
   box(-46-len/2,1.05,z,len,1.75,10,steel);
   box(-46-len/2,2.8,z,len,.25,8,ivory);
   for(let j=10;j<len;j+=18){
    if(j<len*.78)box(-46-j,3,z,.5,4.5,.5,steel);
    box(-46-j,1,z-5,.84,2.2,1.55,ink);
   }
   box(-46-len*.39,7.5,z,len*.78,.38,6.6,[.55,.62,.61]);
   stats.berths++;
   if(i===2||i===4)continue;
   // A moored twin-hull ferry: pointed waterline, wraparound glazing and a flybridge.
   const x=-52-len*.57,bz=z-13,paint=i%2?[.06,.235,.39]:[.64,.068,.043];
   for(const side of [-1,1]){
    box(x,-.95,bz+side*4,45,2.8,2.7,ink);
    box(x,3.5,bz+side*5.05,35,1.45,.14,ink,metal);
   }
   box(x,1.8,bz,48,1.45,11.5,ivory);
   box(x,3.25,bz,38,2.3,10,ivory);
   box(x,5.55,bz,40,.44,10.7,paint);
   box(x-5,5.99,bz,16,2,8,ink,metal);
   box(x-5,7.99,bz,17,.42,8.5,ivory);
   rod([x,8,bz],[x,11.2,bz],.18);
   const a=[x-24,3.25,bz-5.75],b=[x-24,3.25,bz+5.75],tip=[x-31,3.25,bz],keel=[x-26,.2,bz];
   world.tri(a,tip,b,ivory,stone);
   world.tri(a,keel,tip,paint,stone);
   world.tri(tip,keel,b,paint,stone);
   stats.boats++;
  }
  landmark('中港碼頭',[12,22,1635],19);
  // China Hong Kong City: five amber curtain-wall blocks on a common shopping deck.
  box(123,8.1,1849,246,19,234,[.425,.35,.242]);
  bounds(123,1849,246,19,234,8.1);
  for(let y=11;y<27;y+=5)box(122,y,1849,247,2.7,235,bronze,windows);
  box(123,27.1,1849,247,.85,235,ivory);
  for(const [x,z,w,d,h] of [[48,1780,61,61,65],[48,1860,61,62,72],[48,1932,61,51,69],[170,1800,89,81,78],[170,1909,89,83,74]]){
   const roof=27.95+h;
   box(x,27.95,z,w,h,d,gold,windows);
   for(const sign of [-1,1]){
    box(x+sign*(w/2-2),27.95,z,4,h+1,d+1,bronze,metal);
    for(let dx=-w/2+9;dx<w/2-4;dx+=9)box(x+dx,27.95,z+sign*d/2,.76,h,1,gold,metal);
   }
   for(let y=42;y<roof-3;y+=17)box(x,y,z,w+1.8,.94,d+1.8,bronze,metal);
   box(x,roof,z,w-5,1,d-5,[.44,.37,.245]);
   box(x,roof+1,z,w*.47,4,d*.4,steel);
   stats.towers++;
  }
  landmark('中港城',[170,112,1800],106);
  box(275,8.2,1908,22,.15,296,[.074,.081,.082]);
  for(let z=1768;z<2056;z+=16){
   box(275,8.4,z,.16,.025,7,ivory);
   tree(254,z,8.06);
  }
  // North and west sides of the basin. Use the seawall sample spacing so
  // the promenade follows every turn without floating across the water.
  for(let x=-690;x< -60;x+=15){
   const a=this.shore(x),b=this.shore(x+15);
   const width=px=>Math.hypot(30,this.shore(px+15)-this.shore(px-15))/30;
   for(const [u,v,c,m] of [[0,12,ivory,stone],[12,28,grass,plant],[28,35,steel,stone]]){
    const point=(dx,h)=>[x+dx,8.42,(dx?b:a)+h*width(x+dx)];
    world.quad(point(0,u),point(0,v),point(15,v),point(15,u),c,m);
   }
   rod([x,9.58,a+1],[x+15,9.58,b+1],.105);
   box(x,8.42,a+1,.16,1.16,.16,steel);
   if(x<-75)tree(x+7.5,(a+b)/2+9.5*(width(x)+width(x+15)));
  }
  // Hong Kong West Kowloon station: three splayed glass vaults with raised
  // white ribs, open towards the harbour and merging into a planted deck.
  box(-385,8.1,1909,546,.4,268,[.49,.49,.433]);
  box(-395,8.5,1908,467,9,221,ink,windows);
  bounds(-395,1908,467,9,221,8.5);
  box(-395,17.5,1908,472,.9,224,grass,plant);
  for(let wing=-1;wing<=1;wing++){
   const center=-405+wing*125;
   const at=(i,j,lift=0)=>{
    const t=i/18,u=j/8-1;
    const crest=(wing?29:38)*Math.sin(Math.PI*(.11+.89*t));
    return [center+wing*32*(1-t)+u*(64-15*t),
     18.4+crest*(1-u*u)+lift,1796+219*t+9*u*u*(1-t)];
   };
   for(let i=0;i<18;i++){
    for(let j=0;j<16;j++){
     world.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),
      j%4===0?steel:[.093,.20,.234],metal);
     if(i%3===0)rod(at(i,j,.32),at(i,j+1,.32),.36,ivory);
    }
    for(let j=0;j<=16;j+=4)rod(at(i,j,.5),at(i+1,j,.5),j%8===0?1.28:.66,ivory);
    for(const j of [0,4,8,12]){
     const a=at(i,j),b=at(i+1,j+4),height=Math.max(at(i,j+2)[1],at(i+1,j+2)[1])-18.4;
     bounds((a[0]+b[0])/2,(a[2]+b[2])/2,b[0]-a[0],height,13,18.4);
    }
   }
   for(let j=0;j<16;j++){
    const a=at(0,j),b=at(0,j+1);
    const l=[a[0],18.4,a[2]],r=[b[0],18.4,b[2]];
    if(j>0)world.tri(l,a,b,ink,metal);
    if(j<15)world.tri(l,b,r,ink,metal);
   }
  }
  landmark('香港西九龍站',[-405,59,1895],51);
  // Landscape the approach left between the angled quay and the roof.
  for(let x=-660;x<-240;x+=30){
   const start=this.shore(x+30)+65;
   if(start>=1760)continue;
   box(x+15,8.1,(start+1760)/2,30,.27,1760-start,grass,plant);
   for(let z=start+10;z<1760;z+=26)tree(x+12,z);
  }
  // Drop-off lane beneath the station's eastern entrance canopy.
  box(-65,8.06,1937,86,.27,210,[.42,.405,.35]);
  box(-69,8.33,1937,27,.11,210,[.092,.11,.119]);
  for(let z=1840;z<2038;z+=16){
   tree(-37,z,8.33);
   box(-69,8.44,z,.19,.04,7,ivory);
   box(-98,8.33,z,.56,7,.56,steel);
   box(-98,15.33,z,21,.38,15.8,ivory);
  }
  for(let z=1820;z<2020;z+=18)tree(-119,z,8.5);
  return stats;
 },
 // From Signal Hill to Hung Hom. Long east-west streets meet the two sides
 // of the Centenary Garden, whose central pedestrian spine stays car-free.
 eastReserved(x,z,w=0,d=0){
  return x+w/2>300&&x-w/2<2570&&z-d/2<2060&&
   (z+d/2>1740||(x+w/2>1390&&z+d/2>900));
 },
 buildEast({world,landmark,bounds}){
  const stone=[.84,.05,0,0],tile=[.8,.09,0,6],glass=[.27,.42,0,1],metal=[.39,.52,0,0];
  const pale=[.66,.61,.5],white=[.72,.73,.69],blue=[.075,.19,.243],dark=[.033,.073,.086];
  const brick=[.425,.142,.073],jade=[.09,.255,.22],lawn=[.135,.29,.086],leaf=[.93,0,0,22];
  const asphalt=[.072,.082,.085],paving=[.402,.388,.341],yellow=[.8,.55,.075];
  const box=(x,y,z,w,h,d,c,m=stone)=>world.box(x,y,z,w,h,d,c,m);
  const pad=(x,z,w,d,c,y=8.34,m=stone)=>{
   const l=x-w/2,r=x+w/2,s=z-d/2,n=z+d/2;
   world.quad([l,y,s],[l,y,n],[r,y,n],[r,y,s],c,m);
  };
  const stats={blocks:0,trees:0,crossings:0};
  function grove(x,z,y=8.42,r=4.7){
   const k=Math.sin(x+z),h=5.2+k;
   box(x,y,z,.48,h,.48,[.175,.117,.072]);
   const ring=(j,t)=>[x+r*t*Math.cos(j*Math.PI/3),y+h+(t===1?1:-1.5),z+r*t*Math.sin(j*Math.PI/3)];
   for(let j=0;j<6;j++){
    world.quad(ring(j,.61),ring(j,1),ring(j+1,1),ring(j+1,.61),[.058,.129,.061],leaf);
    world.tri(ring(j,1),[x+k,y+h+3.9,z],ring(j+1,1),[.092+.03*k,.226+.045*k,.078],leaf);
   }
   stats.trees++;
  }
  function road(axis,start,end,width,alongX){
   const draw=(u,v,w,d,c,y)=>alongX?pad(u,axis+v,w,d,c,y):pad(axis+v,u,d,w,c,y);
   const mid=(start+end)/2,span=end-start;
   draw(mid,0,span,width+8,paving,8.24);
   draw(mid,0,span,width,asphalt,alongX?8.40:8.35);
   for(let u=start+8;u<end-3;u+=13)draw(u,0,6,.24,pale,8.47);
   for(const side of [-1,1])draw(mid,side*(width/2-.65),span,.19,yellow,8.45);
  }
  road(1755,275,2565,20,true);
  road(1950,275,2565,16,true);
  for(const x of [510,820,970,1199])road(x,1742,2060,x===820?24:12,false);
  road(1199,1395,1742,10,false);
  for(const x of [1425,1645,1785,2010,2205,2550])road(x,1080,x===1785||x===1645?1755:2060,x===1425||x===2205?24:14,false);
  road(1090,1405,2565,16,true);
  road(1190,1420,2215,18,true);
  road(1237,1400,1425,24,true);
  for(const z of [1395,1505,1625]){
   road(z,275,295,13,true);
   road(z,1415,1650,13,true);
   road(z,1780,2210,13,true);
  }
  for(const x of [820,1425,1645,1785,2010,2205]){
   for(const z of x===820?[1755,1950]:x===1645||x===1785?[1190,1395,1625,1755]:[1190,1395,1625,1755,1950]){
    for(const sign of [-1,1])for(let j=-3;j<=3;j++)pad(x+j*1.75,z+sign*14,1,4,yellow,8.69);
    stats.crossings++;
   }
  }
  // Planted promenade and stepped plaza between Salisbury Road and the sea.
  for(let x=1450;x<2560;x+=15){
   const a=this.shore(x),b=this.shore(x+15);
   world.quad([x,8.29,a],[x,8.29,1077],[x+15,8.29,1077],[x+15,8.29,b],paving,stone);
   if(x%30===10)grove(x,a+15,8.29);
  }
  // Raised retail base, setback wings, different window pitches and roof plant.
  function block(x,z,w,d,h,style){
   const wall=[pale,blue,[.535,.316,.205],jade,[.47,.52,.55],brick][style];
   const facade=style===1||style===3?glass:tile;
   const top=16+h,sw=w*(style%2?.73:.84),sd=d*(style===4?.54:.72);
   box(x,8.1,z,w,7.9,d,paving);
   bounds(x,z,w,7.9,d,8.1);
   box(x,9,z-d/2,w-3,4,.32,dark,metal);
   box(x,13,z-d/2-.48,w,.44,1.65,style===2?jade:white);
   box(x,16,z,sw,h,sd,wall,facade);
   if(h<=20)bounds(x,z,sw,h,sd,16);
   for(const sign of [-1,1]){
    if(style%2)box(x+sign*(sw/2-1),16,z,2,h+1,sd+2,pale);
    else box(x+sign*sw*.32,16,z-sd/2,sw*.18,h*.86,5,wall,facade);
   }
   if(style===1||style===3)for(let y=20;y<top;y+=8.4)
    box(x,y,z,sw+.8,.58,sd+.9,style===1?white:pale);
   box(x,top,z,sw+1,.82,sd+1,paving);
   box(x-sw*.16,top+.82,z,sw*.33,3+style,sd*.43,[.285,.3,.29]);
   box(x+sw*.24,top+.82,z-sd*.13,sw*.2,2.4,sd*.22,dark);
   stats.blocks++;
  }
  // Hotels frame the avenue of fountains. Lower office blocks face the park.
  for(const [x,z,w,d,h,s] of [
   [1529,1140,161,67,62,1],[1718,1140,96,67,34,4],[1899,1140,189,67,76,3],
   [2104,1140,155,67,55,0],[1540,1290,168,161,58,4],[1900,1290,185,159,69,1],
   [2102,1290,142,161,85,3],[1540,1450,166,82,39,2],[1904,1450,180,82,42,0],
   [2102,1450,149,82,67,1],[1540,1565,163,88,48,1],[1904,1565,184,88,54,3],
   [2102,1565,147,88,32,2],[1540,1690,169,88,34,0],[1901,1690,185,88,37,4],
   [2102,1690,146,88,51,2],[1317,1322,134,112,39,3],[1020,1320,62,116,31,0]
  ])block(x,z,w,d,h,s);
  for(let z=1215;z<1740;z+=25){
   if([1395,1505,1625].some(v=>Math.abs(v-z)<13))continue;
   for(const x of [1406,1657,1773,2000])grove(x,z,8.24,4);
  }
  // Centenary Garden: twin allées, circular fountains and reflecting channels.
  pad(1715,1470,120,534,paving,8.4);
  for(const side of [-1,1]){
   pad(1715+side*37,1470,32,530,lawn,8.42,leaf);
   for(let z=1216;z<1732;z+=16)grove(1715+side*(34+4*Math.sin(z)),z,8.43,5.7);
  }
  for(const z of [1270,1400,1530,1660]){
   for(let i=0;i<24;i++){
    const pt=(j,r,y)=>[1715+r*Math.cos(j*Math.PI/12),y,z+r*Math.sin(j*Math.PI/12)];
    world.tri([1715,9,z],pt(i+1,17,9),pt(i,17,9),[.06,.35,.38],metal);
    world.quad(pt(i,17,9),pt(i+1,17,9),pt(i+1,19,9),pt(i,19,9),white,stone);
   }
   box(1715,9,z,4,1.2,4,white);
   if(z<1660)box(1715,8.42,z+65,13,.33,92,[.052,.289,.315],metal);
  }
  landmark('市政局百週年紀念花園',[1715,16,1400],8);
  // Paired museums north of the garden. Ochre stepped galleries flank the
  // Science Museum's green-glass skylight and shared pedestrian square.
  pad(1720,1853,532,161,paving,8.37);
  const ochre=[.62,.364,.184];
  for(const [x,z,w,d,h,c] of [[1547,1848,171,122,20,ochre],[1516,1852,86,94,30,brick],
    [1589,1872,66,61,27,ochre],[1856,1850,191,135,18,pale],[1906,1855,77,106,27,white]]){
   box(x,8.37,z,w,h,d,c);
   if(h<=20)bounds(x,z,w,h,d,8.37);
   box(x,8.37+h,z,w+.6,.7,d+.6,white);
  }
  for(let x=1470;x<1625;x+=8)box(x,12,1786.5,3,12,1.4,[.28,.153,.067],metal);
  for(let x=1766;x<1948;x+=11)box(x,10,1782,8,12,1,blue,glass);
  for(const sign of [-1,1]){
   const x=1817+sign*40;
   const face=[[1817,47,1805],[1817,47,1895],[x,27,1895],[x,27,1805]];
   if(sign<0)face.reverse();
   world.quad(...face,jade,metal);
   for(let z=1805;z<=1895;z+=9)world.rod([1817,47,z],[x,27,z],.48,white,metal);
   for(let j=0;j<5;j++)bounds(1817+sign*(4+j*8),1850,8,20-4*j,90,27);
  }
  for(const z of [1805,1895])world.tri([1777,27,z],[1817,47,z],[1857,27,z],blue,metal);
  for(let z=1790;z<1930;z+=18)for(const x of [1650,1744])grove(x,z);
  landmark('香港歷史博物館',[1547,41,1848],31);
  landmark('香港科學館',[1817,48,1850],39);

  // The Coliseum's facade widens towards its roof. Horizontal gallery
  // bands and external ribs preserve the inverted pyramid from oblique views.
  pad(2378,1368,303,518,paving,8.3);
  box(2378,8.3,1375,98,9,98,dark,glass);
  bounds(2378,1375,98,9,98,8.3);
  for(let side=0;side<4;side++){
   const a=side*Math.PI/2,dx=Math.cos(a),dz=Math.sin(a);
   const pt=(u,v)=>[2378+(49+26*v)*(dx-u*dz),17.3+35*v,1375+(49+26*v)*(dz+u*dx)];
   for(let band=0;band<6;band++){
    const v=band/6,t=(band+1)/6;
    world.quad(pt(-1,v),pt(-1,t),pt(1,t),pt(1,v),band===2?dark:[.51,.497,.436],stone);
    if(side===0)bounds(2378,1375,98+52*t,35/6,98+52*t,17.3+35*v);
   }
   for(let j=-12;j<=12;j++)world.rod(pt(j/12,0),pt(j/12,1),.41,white,metal);
  }
  box(2378,52.3,1375,152,1.8,152,white);
  box(2378,54.1,1375,141,.65,141,[.265,.298,.31]);
  for(let i=-5;i<=5;i++)box(2378+i*12,54.75,1375,.65,.34,138,pale);
  landmark('香港體育館 · 紅館',[2378,56,1375],47);
  for(let z=1125;z<1570;z+=20)for(const x of [2244,2508])grove(x,z,8.3);
  // Hung Hom rail concourse and parallel curved roof bays.
  box(2380,8.2,1660,270,14,142,blue,glass);
  bounds(2380,1660,270,14,142,8.2);
  for(let i=0;i<6;i++){
   const x=2245+45*i;
   const arch=(j,z)=>[x+j*4.5,22.2+9*Math.sin(j*Math.PI/10),z];
   for(let j=0;j<10;j++)world.quad(arch(j,1588),arch(j,1732),arch(j+1,1732),arch(j+1,1588),j===4?blue:white,metal);
   bounds(x+22.5,1660,45,9,142,22.2);
  }
  landmark('紅磡站',[2380,33,1660],23);
  // Red brick campus courtyards and raised footbridge to the concourse.
  for(const [x,z,w,d,h] of [[2100,1810,140,53,43],[2061,1888,62,86,26],[2152,1890,40,74,63],
    [2280,1852,90,144,39],[2430,1815,159,61,28],[2490,1898,65,74,51]])block(x,z,w,d,h,5);
  for(let i=0;i<2;i++){
   const y=15+i*4;
   box(2326,y,1755,9,.48,83,i?white:paving);
   if(!i)bounds(2326,1755,9,4.48,83,y);
  }
  // Extend the compact Nathan Road blocks inland instead of returning
  // immediately to free-standing office boxes and empty paving.
  for(const [l,r] of [[302,496],[524,800],[840,956],[984,1185],[1212,1404]]){
   let i=0;
   for(let x=l;x<r-26;i++){
    const w=Math.min(r-x,34+(i*13+l)%26);
    block(x+w/2,1813,w-2,75,22+(i*17+l)%49,(i+l)%6);
    block(x+w/2,1897,w-3,70,19+(i*23+l)%39,(i+2)%6);
    x+=w;
   }
  }
  for(let x=308;x<2520;x+=74){
   if([510,820,970,1199,1425,2010,2205,2550].some(v=>Math.abs(v-x-29)<44))continue;
   block(x+29,2009,58,74,27+(x%63),Math.floor(x/74)%6);
  }
  // A belt of slender apartment wings backs the older streets. Leave a
  // planted setback before the first terrain strip, outside the road grid.
  road(2540,350,4390,18,true);
  for(let i=0;i<32;i++){
   const x=422+i*124,z=2622+22*Math.sin(i*3.73);
   const h=3.15*(19+(i*17)%24),c=[pale,[.47,.55,.5],[.58,.42,.34],white][i%4];
   const res=[.81,.09,0,7];
   pad(x,2660,122,196,lawn,8.19,leaf);
   box(x,8.19,z,95,8,66,paving);
   bounds(x,z,95,8,66,8.19);
   for(const side of [-1,1]){
    const tx=x+side*25,top=h+side*(i%4)*3.15;
    box(tx,16.19,z,29,top,33,c,res);
    box(tx,16.19,z-16,17,top,8,[.285,.36,.37],res);
    box(tx,16.19+top,z,15,4.2,18,paving);
   }
   for(let j=0;j<5;j++)grove(x-45+j*22,2712+12*Math.sin(i+j),8.19,7);
  }
  return stats;
 },
 reserved(x,z,w=0,d=0){
  return this.eastReserved(x,z,w,d)||this.westReserved(x,z,w,d)||this.basinReserved(x,z,w,d)||
   x+w/2>80&&x-w/2<1450&&z+d/2>900&&z-d/2<1770;
 },
 // Shared by the seawall, foam shader and bilingual flight labels.
 coast:[[-1980,930+80*Math.sin(-1980*.0008+.5)],[-1890,1050],[-1830,825],[-1725,766],
  [-1485,765],[-1050,819],[-795,883],[-690,945],[-630,1140],[-570,1395],[-390,1620],
  [-195,1770],[-60,1785],[0,1725],[45,1275],[75,1240],[180,1120],[300,1080],
  [420,985],[540,930],[700,930],[820,950],[980,950],[1100,925],[1270,955],[1450,1020],[1600,1005]],
 shore(x){
  const pts=this.coast;
  if(x<pts[0][0]||x>pts.at(-1)[0])return 930+80*Math.sin(x*.0008+.5);
  for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){
   const [ax,az]=pts[i-1],[bx,bz]=pts[i];
   return az+(bz-az)*(x-ax)/(bx-ax);
  }
 },
 build({world:world,northshore,landmark:label,bounds:solid}){
 // Each landmark uses an explicit metre-like local scale around its footprint centre.
 let origin=[0,8.4,0],scale=[1,1,1],offset=[0,0,0];
 const point=p=>p.map((v,i)=>origin[i]+(v-origin[i])*scale[i]+offset[i]);
 const setScale=(x,z,sx,sy,sz)=>{origin=[x,8.4,z];scale=[sx,sy,sz];offset=[0,0,0];};
 const b={box(x,y,z,w,h,d,c,m){let p=point([x,y,z]);world.box(...p,w*scale[0],h*scale[1],d*scale[2],c,m)},
 rod(a,c,r,col,m){world.rod(point(a),point(c),r*Math.min(...scale),col,m)},
 tri(a,c,d,col,m){world.tri(point(a),point(c),point(d),col,m)},
 quad(a,c,d,e,col,m){world.quad(point(a),point(c),point(d),point(e),col,m)}};
 const bounds=(x,z,w,h,d,y=7)=>{let p=point([x,y,z]);solid(p[0],p[2],w*scale[0],h*scale[1],d*scale[2],p[1]);};
 const landmark=(name,p,h)=>label(name,point(p),h*scale[1]);
 const stone=[.48,.39,.32],pink=[.49,.36,.29],brick=[.37,.16,.10],dark=[.065,.09,.095],metal=[.36,.4,.38];
 const masonry=[.82,.06,0,0],steel=[.38,.65,0,0],glass=[.23,.08,0,1],paving=[.88,.03,0,18];
 const box=(x,y,z,w,h,d,c=stone,m=masonry)=>b.box(x,y,z,w,h,d,c,m);
 const rod=(a,c,r=.10,color=metal)=>b.rod(a,c,r,color,steel);
 const stats={clockFaces:0,roofStrips:0,railPosts:0,benches:0,palms:0,landmarks:15};
 function disc(x,y,z,r,c,vertical=false){for(let i=0;i<32;i++){let a=i*Math.PI/16,t=(i+1)*Math.PI/16;let pt=q=>vertical?[x+Math.cos(q)*r,y+Math.sin(q)*r,z]:[x+Math.cos(q)*r,y,z+Math.sin(q)*r];b.tri([x,y,z],pt(t),pt(a),c,masonry);}}
 function palm(x,z){rod([x,8.5,z],[x+.35,16.5,z],.20,[.26,.20,.13]);for(let j=0;j<8;j++){let a=j*Math.PI/4;let tip=[x+Math.cos(a)*3.4,15.2,z+Math.sin(a)*3.4];b.tri([x+.35,16.5,z],[tip[0]+.7,tip[1],tip[2]], [tip[0]-.7,tip[1]-.2,tip[2]],[.10,.19,.10],masonry);}stats.palms++;}
 // Continuous public waterfront and paired handrails follow the existing north bank.
 // Sample the same seawall curve at both ends of each paving bay.
 for(let x=280;x<1450;x+=10){
  const z=northshore(x),next=northshore(x+10);
  for(const [near,far,c] of [[.35,2,[.60,.54,.44]],[2,13,[.43,.39,.34]],[13,19,[.50,.46,.39]]]){
   b.quad([x,8.31,z+near],[x,8.31,z+far],[x+10,8.31,next+far],[x+10,8.31,next+near],c,paving);
  }
  // Two crossed blades give slender posts a readable profile in both directions.
  for(let dx=0;dx<10;dx+=2.5){
   const px=x+dx,pz=northshore(px)+2;
   b.quad([px-.09,8.3,pz],[px-.09,9.6,pz],[px+.09,9.6,pz],[px+.09,8.3,pz],metal,steel);
   b.quad([px,8.3,pz-.09],[px,8.3,pz+.09],[px,9.6,pz+.09],[px,9.6,pz-.09],metal,steel);
   stats.railPosts++;
  }
  for(const y of [8.9,9.6])b.quad([x,y,z+2],[x,y+.12,z+2],[x+10,y+.12,next+2],[x+10,y,next+2],metal,steel);
  if(x%90===10){box(x+4,8.4,z+12,2,.45,.6,[.24,.15,.085]);box(x+4,8.85,z+12.3,2,.4,.10,[.24,.15,.085]);stats.benches++;palm(x+7,northshore(x+7)+15);}
 }
 // Star Ferry: piled landing, two levels, open bays and green pitched roofs.
 const px=345,pz=northshore(px)-30;setScale(px,pz,.55,.70,.72);
 box(px,6.2,pz,67,2,154,[.24,.25,.22]);bounds(px,pz,67,2,154,6.2);
 for(let x=px-28;x<=px+28;x+=14)for(let z=pz-66;z<=pz+66;z+=22){box(x,0,z,1.4,6.2,1.4,[.16,.18,.17]);box(x,8.2,z,.6,9,.6,stone);}
 for(let y of [8.2,12.4]){box(px,y,pz,62,.45,146);for(let z=pz-60;z<pz+70;z+=20)box(px,y+.5,z,59,.8,.25,metal,steel);}
 for(let side of [-1,1]){let pts=[[px,19,pz-75],[px+side*35,16,pz-75],[px+side*35,16,pz+75],[px,19,pz+75]];if(side>0)pts.reverse();b.quad(...pts,[.10,.23,.17],masonry);}
 bounds(px,pz,70,3,150,16);box(px,17.2,pz+30,16,5,22,[.16,.27,.21]);
 landmark('尖沙咀天星碼頭',[px,23,pz],18);
 // Red-brick Clock Tower: a square shaft, granite bands and four clock faces.
 const tx=452,tz=1080;setScale(tx,tz,.65,1,.65);offset=[-20,0,-75];bounds(tx,tz,15,36.6,15,8.4);
 box(tx,8.4,tz,15,28,15,brick);box(tx,8.4,tz,18,1.2,18);box(tx,34.4,tz,17,1.4,17);
 box(tx,36,tz,14,9,14,brick);box(tx,44,tz,17,1,17);box(tx,45,tz,11,5,11,stone);
 for(let y=12;y<34;y+=4)for(let sign of [-1,1]){box(tx+sign*7.55,y,tz,.12,.35,15);box(tx,y,tz+sign*7.55,15,.35,.12);}
 for(let side=0;side<4;side++){
  let a=side*Math.PI/2,normal=[Math.sin(a),0,Math.cos(a)],right=[Math.cos(a),0,-Math.sin(a)];
  let point=(u,v)=>[tx+normal[0]*7.12+right[0]*u,40+v,tz+normal[2]*7.12+right[2]*u];
  for(let j=0;j<32;j++){let q=j*Math.PI/16,r=(j+1)*Math.PI/16;b.tri(point(0,0),point(Math.cos(q)*2.35,Math.sin(q)*2.35),point(Math.cos(r)*2.35,Math.sin(r)*2.35),[.78,.73,.58],masonry);}
  rod(point(0,0),point(-.7,1.1),.10,dark);rod(point(0,0),point(1.65,.2),.08,dark);stats.clockFaces++;
 }
 // Octagonal belfry columns and copper dome, separate from the square shaft.
 for(let j=0;j<8;j++){let a=j*Math.PI/4;rod([tx+Math.cos(a)*4.4,45,tz+Math.sin(a)*4.4],[tx+Math.cos(a)*4.4,49.8,tz+Math.sin(a)*4.4],.3,stone);}
 for(let j=0;j<24;j++){let a=j*Math.PI/12,c=(j+1)*Math.PI/12;b.tri([tx,52.4,tz],[tx+Math.cos(a)*6,49.7,tz+Math.sin(a)*6],[tx+Math.cos(c)*6,49.7,tz+Math.sin(c)*6],[.14,.23,.17],masonry);}
 rod([tx,52.4,tz],[tx,59.4,tz],.12);landmark('尖沙咀鐘樓',[tx,60,tz],44);
 setScale(652,1190,.85,.78,.85);offset=[-72,0,-115];
 // Concave roof between two raised ends. The front wall bends inland
 // over a recessed arcade instead of spanning the plaza with a solid plinth.
 const section = u => {
  const end = Math.abs(2*u-1);
  return {x:533+232*u, y:28+28*end*end, front:1122+38*(1-end*end)};
 };
 box(649,8.16,1187,235,.25,145,stone,paving);
 box(649,8.4,1209,232,12,96,[.31,.28,.26]);
 for(let i=0;i<48;i++){
  const a=section(i/48), c=section((i+1)/48);
  const fascia=[.56,.39,.33], roof=[.39,.33,.30];
  b.quad([a.x,a.y,a.front],[a.x,a.y,1258],[c.x,c.y,1258],[c.x,c.y,c.front],roof,masonry);
  b.quad([a.x,20.4,a.front],[a.x,a.y,a.front],[c.x,c.y,c.front],[c.x,20.4,c.front],fascia,masonry);
  b.quad([c.x,20.4,1258],[c.x,c.y,1258],[a.x,a.y,1258],[a.x,20.4,1258],fascia,masonry);
  rod([a.x,a.y+.12,a.front],[c.x,c.y+.12,c.front],.25,stone);
  if(i%3===0){
   rod([a.x,8.4,a.front+1],[c.x,20.4,c.front],.64,fascia);
   rod([a.x,a.y+.15,a.front],[a.x,a.y+.15,1258],.075,stone);
  }
  const front=Math.min(a.front,c.front);
  bounds((a.x+c.x)/2,(1258+front)/2,c.x-a.x,Math.max(a.y,c.y)-20.4,1258-front,20.4);
  stats.roofStrips++;
 }
 for(const u of [0,1]){
  const {x,y,front}=section(u);
  const cap=[[x,20.4,front],[x,y,front],[x,y,1258],[x,20.4,1258]];
  if(!u)cap.reverse();
  b.quad(...cap,pink,masonry);
 }
 setScale(0,0,1,1,1);
 // Compact civic forecourt: pale paving, reflecting pool and palm-lined paths.
 box(520,8.15,982,180,.25,65,[.46,.40,.32],paving);
 box(457,8.45,1008,10,.28,45);box(457,8.74,1008,8,.05,42,[.08,.17,.16],[.2,.1,0,4]);
 for(let x=480;x<650;x+=20){
  palm(x,994);
  box(x,8.5,994,4,.42,3,stone);
  box(x,8.94,994,3.5,.15,2.5,[.13,.21,.11]);
 }
 for(let x=442;x<=490;x+=12){
  rod([x,8.4,1038],[x,13.1,1038],.12);
  box(x,13.1,1038,.85,.46,.85,[.72,.65,.46]);
 }
 landmark('香港文化中心',[580,49,1075],40);
 setScale(900,1100,.82,1,.85);offset=[-105,0,-80];
 // Hong Kong Museum of Art: low horizontal volumes, recessed glazing and pale fins.
 box(900,8.4,1100,157,27,87,[.46,.43,.36]);box(900,12,1055.8,144,17,.4,[.08,.14,.16],glass);
 for(let x=827;x<=973;x+=9)box(x,12,1055.3,.65,21,1.2,[.55,.52,.44]);
 box(900,35.4,1100,160,1.3,91,[.58,.54,.45]);landmark('香港藝術館',[900,38,1100],29);
 // Space Museum's recognisable hemisphere, with normals from the mesh triangles.
 const sx=922,sz=1288,r=28;setScale(sx,sz,.68,.68,.68);offset=[-115,0,-166];
 box(sx,8.4,sz,66,5,67,[.48,.44,.37]);
 for(let j=0;j<12;j++)for(let k=0;k<32;k++){
  let pt=(a,t)=>[sx+r*Math.cos(a)*Math.sin(t),13.4+r*Math.cos(t),sz+r*Math.sin(a)*Math.sin(t)];
  let a=k*Math.PI/16,c=(k+1)*Math.PI/16,t=j*Math.PI/24,u=(j+1)*Math.PI/24;
  if(j===0)b.tri(pt(a,t),pt(c,u),pt(a,u),[.66,.61,.49],masonry);
  else b.quad(pt(a,t),pt(c,t),pt(c,u),pt(a,u),[.66,.61,.49],masonry);
 }
 bounds(sx,sz,56,28,56,13.4);landmark('香港太空館',[sx,43,sz],33);
 setScale(0,0,1,1,1);
 // Salisbury Road sits immediately behind the museums, rising gently to the east.
 for(let x=300;x<1400;x+=20){let z=1210+(x-300)*.025;box(x+10,8.2,z,20,.15,24,[.065,.07,.07]);
  for(let side of [-1,1])box(x+10,8.3,z+side*15,20,.2,6,[.34,.32,.28],paving);
  box(x+10,8.38,z,7,.02,.18,[.7,.65,.5]);
 }
 // Star Ferry transport interchange, covered islands and marked bus bays.
 box(350,8.16,1150,120,.2,96,[.065,.07,.07]);
 for(let x of [315,345,375]){box(x,8.4,1150,3,.35,68,[.39,.38,.33]);for(let z=1120;z<1185;z+=12){box(x,8.75,z,.18,3,.18,metal);box(x,11.75,z,5,.2,12,[.23,.27,.25]);}}
 // Salisbury Garden fills the space between the museum and Victoria Dockside.
 box(962,8.2,1100,120,.25,155,[.13,.22,.12]);
 for(let z of [1055,1110,1165])box(962,8.48,z,120,.06,4,[.43,.39,.31],paving);
 for(let x of [920,950,980,1010])for(let z of [1080,1140])palm(x,z);
 setScale(620,1480,1,1,1);offset=[125,0,-182];
 // Peninsula: seven-storey historic wings surround the arrival court; rear tower is distinct.
 const cream=[.61,.53,.40],trim=[.71,.65,.52],window=[.045,.09,.11];
 box(620,8.4,1510,126,27,35,cream);
 for(let x of [572,668])box(x,8.4,1470,30,27,80,cream);
 box(620,8.43,1460,66,.15,66,[.19,.19,.17],paving);
 box(620,12.5,1487,32,.8,12,[.13,.22,.17]);
 for(let x of [607,633])box(x,8.4,1483,.55,4.1,.55,trim);
 function facade(x0,x1,z,y0,rows,step=4){
  for(let row=0;row<rows;row++)for(let x=x0;x<=x1;x+=step){let y=y0+row*3.55;
   box(x,y,z,1.45,2.1,.15,window);box(x,y-.18,z-.12,1.9,.18,.35,trim);
  }
 }
 facade(560,584,1429.9,10.2,7);facade(656,680,1429.9,10.2,7);facade(563,677,1492.4,10.2,7);
 for(let y of [12.2,19.3,26.4,33.5]){box(620,y,1492,126,.25,.5,trim);for(let x of [572,668])box(x,y,1429.7,31,.25,.6,trim);}
 for(let x of [572,668]){box(x,35.4,1470,32,1,82,trim);box(x,36.4,1470,27,2.5,76,[.22,.24,.20]);}
 box(620,35.4,1510,128,1,37,trim);
 box(620,35.4,1510,47,82,33,cream);box(620,117.4,1510,43,6,31,trim);
 facade(599,641,1493.3,38,22,4.2);
 for(let y=39;y<117;y+=3.55)box(620,y,1493,47,.15,.4,trim);
 for(let x of [598,642])box(x,35.4,1510,2,82,34,trim);
 box(620,123.4,1510,49,.7,35,[.23,.25,.23]);
 for(let x of [608,632]){disc(x,124.15,1510,8,[.53,.52,.42]);box(x,124.18,1510,6,.025,.6,trim);for(let dx of [-2.7,2.7])box(x+dx,124.18,1510,.6,.025,6,trim);}
 landmark('半島酒店',[620,127,1510],116);
 setScale(1205,1138,.8,1,.85);offset=[-20,0,-75];
 // K11 MUSEA: stepped limestone waterfront podium, bronze bays and planted terraces.
 const kx=1205,kz=1138,limestone=[.49,.41,.29],bronze=[.25,.19,.11],leaf=[.095,.18,.085];
 box(kx,8.4,kz,290,24,140,limestone);
 box(kx-15,32.4,kz+13,235,12,112,limestone);
 box(kx-25,44.4,kz+27,178,7,80,limestone);
 for(let x=1068;x<1345;x+=12){
  box(x,12,1067.8,8,16,.3,window,glass);
  for(let dx of [-4.4,4.4])box(x+dx,11.7,1067.2,.5,18,.7,bronze,steel);
  box(x,29.7,1067.3,10,.7,1.4,limestone);
  for(let y of [18,24])box(x,y,1067.1,8,.25,.35,bronze,steel);
 }
 for(let tier of [[1205,32.5,1069,286],[1190,44.5,1094,231],[1180,51.5,1125,174]]){
  let [x,y,z,w]=tier;box(x,y,z,w,.55,3.2,limestone);box(x,y+.55,z,w,1.3,2.5,leaf);
 }
 for(let x of [1070,1142,1298,1340])for(let y=13;y<31;y+=3){box(x,y,1066.7,3.5,2.6,.65,leaf);}
 // Recessed circular facade openings are rings with dark inset discs.
 for(let x of [1110,1190,1270]){disc(x,38.5,1094.7,3.3,window,true);for(let j=0;j<24;j++){let a=j*Math.PI/12,c=(j+1)*Math.PI/12;rod([x+3.5*Math.cos(a),38.5+3.5*Math.sin(a),1094.4],[x+3.5*Math.cos(c),38.5+3.5*Math.sin(c),1094.4],.22,bronze);}}
 box(1205,8.45,1045,290,.2,32,[.35,.31,.25],paving);
 for(let x=1070;x<1350;x+=35){box(x,8.6,1048,7,.6,3,limestone);box(x,9.2,1048,6.5,.7,2.5,leaf);}
 landmark('K11 MUSEA',[1205,55,1138],43);
 setScale(0,0,1,1,1);
 // Paved forecourt between the retail frontage and the Avenue of Stars.
 // The promenade widens toward the centre, narrowing again near the tower.
 for(let x=1070;x<1300;x+=10){
  const edge=side=>northshore(side)+19;
  const bed=side=>edge(side)+7+4*Math.sin((side-1070)/230*Math.PI);
  const ribbon=(near,far,y,c)=>b.quad([x,y,near(x)],[x,y,far(x)],
    [x+10,y,far(x+10)],[x+10,y,near(x+10)],c,paving);
  ribbon(edge,()=>1002,8.29,[.49,.45,.38]);
  if((x-1070)%50<30)ribbon(bed,u=>bed(u)+3.5,8.36,[.19,.27,.14]);
 }
 // Victoria Dockside: separate volumes and a clear slot of sky between them.
 // Dimensions are interpreted to fit the harbour model.
 const pierStone=[.51,.45,.36],towerGlass=[.14,.23,.24],towerSkin=[.29,.34,0,6];
 function docksideTier(x,z,y,w,d,h){
  box(x,y,z,w,h,d,towerGlass,towerSkin);
  bounds(x,z,w,h,d,y);
  for(let dx=-w/2+2;dx<w/2;dx+=6){
   const f=z-d/2-.15;
   b.quad([x+dx,y,f],[x+dx,y+h,f],[x+dx+1.45,y+h,f],[x+dx+1.45,y,f],pierStone,masonry);
  }
  for(let dz=-d/2+2;dz<d/2;dz+=6){
   const side=x+w/2+.15;
   b.quad([side,y,z+dz],[side,y+h,z+dz],[side,y+h,z+dz+1.4],[side,y,z+dz+1.4],pierStone,masonry);
  }
  box(x,y+h,z,w+1,.6,d+1,pierStone);
 }
 for(const x of [1298,1320,1342,1364])for(const z of [1064,1097]){
  box(x,8.35,z,4,12,5,pierStone);bounds(x,z,4,12,5,8.35);
 }
 docksideTier(1331,1081,20.35,76,46,119);
 docksideTier(1336,1084,139.95,66,40,56);
 docksideTier(1342,1086,196.55,54,36,42);
 landmark('香港瑰麗酒店',[1342,242,1086],230);
 // K11 ARTUS steps back above the west part of the retail podium.
 for(let tier=0;tier<4;tier++){
  const x=1126+2*tier,z=1087+2*tier,y=51.4+tier*11,w=85-tier*7,d=46-tier*4;
  box(x,y,z,w,11,d,[.28,.29,.24],towerSkin);bounds(x,z,w,11,d,y);
  for(let floor=0;floor<3;floor++)box(x,y+floor*3.55,z-1,w+3,.65,d+4,pierStone);
  box(x,y+10.2,z-d/2,w,1,2,leaf);
 }
 landmark('K11 ARTUS',[1132,98,1093],87);
 // Signal Hill rises behind Salisbury Road. One height function drives the
 // tessellated ground, collision samples and the tree roots.
 const hillX=1147,hillZ=1312;
 function signalGround(x,z){
  const dx=(x-hillX)/86,dz=(z-hillZ)/62,r=dx*dx+dz*dz;
  return 8.08+31*Math.max(0,1-r)**1.4;
 }
 for(let x=hillX-90;x<hillX+90;x+=10)for(let z=hillZ-65;z<hillZ+65;z+=10){
  const corners=[[x,z],[x,z+10],[x+10,z+10],[x+10,z]].map(([u,v])=>[u,signalGround(u,v),v]);
  const height=signalGround(x+5,z+5)-8.08;
  if(height<.01&&corners.every(p=>p[1]<=8.08))continue;
  b.quad(...corners,height>9?[.11,.24,.093]:[.19,.31,.125],[.94,0,0,22]);
  if(height>.1)bounds(x+5,z+5,10,height,10,8.08);
 }
 for(let j=0;j<54;j++){
  const a=j*2.4,r=.30+.65*Math.sqrt(j/54),x=hillX+81*r*Math.cos(a),z=hillZ+57*r*Math.sin(a);
  const y=signalGround(x,z),radius=4.6+j%4;
  const canopy=[.06,.15+j%5*.018,.061],forest=[.94,0,0,22];
  for(let k=0;k<6;k++){
   const edge=(n,t)=>[x+t*radius*Math.cos(n*Math.PI/3+a),y+(t===1?5:2),z+t*radius*Math.sin(n*Math.PI/3+a)];
   b.quad(edge(k,.63),edge(k,1),edge(k+1,1),edge(k+1,.63),canopy,forest);
   b.tri(edge(k,1),[x+1,y+7.4,z],edge(k+1,1),canopy,forest);
  }
 }
 const summit=signalGround(hillX,hillZ);
 box(hillX,summit-.5,hillZ,18,.75,16,[.56,.50,.40],paving);
 box(hillX,summit,hillZ,6.8,16,6.8,brick);
 for(const h of [4,9,14,16])box(hillX,summit+h,hillZ,7.5,.6,7.5,pierStone);
 for(const h of [3,8,12])box(hillX,summit+h,hillZ-3.46,1.55,2.1,.15,dark);
 box(hillX,summit+16.6,hillZ,5.4,2.6,5.4,brick);
 rod([hillX,summit+19,hillZ],[hillX,summit+22,hillZ],.12,metal);
 bounds(hillX,hillZ,7,19,7,summit);
 landmark('訊號山訊號塔',[hillX,summit+22,hillZ],19);
 // Missing built edges: Regent on the waterfront, Sheraton/ YMCA north of Salisbury Road.
 function block(x,z,w,d,h,c){box(x,8.4,z,w,h,d,c,[.75,.08,0,6]);box(x,8.4+h,z,w+1,1,d+1,stone);}
 block(1030,1015,82,58,53,[.40,.34,.26]);
 block(900,1308,100,98,67,[.38,.32,.25]);
 block(585,1290,100,72,58,[.49,.43,.32]);
 // 1881 Heritage, adapted to the game's Canton Road plot. The former
 // Marine Police HQ sits above the retail court, looking south over its verandahs.
 const render=[.70,.63,.48], roofTile=[.19,.20,.19], terrace=[.50,.44,.34];
 function hippedRoof(cx,z,y,w,d,rise){
  const l=cx-w/2,r=cx+w/2,f=z-d/2,k=z+d/2;
  const a=[l+d/2,y+rise,z],c=[r-d/2,y+rise,z];
  b.quad([l,y,f],a,c,[r,y,f],roofTile,masonry);
  b.quad([r,y,k],c,a,[l,y,k],roofTile,masonry);
  b.tri([l,y,k],a,[l,y,f],roofTile,masonry);
  b.tri([r,y,f],c,[r,y,k],roofTile,masonry);
 }
 box(440,8.25,1280,130,.3,95,terrace,paving);
 box(440,8.55,1300,122,7,53,terrace);
 bounds(440,1300,122,7,53,8.55);
 for(let i=0;i<9;i++)box(440,8.55,1257+i*1.94,21,(i+1)*7/9,2,render);
 box(440,15.55,1303,84,12.6,18,render);
 bounds(440,1303,84,16.8,24,15.55);
 hippedRoof(440,1300,28.15,88,27,4.2);
 // Open double verandah. A segmented arch leaves a genuine gap in each bay.
 for(const floor of [15.55,21.85]){
  box(440,floor,1291,85,.45,6,render);
  for(let bay=0;bay<12;bay++){
   const x=398+bay*7,front=1288;
   box(x+.35,floor,front,.7,6.3,.8,render);
   b.quad([x+2.1,floor+.6,1293.95],[x+2.1,floor+4.6,1293.95],
     [x+4.9,floor+4.6,1293.95],[x+4.9,floor+.6,1293.95],[.16,.23,.18],masonry);
   for(let j=0;j<4;j++){
    const edge=n=>[x+3.65-3*Math.cos(n*Math.PI/4),floor+3.8+1.7*Math.sin(n*Math.PI/4),front];
    const a=edge(j),c=edge(j+1);
    b.quad(a,[a[0],floor+6.3,front],[c[0],floor+6.3,front],c,render,masonry);
   }
  }
  box(482,floor,1288,.7,6.3,.8,render);
 }
 box(480,15.55,1281,32,5,11,[.45,.29,.21]);
 hippedRoof(480,1281,20.55,34,13,2.8);
 // The round time-ball tower on its own raised terrace near the street corner.
 function drum(x,z,y,r0,r1,h,colour){
  for(let i=0;i<16;i++){
   const ring=(j,r,level)=>[x+r*Math.cos(j*Math.PI/8),level,z+r*Math.sin(j*Math.PI/8)];
   b.quad(ring(i,r0,y),ring(i,r1,y+h),ring(i+1,r1,y+h),ring(i+1,r0,y),colour,masonry);
  }
 }
 drum(394,1261,8.55,15,15,5,terrace);disc(394,13.55,1261,15,terrace);
 drum(394,1261,13.55,5.2,5.2,8.4,render);
 drum(394,1261,21.95,6,1,3.8,roofTile);
 rod([394,25.7,1261],[394,33,1261],.24,dark);
 drum(394,1261,28.5,.35,1.35,1,dark);drum(394,1261,29.5,1.35,.35,1,dark);
 bounds(394,1261,10,17,10,8.55);
 landmark('1881 Heritage · 前水警總部',[440,34,1300],26);
 // The strip immediately north of the hotels: narrower side streets flank Nathan Road.
 const avenueX=820;
 const asphalt=[.065,.069,.071], kerb=[.41,.38,.34];
 const roads=[[510,14],[avenueX,24],[970,13]];
 const junctions=[1395,1505,1625];
 for(const [x,width] of roads){
  box(x,8.2,1496,width,.16,538,asphalt);
  for(const side of [-1,1])box(x+side*(width/2+2),8.38,1496,4,.16,538,kerb,paving);
 }
 for(const z of junctions){
  box(855,8.56,z,1120,.08,13,asphalt);
  for(const side of [-1,1]){
   const y=z+side*12;
   for(let lane=-9;lane<=9;lane+=3)box(avenueX+lane,8.46,y,1.3,.03,3,[.76,.64,.29]);
  }
 }
 for(let z=1248;z<1760;z+=14){
  if(junctions.some(j=>Math.abs(j-z)<18))continue;
  box(avenueX,8.39,z,.18,.025,5,[.68,.62,.48]);
 }
 // Parcel groups share party walls and shop podiums. The short access lanes
 // and different rooflines remain visible from a low pass over the waterfront.
 const lots=[[310,491],[528,800],[841,950],[990,1190],[1207,1390]];
 const walls=[[.66,.51,.35],[.36,.50,.43],[.60,.38,.30],[.38,.48,.58],[.65,.61,.49],[.55,.42,.46]];
 let parcel=0;
 for(const [south,north] of [[1410,1490],[1520,1608],[1640,1740]]){
  for(const [west,east] of lots){
   const depth=north-south,mid=(south+north)/2;
   box((west+east)/2,8.42,mid,east-west,.25,depth,kerb,paving);
   let left=west+3;
   while(left<east-15){
    const width=Math.min(east-3-left,[28,43,35,53,32][parcel%5]);
    const x=left+width/2, base=14, tall=parcel%7===2;
    const inset=tall?6:1.5, buildingDepth=depth-12-(parcel%3)*4;
    const height=tall?71+(parcel%4)*9:21+(parcel*11%31);
    const colour=walls[(parcel+Math.floor(parcel/5))%walls.length];
    box(x,8.67,mid,width,base-8.67,depth-6,colour,masonry);
    const upperWidth=width-2*inset, facadeMat=[.76,.08,0,6];
    const stepped=tall||parcel%5===0, lowerHeight=stepped?height*.71:height;
    box(x,base,mid+1,upperWidth,lowerHeight,buildingDepth,colour,facadeMat);
    bounds(x,mid+1,upperWidth,lowerHeight,buildingDepth,base);
    if(stepped){
     const setback=Math.min(5,upperWidth*.2),sign=parcel%2?1:-1;
     box(x+sign*setback/2,base+lowerHeight,mid+4,upperWidth-setback,height-lowerHeight,buildingDepth-8,colour,facadeMat);
     bounds(x+sign*setback/2,mid+4,upperWidth-setback,height-lowerHeight,buildingDepth-8,base+lowerHeight);
    }
    const front=south+2.95;
    b.quad([left+1,9,front],[left+1,12.5,front],[left+width-1,12.5,front],[left+width-1,9,front],
      [.09,.14,.15],[.29,.18,0,0]);
    box(x,12.6,front-.4,width-1,.45,1.4,parcel%3===0?[.20,.32,.25]:stone);
    if(parcel%3===0)box(x,base+height,mid+5,width*.46,3.2,buildingDepth*.32,stone);
    left+=width+1;parcel++;
   }
  }
 }
  // V59: Harbour City is a connected north/south spine with a westward Ocean Terminal.
 // Dimensions are authored estimates from official layout diagrams, not surveyed footprints.
 setScale(0,0,1,1,1);
 const hcStone=[.49,.46,.39],hcGlass=[.07,.14,.18],hcMetal=[.44,.48,.48];
 function hcMass(x,z,w,d,h){box(x,8.4,z,w,h,d,hcStone,masonry);bounds(x,z,w,h,d,8.4);}
 function ribbon(x,z,w,y){box(x,y,z,w,2.7,.25,hcGlass,glass);box(x,y+2.7,z,w,.22,.6,hcMetal,steel);}
 // Glazing stops short of corners, leaving stone piers visible at oblique angles.
 function floorBands(x,z,width,depth,first,top,pitch,tint){
  const pane=[.24,.24,0,0];
  for(const [nx,nz] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const span=(nx?depth:width)-3;
   const faceX=x+nx*(width/2+.06),faceZ=z+nz*(depth/2+.06);
   const bays=Math.ceil(span/24);
   for(let y=first;y+2.25<top;y+=pitch){
    for(let bay=0;bay<bays;bay++){
     const left=span*(bay/bays-.5)+.22,right=span*((bay+1)/bays-.5)-.22;
     const at=(u,h)=>[faceX+nz*u,h,faceZ-nx*u];
     b.quad(at(left,y),at(right,y),at(right,y+2.25),at(left,y+2.25),tint,pane);
    }
   }
  }
 }
 // Seaward terminal deck connects to the landward shopping spine, leaving water below.
 box(-35,5,1165,520,3.4,100,[.22,.25,.25]);bounds(-35,1165,520,3.4,100,5);
 for(let x=-275;x<220;x+=24)for(let z of [1123,1207])box(x,-1,z,1.8,6,1.8,[.16,.19,.18]);
 hcMass(-5,1165,440,80,15);
 for(let y of [10,15,20])for(let z of [1124.7,1205.3])ribbon(-5,z,438,y);
 // Recessed boarding doors, brows and rubber fenders break up the quay elevation.
 for(const x of [-173,-92,-11,70,151]){
  box(x,8.5,1124.4,7.6,4.6,.6,[.085,.12,.12]);
  box(x,13.1,1123.7,10,.38,2.6,hcStone);
  for(const dx of [-7,7])box(x+dx,1.4,1114.85,.85,5.6,1,[.043,.047,.05]);
 }
 // Roof carpark: parapets, ramp and restrained parking bays establish the broad low roof.
 box(-5,23.4,1165,440,.12,79,[.15,.17,.17]);
 for(let z of [1126,1204])box(-5,23.6,z,440,.8,.25,hcStone);
 for(let x=-210;x<205;x+=8){box(x,23.6,1136,.10,.02,12,[.66,.64,.54]);box(x,23.6,1194,.10,.02,12,[.66,.64,.54]);}
 // Roof parking, skylights and the public viewing terrace.
 for(let x=-196;x<190;x+=24){
  box(x,23.52,1165,15,.7,6,hcMetal);
  box(x,24.22,1165,14,.13,5,hcGlass,glass);
  for(const sign of [-1,1]){
   if((x+sign)%5===0)continue;
   const z=1165+sign*29,paint=[hcStone,hcMetal,dark,brick][Math.abs(x/4+sign)%4];
   box(x,23.52,z,1.9,.85,4.6,paint);
   box(x,24.37,z,1.72,.62,2.6,hcGlass);
  }
 }
 // The terminal's western end has stacked public viewing terraces facing the harbour.
 for(let level=0;level<5;level++){
  let y=8.4+level*3.5,w=63-level*5;
  box(-255,y,1165,w,.55,94-level*4,[.58,.57,.51]);
  if(level<4){box(-247,y+.55,1165,42,2.95,70,hcGlass,glass);}
  for(let z of [1120+level*2,1210-level*2]){rod([-255-w/2,y+1.65,z],[-255+w/2,y+1.65,z],.055);}
 }
 // The western lookout has planted roof islands and a continuous seaward rail.
 const deckY=22.95;
 for(const dz of [-20,20]){
  box(-254,deckY,1165+dz,22,.38,9,hcStone);
  box(-254,deckY+.38,1165+dz,20,.18,7,[.16,.27,.12]);
 }
 for(let z=1127;z<=1203;z+=4)rod([-276,deckY,z],[-276,deckY+1.1,z],.055);
 rod([-276,deckY+1.1,1127],[-276,deckY+1.1,1203],.065);
 landmark('海運大廈 · 海運觀點',[-255,29,1165],21);
 // Canton Road stays on the east side of the mall, connected to the ferry interchange.
 box(275,8.2,1450,22,.15,620,[.065,.07,.07]);
 for(let x of [259,291])box(x,8.35,1450,8,.2,620,[.36,.34,.29],paving);
 for(let z=1160;z<1760;z+=16)box(275,8.4,z,.15,.02,7,[.7,.65,.5]);
 // Star House at the south end: podium plus a broad, horizontally banded office slab.
 hcMass(222,1090,63,74,10);hcMass(222,1096,52,53,49);
 floorBands(222,1096,52,53,20,56,3.6,[.13,.18,.19]);
 box(222,57.4,1099,36,3.1,32,hcStone);
 landmark('星光行',[222,61,1096],49);
 // Marco Polo / Ocean Centre, followed by the long Gateway Arcade to the north.
 hcMass(170,1250,150,100,16);hcMass(150,1256,95,65,56);
 floorBands(150,1256,95,65,26,64,3.5,[.13,.17,.16]);
 box(150,64.4,1258,73,3,45,hcStone);
 hcMass(170,1370,150,130,22);
 hcMass(170,1580,150,280,19);
 for(let z=1320;z<1715;z+=12){box(245.3,10.5,z,.3,5.5,8,hcGlass,glass);box(245.6,16,z,.8,.35,10,hcStone);}
 for(let [x,z,w,d,h] of [[145,1510,49,47,115],[204,1510,42,47,103],[145,1660,48,48,134],[204,1660,42,48,119]]){
  hcMass(x,z,w,d,h);
  floorBands(x,z,w,d,29,8+h,4,[.09,.17,.20]);
  for(let side of [-1,1])box(x+side*(w/2-.8),28,z,1.6,h-20,d+1,hcStone);
  box(x,9.8+h,z,w*.72,3,d*.68,hcStone);
  box(x,8.4+h,z,w+2,1.4,d+2,hcMetal,steel);
 }
 landmark('海港城 · 海洋中心',[170,37,1370],28);landmark('港威大廈',[145,145,1660],134);
 // Connected covered approaches to Star Ferry and boarding edges/fenders at the pier.
 box(300,8.4,1112,48,.3,8,[.4,.38,.31],paving);
 for(let x=280;x<=320;x+=8){box(x,8.7,1112,.25,3,.25,hcMetal);box(x,11.7,1112,8,.2,8,[.15,.26,.20]);}
 const ferryZ=northshore(345)-30;
 for(let side of [-1,1])for(let z=ferryZ-44;z<ferryZ+40;z+=9){box(345+side*19,3,z,.6,4,1.4,[.045,.05,.045]);rod([345+side*17.5,8,z],[345+side*17.5,9.1,z],.07);}
 stats.harbourCity={terminalWest:-286.5,terminalEast:225,cantonRoadX:275,landmarks:4};

 stats.layoutRevision=59;stats.scaleRevision=57;stats.benchLength=2;stats.railingSpacing=2.5;
 return stats;
 }
};
