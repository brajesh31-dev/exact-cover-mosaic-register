export const initial={blocked:0,mode:3};
export const presets=[initial,{blocked:1,mode:3},{blocked:0,mode:1},
 {blocked:0,mode:2},{blocked:4095,mode:0},{blocked:3,mode:3}];
export const valid=s=>!!s&&Number.isInteger(s.blocked)&&s.blocked>=0&&s.blocked<=4095&&
 Number.isInteger(s.mode)&&s.mode>=0&&s.mode<=3;
export function inspect(s){
 if(!valid(s))return null;
 const open=4095^s.blocked;
 let count=0,witness=null;
 function search(mask,tiles){
  if(!mask){count++;if(witness===null)witness=tiles;return;}
  let i=0;while(!(mask&(1<<i)))i++;
  const candidates=[];
  if((s.mode&1)&&i%4<3)candidates.push([i,i+1]);
  if((s.mode&2)&&i<8)candidates.push([i,i+4]);
  for(const pair of candidates){
   const bits=(1<<pair[0])|(1<<pair[1]);
   if((mask&bits)===bits)search(mask^bits,[...tiles,pair]);
  }
 }
 search(open,[]);
 return {count,witness,cells:open.toString(2).replaceAll("0","").length};
}
export function toggle(s,i){
 if(!valid(s)||!Number.isInteger(i)||i<0||i>11)return null;
 return {...s,blocked:s.blocked^(1<<i)};
}
export const equal=(a,b)=>valid(a)&&valid(b)&&a.blocked===b.blocked&&a.mode===b.mode;
export function commit(applied,draft,history){
 if(!valid(draft)||equal(applied,draft))return {applied,history};
 return {applied:{...draft},history:[...history,{...applied}].slice(-32)};
}
export function undo(applied,history){
 if(!history.length)return {applied,history};
 return {applied:{...history.at(-1)},history:history.slice(0,-1)};
}
export const cell=i=>[16+44*(i%4),16+44*Math.floor(i/4)];
export function rect([a,b]){
 const [x,y]=cell(a),h=b===a+1;
 return {x:x+2,y:y+2,width:h?84:40,height:h?40:84};
}
