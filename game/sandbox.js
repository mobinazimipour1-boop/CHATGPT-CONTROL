(()=>{
const grid=document.getElementById("sandboxGrid");
if(!grid)return;
const W=12,H=8,KEY="doomInfinityWorldV1";
const allowed=["grass","water","stone","tree","gold","lava","empty"];
let selected="grass";
let world=Array(W*H).fill("grass");
try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(Array.isArray(saved)&&saved.length===W*H&&saved.every(x=>allowed.includes(x)))world=saved;}catch{}
function render(){
 grid.innerHTML="";
 world.forEach((tile,i)=>{
  const b=document.createElement("button");
  b.type="button";b.className="tile";b.dataset.tile=tile;
  b.title="خانه "+(i+1)+" — "+tile;
  b.setAttribute("aria-label",b.title);
  b.addEventListener("click",()=>{world[i]=selected;render();});
  grid.appendChild(b);
 });
}
document.querySelectorAll("[data-tile-choice]").forEach(b=>b.addEventListener("click",()=>{
 selected=b.dataset.tileChoice;
 document.querySelectorAll("[data-tile-choice]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
}));
document.getElementById("saveWorld")?.addEventListener("click",()=>{
 try{localStorage.setItem(KEY,JSON.stringify(world));document.getElementById("worldStatus").textContent="✅ دنیایت روی این دستگاه ذخیره شد.";}
 catch{document.getElementById("worldStatus").textContent="ذخیره‌سازی در این مرورگر در دسترس نیست.";}
});
document.getElementById("clearWorld")?.addEventListener("click",()=>{
 world=Array(W*H).fill("empty");render();document.getElementById("worldStatus").textContent="زمین پاک شد؛ از نو بساز!";
});
render();
})();