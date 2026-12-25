// The room and the kitten share a coordinate system, including on touch screens.
function kittenView() {
  return `<section class="lab-card kitten" data-action="idle">
    <div class="pet-top">
      <h3><span id="petName">年糕</span>的小窝</h3>
      <button class="lab-btn" id="renamePet">改名</button>
      <span class="pet-love">♥ 亲密度 <b id="petLove">0</b></span>
    </div>
    <form id="petForm" hidden><input aria-label="小猫的名字" required maxlength="10" autocomplete="off">
      <button class="lab-btn primary">确定</button><button type="button" class="lab-btn">取消</button></form>
    <div class="pet-room">
      <button class="pet-turn" title="左右拖动旋转小猫，点击转动 90 度" aria-label="旋转小猫">↻ 360°</button>
      <button class="pet-hit" aria-label="摸摸小猫"><span class="pet-sprite"></span><span class="pet-z" aria-hidden="true">z Z</span></button>
      <button class="pet-ball" aria-label="拖动毛线球或点击让小猫追球">
        <svg viewBox="0 0 70 70" fill="none" stroke="#b84463" stroke-width="3.5" stroke-linecap="round"><path d="M32 52Q15 67 3 54"/><circle cx="37" cy="34" r="26" fill="#ff879c"/><path d="M14 23Q47 19 55 51M12 31Q38 28 48 57M13 41Q33 38 39 59M26 23Q35 12 48 12M39 29Q48 16 58 19M48 36L62 30"/><path d="M18 19L26 14" stroke="#ffd1d2"/></svg>
      </button>
      <output class="pet-say" aria-live="polite"></output>
    </div>
    <div class="pet-controls">
      <button data-pet="pat">摸摸头</button><button data-pet="eat">喂小鱼</button>
      <button data-pet="play">逗猫球</button><button data-pet="sleep">打个盹</button>
    </div>
    <div class="pet-meters">${["饱腹","心情","精力"].map((name,i)=>`<label>${name}<meter min="0" max="100" aria-label="${name}"></meter><span></span></label>`).join("")}</div>
  </section>`;
}

