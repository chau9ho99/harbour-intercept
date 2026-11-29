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
  const y=u<v?height(x,z)*(1-v)+height(x,z-70)*(v-u)+height(x+65,z-70)*u:
   height(x,z)*(1-u)+height(x+65,z)*(u-v)+height(x+65,z-70)*v;
  assert.ok(Math.abs(ground(x+65*u,z-70*v)-y)<1e-8);
 }
});
test('Sky Terrace 428 has a roof deck and an unobstructed harbour-facing camera',()=>{
 const boxes=[],labels=[];
 build({world:{box:(...args)=>boxes.push(args),tri(){},quad(){},rod(){}},landmark:(name)=>labels.push(name),bounds(){}});
 assert.ok(boxes.some(([x,y,z,w,h])=>x===-1040 && z===-2450 && w>70 && y+h===428));
 assert.ok(labels.includes('凌霄閣 · 摩天台428'));
 for(let t=0;t<=1;t+=.025)assert.ok(430-231*t>ground(-1040+650*t,-2432+2252*t));
});
