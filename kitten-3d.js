import * as T from "./vendor/three.module.min.js";

const {sin,cos,abs,PI,exp} = Math;
const clamp=(x,lo=-1,hi=1)=>Math.max(lo,Math.min(hi,x));
const brown=0x522c26;

import { loadKitten } from './kitten-rig.js?v=meshopt';

export async function mount(root) {
  const room=root.querySelector(".pet-room"), hit=room.querySelector(".pet-hit");
  const ballButton=room.querySelector(".pet-ball");
  const rig=await loadKitten();
  if(!root.isConnected)return;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  const scene=new T.Scene(), W=25/3, H=5;
  const camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,50);
  camera.position.set(0,3.12,11);camera.lookAt(0,1.66,0);
  const add=(parent,obj,x=0,y=0,z=0)=>{parent.add(obj);obj.position.set(x,y,z);return obj};
  const group=(p,...xyz)=>add(p,new T.Group(),...xyz);
  const paints=new Map();
  function paint(color) {
    if(color.isMaterial)return color;
    if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.81}));
    return paints.get(color);
  }
  const sphere=new T.SphereGeometry(1,32,24);
  function mesh(p,geo,c,...xyz){return add(p,new T.Mesh(geo,paint(c)),...xyz)}
  function oval(p,c,x,y,z,a,b,d){
    const o=mesh(p,sphere,c,x,y,z);o.scale.set(a,b,d);return o;
  }
  scene.add(new T.HemisphereLight(0xfffdf9,0xffe9d6,1.94));
  add(scene,new T.DirectionalLight(0xfff7eb,1.16),-4,6,5);
  add(scene,new T.DirectionalLight(0xffe8c6,1.64),2,4,-4);
  add(scene,new T.DirectionalLight(0xe1efff,.57),4,1,3);

  // A soft contact patch on the painted rug. It stays on the floor during jumps.
  function shadow(w,h,z) {
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:'varying vec2 coord;void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 coord;void main(){gl_FragColor=vec4(.24,.115,.045,.44*pow(max(0.,1.-dot(coord,coord)),2.));}'});
    return mesh(scene,new T.PlaneGeometry(w,h),m,0,-.12,z);
  }
  const shade=shadow(3.7,.65,-.2), ballShade=shadow(1.22,.32,1.2);
  const cat=group(scene);
  cat.add(rig.model);

  const toy=group(scene);
  oval(toy,0xf46f8f,0,0,0,.385,.385,.385);
  for(let j=0;j<3;j++){
    const wraps=group(toy);wraps.rotation.set(j*.81,.62*j,j*1.02);
    for(let i=-3;i<=3;i++){
      const y=i*.07;
      mesh(wraps,new T.TorusGeometry(Math.sqrt(.383*.383-y*y),.019,5,36),j===1?0xd14970:0xff98aa,0,0,y);
    }
  }
  const dish=group(scene,0,0,1.82);
  mesh(dish,new T.CylinderGeometry(.51,.402,.222,40),0xf17a65,0,.12,0);
  mesh(dish,new T.TorusGeometry(.49,.042,8,44),0xffdfbb,0,.24,0).rotation.x=PI/2;
  const fish=group(dish,0,.316,0);
  oval(fish,0x73bdce,-.06,0,0,.301,.137,.166);
  oval(fish,brown,-.233,.023,.13,.024,.024,.024);
  for(const s of [-1,1])oval(fish,0x56a5c1,.267,s*.049,0,.135,.059,.061).rotation.z=s*.56;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const weights={pat:0,play:0,eat:0,sleep:0,wave:0};
  let bx=3,by=.39,vx=0,vy=0,held=false,catX=0,catV=0,lookX=0,lookY=0;
  let targetX=0,targetY=0,focusUntil=0,clock=0,epoch=0,nextBlink=2,blink=0,swat=0;
  let last=0,raf=0,visible=true,disposed=false;
  let spin=0,spinTarget=0;
  const approach=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));
  function tick(now){
    if(disposed || !root.isConnected)return;
    raf=requestAnimationFrame(tick);
    if(!visible||document.hidden||now-last<(reduced?40:15))return;
    const dt=clamp((now-last)/1000,.001,.055);last=now;clock+=dt;
    const action=root.dataset.action, age=clock-epoch;
    for(const key in weights)weights[key]=approach(weights[key],action===key?1:0,key==="sleep"?4.3:9,dt);
    const {pat,play,eat,sleep,wave}=weights;
    if(!held){
      vy-=15*dt;by+=vy*dt;
      if(by<.39){by=.39;vy=abs(vy)>.76?-vy*.48:0}
      bx+=vx*dt;vx*=exp(-(by>.4?.44:1.55)*dt);
      if(abs(bx)>3.67){bx=clamp(bx,-3.67,3.67);vx*=-.7}
    }
    const side=bx>=catX?1:-1;
    const goal=action==="play" && age>.19?clamp(bx-side*1.02,-2.39,2.39):0;
    catV+=(goal-catX)*dt*63;catV*=exp(-dt*12);catX+=catV*dt;
    swat=Math.max(0,swat-dt);
    if(!held && action==="play" && abs(bx-catX)<1.34 && by<.9 && swat===0 && age>.3){
      swat=.68;vx=side*3.6;vy=3.05;
    }
    toy.rotation.z-=vx*dt/.39;toy.position.set(bx,by,1.24);
    ballShade.position.x=bx;ballShade.scale.x=1/(1+.34*(by-.39));
    const projected=toy.position.clone().project(camera);
    ballButton.style.left=(projected.x+1)*50+"%";ballButton.style.top=(1-projected.y)*50+"%";
    const stride=clamp(abs(catV)/3,0,1);
    const bob=reduced?0:sin(clock*2.65)*.021;
    const leap=reduced?0:play*Math.max(0,by-1.15)*.19;
    cat.position.set(catX,leap+stride*abs(sin(clock*12))*.085,0);
    spin=approach(spin,spinTarget,15,dt);
    cat.rotation.y=spin+clamp(catV*.065+side*play*.15,-.33,.33);

    shade.position.x=catX;shade.scale.x=1-leap*.35;
    hit.style.left=50+100*catX/W+"%";hit.style.top=53+sleep*12-leap*20+"%";
    const attentive=clock<focusUntil;
    const gaze=attentive?targetX:sin(clock*.98)*.18;
    lookX=approach(lookX,clamp((gaze*W*.5-catX)/2.7)*(1-play)+clamp((bx-catX)*.75)*play,9,dt);
    lookY=approach(lookY,(attentive?targetY:.08)*(1-play)+clamp((by-1.88)*.52)*play,9,dt);
    if(clock>nextBlink){blink=.16;nextBlink=clock+2.3+Math.random()*3}
    blink=Math.max(0,blink-dt);
    const closed=clamp(Math.max(sleep,pat,eat,sin(blink/.16*PI)),0,1);
    rig.pose({clock,age,pat,play,eat,sleep,wave,lookX,lookY,closed,bob,side,by,stride,swat});
    dish.visible=eat>.02;dish.scale.setScalar(eat);dish.position.x=catX;
    fish.scale.setScalar(clamp(1-age*.43,.05,1));
    renderer.render(scene,camera);
  }
  const resize=new ResizeObserver(()=>{
    const rect=room.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,1280/Math.max(1,rect.width)));
    renderer.setSize(rect.width,rect.height,false);
  });
  const watch=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});
  room.prepend(renderer.domElement);room.classList.add("live");
  resize.observe(room);watch.observe(room);raf=requestAnimationFrame(tick);
  return {
    cue(action){epoch=clock;if(action==="play")swat=.24;if(action!=="pat")spinTarget=Math.round(spin/(2*PI))*2*PI},
    turn(delta){spinTarget+=delta*2*PI;focusUntil=0},
    look(e){
      const r=room.getBoundingClientRect();
      targetX=2*(e.clientX-r.left)/r.width-1;targetY=1-2*(e.clientY-r.top)/r.height;
      focusUntil=clock+2.6;
    },
    relax(){focusUntil=0},
    toss(target){vx=target<50?-8.2:8.2;vy=4.22},
    drag(x,y){
      held=true;
      const newX=(x/100-.5)*W;
      vx=clamp((newX-bx)*14,-7,7);bx=newX;by=Math.max(.39,(.5-y/100)*H+1.83);vy=0;
    },
    release(){held=false;vy=.65},
    dispose(){
      disposed=true;cancelAnimationFrame(raf);resize.disconnect();watch.disconnect();
      const cleanup=new Set();
      scene.traverse(obj=>{if(obj.isMesh){cleanup.add(obj.geometry);cleanup.add(obj.material);if(obj.skeleton)cleanup.add(obj.skeleton)}});
      cleanup.forEach(resource=>resource.dispose());renderer.dispose();renderer.forceContextLoss();
    }
  };
}