function bindKitten() {
  const root = document.querySelector(".kitten");
  const get = selector => root.querySelector(selector);
  const room = get(".pet-room"), ball = get(".pet-ball"), hit = get(".pet-hit");
  let model;
  import("./kitten-3d.js?v=meshopt").then(async ({mount})=>{
    if (root.isConnected) model=await mount(root);
  }).catch(err=>console.warn("Interactive illustration fallback",err));
  root.disposePet=()=>{clearTimeout(timer);model?.dispose()};
  const key = "axu.kitten.v1";
  let state = {name:"年糕",love:0,food:58,joy:68,energy:82,saved:Date.now()};
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (typeof data?.name === "string" && ["food","joy","energy","love","saved"].every(k=>Number.isFinite(data[k])))
      state = data;
  } catch {}
  const clamp = (n, lo=0, hi=100) => Math.min(hi,Math.max(lo,n));
  function refresh() {
    const elapsed = Math.max(0, Math.floor((Date.now()-state.saved)/600000));
    if (elapsed) {
      state.food = Math.max(10,state.food-elapsed*2);
      state.joy = Math.max(20,state.joy-elapsed);
      state.energy = clamp(state.energy+elapsed*3);
      state.saved += elapsed*600000;
    }
    get("#petName").textContent = state.name;
    get("#petLove").textContent = state.love;
    root.querySelectorAll("meter").forEach((meter,i)=>{
      meter.value = [state.food,state.joy,state.energy][i];
      meter.nextElementSibling.textContent = meter.value;
    });
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }
  let timer, dragging = false, lastPat = 0, position = 50;
  function move(x) {
    position = clamp(x,22,78);
    if(!model) hit.style.left = position+"%";
  }
  function say(text) { get(".pet-say").textContent = text; }
  function react(action, message, duration=1700) {
    clearTimeout(timer);
    root.dataset.action = action;
    model?.cue(action);
    get('[data-pet="sleep"]').textContent=action==="sleep"?"叫醒它":"打个盹";
    say(message);
    timer = setTimeout(()=>{
      if (!root.isConnected || dragging) return;
      root.dataset.action = "idle";
      get('[data-pet="sleep"]').textContent="打个盹";
      move(50);
      say(state.food<30?"肚子咕咕叫了…":state.energy<25?"有点困了…":"喵，再陪我玩一会儿？");
    },duration);
  }
  function act(action) {
    if (dragging || (action==="pat" && Date.now()-lastPat<380)) return;
    refresh();
    if (root.dataset.action==="sleep") {
      react("pat","睡醒啦，伸个懒腰！");
      return;
    }
    if (action==="pat") {
      lastPat = Date.now();
      state.joy = clamp(state.joy+6);
      react("pat",["呼噜呼噜…","再挠挠耳朵～","蹭蹭你的手！"][state.love%3]);
      const heart = document.createElement("span");
      heart.className="pet-heart"; heart.textContent="♥";
      heart.style.left=position+12+"%"; room.append(heart);
      setTimeout(()=>heart.remove(),1000);
    } else if (action==="eat") {
      if (state.food>=100) return react("pat","吃饱啦，留到下次吧！");
      state.food=clamp(state.food+24);
      state.energy=clamp(state.energy+5);
      react("eat","啊呜！小鱼真香。",2100);
    } else if (action==="play") {
      if (state.energy<10) return react("idle","先让我打个盹吧。");
      state.energy-=10; state.food=clamp(state.food-6); state.joy=clamp(state.joy+16);
      const target = parseFloat(ball.style.left || "86")>50 ? 14 : 86;
      hit.classList.toggle("reverse",target<50);
      if(!model){ball.style.left=target+"%"; ball.style.top="83%"}
      model?.toss(target);
      move(target>50?70:30);
      react("play","抓到啦！拖动球试试。",2200);
    } else if (action==="sleep") {
      state.energy=clamp(state.energy+35);
      react("sleep","呼…点我就能叫醒我。",8000);
    }
    state.love++;
    refresh();
  }
  for (const b of root.querySelectorAll("[data-pet]")) {
    let touchAt=-Infinity;
    b.onpointerup=e=>{
      if(e.pointerType!=="touch"||!e.isPrimary||document.elementFromPoint(e.clientX,e.clientY)!==b)return;
      touchAt=performance.now();act(b.dataset.pet);
    };
    b.onclick=e=>{if(!e.detail||performance.now()-touchAt>550)act(b.dataset.pet)};
  }
  hit.onclick=e=>{if(!e.detail)act("pat")};
  hit.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    hit.setPointerCapture(e.pointerId);
    model?.look(e); act("pat");
  };
  hit.onpointermove=e=>{if(hit.hasPointerCapture(e.pointerId) && e.buttons===1)act("pat")};
  room.onpointermove=e=>model?.look(e);
  room.onpointerleave=()=>model?.relax();
  const turn=get(".pet-turn");
  let turnX=0,turnDistance=0;
  turn.onpointerdown=e=>{turnX=e.clientX;turnDistance=0;turn.setPointerCapture(e.pointerId)};
  turn.onpointermove=e=>{
    if(!turn.hasPointerCapture(e.pointerId))return;
    const delta=e.clientX-turnX;turnDistance+=Math.abs(delta);turnX=e.clientX;
    model?.turn(delta/room.clientWidth);
  };
  turn.onclick=e=>{if(!e.detail||turnDistance<5)model?.turn(.25)};
  hit.onpointerenter=e=>{if(e.pointerType==="mouse" && root.dataset.action==="idle")react("wave","嗨，碰个爪！",1200)};
  let start;
  ball.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    start=[e.clientX,e.clientY];
    ball.setPointerCapture(e.pointerId);
  };
  ball.onpointermove=e=>{
    if(!start || !ball.hasPointerCapture(e.pointerId)) return;
    if(!dragging && Math.hypot(e.clientX-start[0],e.clientY-start[1])<5) return;
    if(state.energy<10 || root.dataset.action==="sleep") return;
    dragging=true; clearTimeout(timer); root.dataset.action="play";
    room.classList.add("dragging");
    const rect=room.getBoundingClientRect();
    const x=clamp(100*(e.clientX-rect.left)/rect.width,7,93);
    const y=clamp(100*(e.clientY-rect.top)/rect.height,15,88);
    if(model)model.drag(x,y);
    else {ball.style.left=x+"%"; ball.style.top=y+"%"}
    const left=x<position;
    hit.classList.toggle("reverse",left);
    move(x+(left?11:-11)); say("别跑，等我一下！");
  };
  ball.onlostpointercapture=()=>{
    start=null;
    if(!dragging) return;
    dragging=false;
    room.classList.remove("dragging");
    if(model)model.release();
    else ball.style.top="84%";
    state.love++; state.energy=clamp(state.energy-5); state.food=clamp(state.food-3); state.joy=clamp(state.joy+10);
    refresh(); react("play","扑到了！再来一次？");
  };
  ball.onclick=e=>{if(!e.detail)act("play")};
  ball.onpointerup=()=>{if(start && !dragging)act("play")};
  const form=get("#petForm"), field=get("input"), rename=get("#renamePet");
  rename.onclick=()=>{form.hidden=false;field.value=state.name;field.select();field.focus()};
  function closeForm(){form.hidden=true;rename.focus()}
  form.querySelector('[type="button"]').onclick=closeForm;
  field.onkeydown=e=>{if(e.key==="Escape")closeForm()};
  form.onsubmit=e=>{
    e.preventDefault();
    const value=field.value.trim();
    if(!value){field.focus();return}
    state.name=value; refresh(); closeForm(); say("以后就叫我"+value+"啦！");
  };
  refresh(); say(state.love ? "你回来啦，想你了！" : "喵～摸摸我的头吧！");
}
