import assert from "node:assert/strict";
import test from "node:test";
import {initial,valid,inspect,toggle,commit,undo,cell,rect} from "../site/model.mjs";
test("all masks and orientations, independent placement-subset oracle",()=>{
 const parts=[];
 for(let a=0;a<12;a++)for(let b=a+1;b<12;b++){
  const dx=Math.abs(a%4-b%4),dy=Math.abs(Math.floor(a/4)-Math.floor(b/4));
  if(dx+dy===1)parts.push({bits:(1<<a)|(1<<b),mode:dx?1:2});
 }
 assert.equal(parts.length,17);
 const counts=Array.from({length:4},()=>Array(4096).fill(0));
 for(let k=0;k<1<<parts.length;k++){
  let used=0,mode=0,ok=true;
  for(let i=0;i<parts.length;i++)if(k&(1<<i)){
   const p=parts[i];if(used&p.bits){ok=false;break;}
   used|=p.bits;mode|=p.mode;
  }
  if(ok)for(let m=0;m<4;m++)if((mode&m)===mode)counts[m][used]++;
 }
 for(let blocked=0;blocked<4096;blocked++)for(let mode=0;mode<4;mode++){
  const open=4095^blocked,r=inspect({blocked,mode});
  assert.equal(r.count,counts[mode][open]);
  assert.equal(r.cells,open.toString(2).replaceAll("0","").length);
  if(!r.count){assert.equal(r.witness,null);continue;}
  let used=0;
  for(const [a,b] of r.witness){
   const dx=Math.abs(a%4-b%4),dy=Math.abs(Math.floor(a/4)-Math.floor(b/4));
   assert.equal(dx+dy,1);assert.ok(mode&(dx?1:2));
   const bits=(1<<a)|(1<<b);assert.equal(used&bits,0);assert.equal(open&bits,bits);
   used|=bits;
  }
  assert.equal(used,open);assert.equal(r.witness.length*2,r.cells);
 }
});
test("known covers, geometry, invalid",()=>{
 assert.equal(inspect(initial).count,11);
 assert.deepEqual(inspect(initial).witness,[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11]]);
 assert.equal(inspect({blocked:3,mode:3}).count,7);
 assert.deepEqual(inspect({blocked:4095,mode:0}),{count:1,witness:[],cells:0});
 assert.equal(inspect({blocked:0,mode:2}).count,0);
 assert.deepEqual(cell(11),[148,104]);
 assert.deepEqual(rect([0,1]),{x:18,y:18,width:84,height:40});
 assert.deepEqual(rect([0,4]),{x:18,y:18,width:40,height:84});
 assert.deepEqual(toggle(toggle(initial,3),3),initial);
 for(const s of [null,{}, {blocked:-1,mode:3},{blocked:4096,mode:3},
  {blocked:0,mode:4},{blocked:0,mode:.5}]){
  assert.equal(valid(s),false);assert.equal(inspect(s),null);
 }
 assert.equal(toggle(initial,12),null);
});
test("snapshot transactions",()=>{
 let applied=initial,history=[];
 ({applied,history}=commit(applied,{blocked:1,mode:3},history));
 assert.equal(history.length,1);
 ({applied,history}=commit(applied,{blocked:1,mode:3},history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{blocked:i%2,mode:1},history));
 assert.equal(history.length,32);
});
