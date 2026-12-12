const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../victoria-peak');
const {ground,height,build}=globalThis.VictoriaPeak;
test('summit, summit station and waterfront sit at distinct elevations',()=>{
 assert.equal(ground(-1495,-2520),552);
 assert.equal(ground(-1040,-2450),396);
 assert.equal(ground(-690,-920),0);
});
test('slope sampling follows both triangles of the displayed grid',()=>{
 const x=-1300,z=-2310;
 for(const [u,v] of [[.25,.75],[.8,.2]]){
  const y=u<v?height(x,z)*(1-v)+height(x,z-35)*(v-u)+height(x+32.5,z-35)*u:
   height(x,z)*(1-u)+height(x+32.5,z)*(u-v)+height(x+32.5,z-35)*v;
  assert.ok(Math.abs(ground(x+32.5*u,z-35*v)-y)<1e-8);
 }
});
test('Sky Terrace 428 has a roof deck and an unobstructed harbour-facing camera',()=>{
 const boxes=[],labels=[];
 build({world:{a:[],box:(...args)=>boxes.push(args),tri(){},quad(){},rod(){}},landmark:(name)=>labels.push(name),bounds(){}});
 assert.ok(boxes.some(([x,y,z,w,h])=>x===-1040 && z===-2450 && w>70 && y+h===428));
 assert.ok(labels.includes('凌霄閣 · 摩天台428'));
 for(let t=0;t<=1;t+=.025)assert.ok(430-231*t>ground(-1040+650*t,-2432+2252*t));
});

test('paired trains dwell, pass on separate tracks and stay above the hillside',()=>{
 const state=globalThis.VictoriaPeak.tramState;
 assert.deepEqual(state(0),state(9));
 assert.deepEqual(state(0),state(208));
 assert.ok(state(0).pos[1]>390 && state(104).pos[1]<50);
 const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 assert.ok(distance(state(57,0,0).pos,state(57,1,0).pos)>4);
 for(let t=0;t<208;t+=.5)for(let train=0;train<2;train++){
  const a=state(t,train,0),b=state(t,train,1);
  for(const {pos:[x,y,z],pitch} of [a,b]){
   assert.ok(y>=ground(x,z));assert.ok(Math.abs(pitch)<28*Math.PI/180);
  }
  assert.ok(distance(a.pos,b.pos)>13 && distance(a.pos,b.pos)<15);
 }
});

test('Kowloon ridge layers sit beyond the city and taper away behind it',()=>{
 const {kowloon}=VictoriaPeak;
 for(let x=-6400;x<=6400;x+=80){
  assert.equal(kowloon(x,2780),0);
  assert.equal(kowloon(x,5250),0);
  for(let j=0;j<=26;j++)assert.ok(Number.isFinite(kowloon(x,2780+j*95)));
 }
 assert.ok(kowloon(560,3445)>kowloon(1520,3445)+150);
 assert.ok(kowloon(-2400,3920)>kowloon(-2400,3445));
});

test('foothill terraces fill gentle blocks, leave steep gaps and clear the road grid',()=>{
 const {foothillParcel}=VictoriaPeak;
 const levels=new Set();
 let upper=0;
 for(let row=6;row<=8;row++)for(let col=0;col<62;col++){
  const x=-4400+col*142,z=-775-55*Math.sin(x*.0011)-25*Math.sin(x*.0029)-row*152;
  const world={quad(){},tri(){},box(tx,y,tz,w,h,d,c,m){
   assert.ok(Math.abs(tx-x)+w/2<=60&&Math.abs(tz-z)+d/2<=62);
   if(m[3]===7&&w>=24){
    levels.add(h);
    for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2])
     assert.ok(y>=ground(tx+dx,tz+dz));
   }
  }};
  const built=foothillParcel({world,bounds(){}},x,z,row,col);
  if(row<8)assert.ok(built>0);
  else upper+=built;
 }
 assert.ok(upper>20&&upper<100);
 assert.ok(levels.size>24);
});

test('both flanks have projecting glazed bays aligned with the occupied floors',()=>{
 const boxes=[];
 const world={box(...args){boxes.push(args)},quad(){},tri(){}};
 const count=VictoriaPeak.foothillParcel({world,bounds(){}},0,-1640,6,31);
 const shafts=boxes.filter(([x,y,z,w,h,d,c,m])=>m[3]===7&&w>=24);
 assert.equal(shafts.length,count);
 assert.ok(count>0);
 for(const [x,y,z,w,h,d] of shafts)for(const side of [-1,1]){
  const bays=boxes.filter(([bx,by,bz,bw,bh,bd,c,m])=>m[3]===24&&
   Math.abs(bx-x-side*(w+bw)/2)<1e-6&&by===y&&bh===h);
  assert.equal(bays.length,2);
  assert.ok(bays[0][5]+bays[1][5]>=d*.6);
 }
});
