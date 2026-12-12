const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const s=fs.readFileSync('game.js','utf8');const context=vm.createContext({});
vm.runInContext(fs.readFileSync('tst-waterfront.js','utf8'),context);
// Use the game's actual triangle/normal and box builder, without a GPU upload.
vm.runInContext(`const TAU=Math.PI*2;const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));let collisionBoxes=[];${s.slice(s.indexOf('class Builder{'),s.indexOf('let texCanvas='))};globalThis.builder=new Builder();globalThis.boxes=collisionBoxes;`,context);
const landmarks=[],bounds=[];
const stats=context.HarbourTST.build({world:context.builder,northshore:x=>context.HarbourTST.shore(x),landmark:(...a)=>landmarks.push(a),bounds:(x,z,w,h,d,y=7)=>bounds.push({x,z,w,h,d,y})});
test('fifteen named landmarks, four clock faces and both curved roof shells are authored',()=>{assert.equal(landmarks.length,15);assert.equal(stats.clockFaces,4);assert.equal(stats.roofStrips,48);assert.ok(stats.railPosts>100);assert.ok(stats.palms>5)});
test('geometry is finite and bounded; dome normals face outwards',()=>{
 const a=context.builder.a;assert.ok(a.length>10000&&a.length<2000000);assert.ok(a.every(Number.isFinite));
 let dome=0;for(let i=0;i<a.length;i+=15){const [x,y,z,nx,ny,nz]=a.slice(i,i+6);if(y>15&&y<41.5&&Math.hypot(x-807,z-1122)<28.01&&z>1094&&z<1150){const dot=(x-807)*nx+(y-11.8)*ny+(z-1122)*nz;if(Math.abs(Math.hypot(x-807,y-11.8,z-1122)-19.04)<.01){assert.ok(dot>0);dome++;}}}assert.ok(dome>300);
});
test('cultural roof collision covers each strip and Clock Tower is solid',()=>{assert.equal(bounds.filter(b=>Math.abs(b.y-17.76)<.001).length,48);assert.ok(bounds.some(b=>b.x===432&&b.z===1005&&b.h===36.6));assert.ok(bounds.some(b=>b.x===807&&Math.abs(b.h-19.04)<.001))});
test('authored waterfront reserve excludes generic buildings and roads',()=>{assert.ok(context.HarbourTST.reserved(652,1190));assert.ok(!context.HarbourTST.reserved(-600,-900));assert.ok(context.HarbourTST.reserved(2000,1400));assert.ok(!context.HarbourTST.reserved(2700,1400))});
test('study camera names, view indices and buttons stay aligned',()=>{
 const start=s.indexOf('let views=')+'let views='.length,end=s.indexOf(';if(studyView===50)',start);
 const views=vm.runInNewContext(s.slice(start,end),{streetSamples:[[0,0,0,0]],shoreline:()=>-630});
 assert.equal(views.length,72);assert.equal(views[50],null);assert.equal(views[51][0][2],670);
 const html=fs.readFileSync('index.html','utf8');for(const id of ['spotEast','spotBasin','spotFoothills','spotWestKowloon','spotArtPark','spotTramRide','spotPeak','spotTerrace','spotDockside','spotFerryBoat','spotBusTerminus','spot1881','spotInland','spotK11','spotPeninsula','spotTST','spotTSTClock','spotTSTCulture','spotTSTMuseums']){assert.ok(html.includes(`id="${id}"`));assert.ok(s.includes(`['${id}',`))}
 assert.ok(html.indexOf('src="tst-waterfront.js')<html.indexOf('src="game.js'));
});
console.log('TST vertices:',context.builder.a.length/15,'collision bounds:',bounds.length+context.boxes.length);

test('K11 remains east of museums and Peninsula court is open',()=>{assert.ok(landmarks.find(l=>l[0]==='K11 MUSEA')[1][0]>1000);assert.ok(!context.boxes.some(b=>Math.abs(b.x-745)<b.w/2&&Math.abs(b.z-1273)<b.d/2&&b.y+b.h>15));assert.equal(stats.benchLength,2);});

test('mapped landmark adjacency closes oversized waterfront gaps',()=>{const get=n=>landmarks.find(l=>l[0]===n)[1];assert.ok(get('半島酒店')[2]-get('香港太空館')[2]<220);assert.ok(get('香港太空館')[2]>get('香港藝術館')[2]);assert.ok(get('香港藝術館')[0]>get('香港文化中心')[0]);assert.ok(context.HarbourTST.shore(540)<context.HarbourTST.shore(300));});

