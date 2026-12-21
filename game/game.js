(()=>{
const $=id=>document.getElementById(id);let state;
function fresh(){state={doom:100,team:150,energy:3,shield:false,over:false};$("log").innerHTML="";say("نبرد آغاز شد! نوبت دکتر دوم است.");render();}
function say(t){const p=document.createElement("p");p.textContent=t;$("log").prepend(p);}
function render(){$("doomHp").textContent=state.doom;$("teamHp").textContent=state.team;$("energy").textContent=state.energy;$("doomBar").style.width=Math.max(0,state.doom)+"%";$("teamBar").style.width=Math.max(0,state.team/1.5)+"%";document.querySelectorAll("[data-action]").forEach(b=>b.disabled=state.over);}
function finish(){if(state.team<=0||state.doom<=0){state.over=true;const msg=state.team<=0?"🏆 پیروزی! دکتر دوم میدان را فتح کرد!":"🛡️ اونجرز پیروز شدند! یک بار دیگر تلاش کن."; $("status").textContent=msg;say(msg);}render();}
function enemyTurn(){if(state.over)return;const hit=state.shield?8:18;state.doom=Math.max(0,state.doom-hit);state.shield=false;say("اونجرز یک ضدحمله انجام دادند؛ "+hit+" امتیاز آسیب.");finish();if(!state.over)$("status").textContent="نوبت توست؛ حرکت بعدی را انتخاب کن.";}
function act(kind){if(state.over)return;let cost=0;
if(kind==="attack"){cost=1;if(state.energy<cost)return say("انرژی کافی نداری!");state.energy-=cost;state.team-=20;say("دکتر دوم حملهٔ انرژی انجام داد: ۲۰ آسیب!");}
if(kind==="stone"){cost=3;if(state.energy<cost)return say("برای قدرت سنگ بی‌نهایت، ۳ انرژی لازم داری.");state.energy-=cost;state.team-=35;say("💎 موج خیالی سنگ بی‌نهایت! ۳۵ آسیب به تیم اونجرز.");}
if(kind==="shield"){state.shield=true;state.energy=Math.min(5,state.energy+1);say("سپر فعال شد؛ ضدحملهٔ بعدی ضعیف‌تر می‌شود.");}
if(kind==="heal"){state.doom=Math.min(100,state.doom+12);state.energy=Math.min(5,state.energy+2);say("دکتر دوم ۱۲ سلامتی و ۲ انرژی بازیابی کرد.");}
finish();if(!state.over){$("status").textContent="اونجرز در حال پاسخ هستند…";setTimeout(enemyTurn,650);} }
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>act(b.dataset.action)));
$("restart").addEventListener("click",fresh);fresh();
let promptEvent;$("install").addEventListener("click",async()=>{if(promptEvent){promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;$("install").hidden=true;}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("install").hidden=false;});
window.addEventListener("online-game-state", event => {
  const s = event.detail;
  state = { doom: s.doomHp, team: s.teamHp, energy: s.energy, shield: s.doomShield, over: s.over };
  $("log").innerHTML = "";
  (s.log || []).forEach(message => {
    const p = document.createElement("p");
    p.textContent = message;
    $("log").appendChild(p);
  });
  render();
});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();