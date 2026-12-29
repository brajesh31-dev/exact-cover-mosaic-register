import {initial,presets,inspect,toggle,equal,commit,undo,cell,rect} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[];
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
const name=i=>"R"+(Math.floor(i/4)+1)+"C"+(i%4+1);
function draw(id,r,s){
 const svg=$(id);svg.replaceChildren();
 for(let i=0;i<12;i++){
  const [x,y]=cell(i),blocked=!!(s.blocked&(1<<i));
  svg.append(node("rect",{x,y,width:44,height:44,class:blocked?"blocked":"free","data-cell":i}));
  if(blocked){
   svg.append(node("path",{d:"M "+(x+12)+" "+(y+12)+" l20 20 m0 -20 l-20 20",
    class:"blockmark"}));
  }
 }
 (r.witness||[]).forEach((p,i)=>{
  svg.append(node("rect",{...rect(p),rx:3,class:"domino tone"+(i%3),
   "data-a":p[0],"data-b":p[1]}));
 });
}
const receipt=r=>"free "+r.cells+" · covers "+r.count+" · witness "+
 (r.witness===null?"none":r.witness.length+" dominoes");
function table(r){
 $("rows").replaceChildren();
 const rows=r.witness===null?[["None","No complete cover","—"]]:
  r.witness.length?r.witness.map((p,i)=>[i+1,p.map(name).join(" – "),p[1]-p[0]===1?"Horizontal":"Vertical"]):
  [["Empty","No free cells","—"]];
 for(const row of rows){
  const tr=document.createElement("tr");
  for(const v of row){
   const td=document.createElement("td");td.textContent=v;tr.append(td);
  }
  $("rows").append(tr);
 }
}
function sync(){
 for(let i=0;i<12;i++)$("cell-"+i).checked=!!(draft.blocked&(1<<i));
 $("mode").value=String(draft.mode);
}
function refresh(message){
 const a=inspect(applied),d=inspect(draft);draw("graph",a,applied);draw("draft-graph",d,draft);
 table(a);text("applied-receipt",receipt(a));text("draft-receipt",receipt(d));
 $("apply").disabled=equal(applied,draft);$("undo").disabled=!history.length;
 text("history",history.length);text("status",message);
}
for(let i=0;i<12;i++){
 const label=document.createElement("label"),el=document.createElement("input");
 el.id="cell-"+i;el.type="checkbox";el.setAttribute("aria-label","Block "+name(i));
 el.addEventListener("change",()=>{draft=toggle(draft,i);refresh("Cell changed");});
 label.append(el,document.createTextNode(name(i)));$("cells").append(label);
}
$("mode").addEventListener("change",()=>{
 draft.mode=Number($("mode").value);refresh("Orientation changed");
});
const labels=["Full board","One hole","Horizontal","Vertical","All blocked","Two holes"];
presets.forEach((s,i)=>{
 const b=document.createElement("button");b.id="preset-"+i;b.textContent=labels[i];
 b.addEventListener("click",()=>{draft={...s};sync();refresh("Preset drafted");});
 $("presets").append(b);
});
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();refresh("Reset");
});
sync();refresh("Ready");