test('Ocean Terminal extends west of landward mall and Canton Road',()=>{assert.ok(stats.harbourCity.terminalWest<0);assert.ok(stats.harbourCity.terminalEast<stats.harbourCity.cantonRoadX);assert.ok(context.HarbourTST.shore(-255)>1215);assert.ok(context.HarbourTST.reserved(145,1660,48,48));});

test('ferries wait alongside both piers and reverse without turning the hull',()=>{
 const state=vm.runInContext(s.slice(s.indexOf('function ferryState'),s.indexOf('const roadMeshes'))+';ferryState',context);
 for(const i of [0,1]){
  const start=i?297:0, dock=state(i,start), far=state(i,start+198);
  assert.equal(dock.wake,0);assert.equal(far.wake,0);
  assert.ok(dock.pos[2]>980 && far.pos[2]<-400);
  const outbound=state(i,start+18+90),inbound=state(i,start+198+18+90);
  assert.deepEqual(outbound.pos,inbound.pos);assert.equal(outbound.yaw,inbound.yaw);
  assert.ok(Math.abs(inbound.wakeYaw-outbound.wakeYaw-Math.PI)<1e-8);
 }
});
test('moving bus waits at its bay and clears the covered boarding islands',()=>{
 const state=vm.runInNewContext(s.slice(s.indexOf('function terminusBus'),s.indexOf('function drawHarbourTraffic'))+';terminusBus');
 assert.deepEqual(state(0).pos,state(12).pos);
 for(let t=0;t<83;t+=.25){
  const {pos:[x,,z],yaw}=state(t);
  for(const end of [-6,0,6]){
   const xx=x+end*Math.cos(yaw),zz=z-end*Math.sin(yaw);
   assert.ok(xx>290 && xx<410 && zz>1102 && zz<1198);
   if(zz>=1115 && zz<=1185)assert.ok([315,345,375].every(island=>Math.abs(xx-island)>3.8));
  }
 }
});

test('Dockside steps up east of ARTUS and Signal Hill sits inland above the road',()=>{
 const pos=name=>landmarks.find(item=>item[0]===name)[1];
 const rose=pos('香港瑰麗酒店'),artus=pos('K11 ARTUS'),hill=pos('訊號山訊號塔');
 assert.ok(rose[0]>artus[0] && rose[1]>artus[1]*2);
 assert.ok(hill[2]>rose[2] && hill[1]>55);
 assert.ok(bounds.some(b=>b.x===hill[0] && b.z===hill[2] && b.y>38));
});

test('West Kowloon has a clear harbour approach, continuous seawall and inland station towers',()=>{
 const district=vm.runInContext(`(()=>{
  const world=new Builder(),marks=[],solids=[],len=v=>Math.hypot(...v);
  const BUILD=[.29,.63,0,1],CONCRETE=[.82,.08,0,0];
  const landmark=(name,pos)=>marks.push({name,pos});
  const bounds=(x,z,w,h,d,y=7)=>solids.push({x,z,w,h,d,y});
  ${s.slice(s.indexOf('function quad(a,b,c,d,color'),s.indexOf('function bounds('))}
  ${s.slice(s.indexOf('function bevelBlock'),s.indexOf('// Reference-led western massing'))}
  ${s.slice(s.indexOf('function tower('),s.indexOf('// Central waterfront sample'))}
  ${s.slice(s.indexOf('// Leave the harbour-facing'),s.indexOf('// V56: replace'))}
  return {marks,solids,a:world.a};
 })()`,context);
 const {marks,solids,a}=district;
 const shore=x=>context.HarbourTST.shore(x);
 const point=name=>marks.find(m=>m.name===name).pos;
 assert.ok(a.length>0&&a.every(Number.isFinite));
 assert.ok(point('香港故宮文化博物館')[0]<point('自由空間')[0]);
 assert.ok(point('自由空間')[0]<point('M+ 博物館')[0]);
 assert.ok(point('ICC 環球貿易廣場')[2]>point('凱旋門')[2]);
 assert.ok(point('君臨天下')[2]>point('M+ 博物館')[2]+180);
 for(let i=0;i<a.length;i+=15){
  assert.ok(a[i+2]>=shore(a[i])-.01,'geometry over water at '+a[i]+','+a[i+2]);
  if(a[i+1]>82)assert.ok(a[i+2]>1200);
 }
 for(let x=-1830;x<=-690;x+=15){
  assert.ok(context.HarbourTST.reserved(x,shore(x)+110,55,60));
  assert.ok(context.HarbourTST.reserved(x,shore(x)+185,20,24));
 }
 for(const x of [-1980,-690])assert.ok(Math.abs(shore(x-.01)-shore(x+.01))<.1);
 assert.ok(solids.some(b=>b.x===-1360&&b.y+b.h===492));
 console.log('West Kowloon vertices',a.length/15);
});

test('the ferry basin is open water with six berths, a clear approach and an inland station',()=>{
 const world=vm.runInContext('new Builder()',context);
 const marks=[],bounds=[];
 const t=context.HarbourTST;
 const basin=t.buildBasin({world,landmark:(name,p)=>marks.push({name,p}),bounds:(...b)=>bounds.push(b)});
 assert.equal(basin.berths,6);
 assert.equal(basin.boats,4);
 assert.equal(basin.towers,5);
 assert.ok(world.a.every(Number.isFinite));
 assert.ok(world.a.length/15<95000);
 for(let x=-380;x<=-170;x+=15){
  assert.ok(t.shore(x)>1550);
  assert.ok(t.reserved(x,1420,50,65));
 }
 for(let i=0;i<world.a.length;i+=15){
  const [x,y,z]=world.a.slice(i,i+3);
  if(x<-170&&z<t.shore(x)-1)assert.fail('blocked approach at '+[x,y,z]);
  if(y>30)assert.ok(z>=t.shore(x)-1);
 }
 assert.ok(marks.find(m=>m.name==='香港西九龍站').p[2]>t.shore(-405));
 assert.ok(bounds.filter(b=>b[5]===18.4).length>=200);
 const ocean=vm.runInContext(s.slice(s.indexOf('const oceanGLSL='),s.indexOf('function oceanHeight'))+';oceanGLSL',vm.createContext({HarbourTST:t}));
 for(const [x,z] of t.coast)assert.ok(ocean.includes('vec2('+x.toFixed(4)+','+z.toFixed(4)+')'));
});

test('Tsim Sha Tsui East keeps roads, Centenary Garden and shore clear of high-rise blocks',()=>{
 const world=vm.runInContext('new Builder()',context);
 const solids=[],marks={};
 const box=world.box.bind(world);
 world.box=(x,y,z,w,h,d,...args)=>{
  if(w>6&&y<12&&h>=5)solids.push({x,z,w,d});
  box(x,y,z,w,h,d,...args);
 };
 const t=context.HarbourTST;
 const result=t.buildEast({world,bounds(){},landmark:(name,p)=>marks[name]=p});
 assert.ok(world.a.every(Number.isFinite));
 assert.ok(world.a.length/15<120000);
 assert.ok(result.blocks>=65&&result.crossings>=20);
 assert.ok(marks['香港歷史博物館'][0]<marks['香港科學館'][0]);
 assert.ok(marks['香港體育館 · 紅館'][2]<marks['紅磡站'][2]);
 for(const {x,z,w,d} of solids){
  assert.ok(z-d/2>t.shore(x));
  if(z>2500)continue;
  assert.ok(t.reserved(x,z,w,d));
  for(const [u,half] of [[510,6],[820,12],[970,6],[1199,6],[1425,12],[2010,7],[2205,12],[2550,7]])
   assert.ok(Math.abs(x-u)>=w/2+half,'road '+u+' blocked at '+[x,z]);
  for(const v of [1755,1950])assert.ok(Math.abs(z-v)>=d/2+10);
  if(z>1190&&z<1755)assert.ok(Math.abs(x-1715)>=w/2+60);
 }
});

test('museum traffic follows the road loop without teleporting at its corners',()=>{
 const state=vm.runInNewContext(s.slice(s.indexOf('function eastTraffic'),s.indexOf('function drawHarbourTraffic'))+';eastTraffic');
 let prev=state(0,0).pos;
 for(let t=.25;t<315;t+=.25){
  const {pos,yaw}=state(0,t);
  assert.ok(Math.hypot(pos[0]-prev[0],pos[2]-prev[2])<=2.401);
  prev=pos;
  for(const end of [-6,6]){
   const x=pos[0]+end*Math.cos(yaw),z=pos[2]-end*Math.sin(yaw);
   assert.ok(Math.abs(z-1755)<10||Math.abs(z-1950)<8||Math.abs(x-970)<6||Math.abs(x-2205)<12);
  }
 }
});
