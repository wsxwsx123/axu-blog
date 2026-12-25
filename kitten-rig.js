import {GLTFLoader} from './vendor/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';

const {sin,cos,exp,PI}=Math;
export async function loadKitten(){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {scene:model}=await loader.loadAsync(new URL('./models/niangao-web.glb',import.meta.url).href);
  const node=name=>model.getObjectByName(name);
  const head=node('Head'),body=node('Body'),tail=node('Tail'),bell=node('Bell');
  const tongue=node('Tongue'),bow=node('Bow');
  const sides=['L','R'].map((id,i)=>({
    s:i*2-1,ear:node('Ear'+id),eye:node('Eye'+id),iris:node('Iris'+id),
    lid:node('Lid'+id),arm:node('Arm'+id),reach:0
  }));
  let last=0;
  return {model,pose({clock:t,age,pat,play,eat,sleep,wave,lookX,lookY,closed,bob,side,stride,swat}){
    const follow=1-exp(-16*(t-last));last=t;
    const awake=1-sleep, free=awake*(1-eat)*(1-pat);
    const breath=sin(t*2.18),nuzzle=sin(age*4.5)*pat,chew=cos(age*9.4)*eat;
    const crouch=play*exp(-((age-.15)**2)/.012);
    const step=sin(t*12)*stride;
    const squash=1-.44*sleep-.31*eat-.095*crouch+.014*breath;
    body.scale.set(1+.126*sleep,squash,1+.12*sleep);
    head.position.set(.09*nuzzle-.21*sleep+.041*step,
      2.13+bob+.062*pat-1.12*eat-1.2*sleep-.235*crouch+.054*chew-.09*play,
      .14+.72*sleep+1.03*eat+.123*play);
    head.rotation.set(-.018-.212*lookY*free-.26*pat+.61*eat+.14*sleep+.05*chew,
      .335*lookX*free+.107*nuzzle+.27*sleep,
      (-.17+.055*sin(t*1.36)-.105*lookX)*free+.21*nuzzle+.15*sleep+.035*step,'YXZ');
    bow.rotation.z=.05*sin(t*2.6)+.14*nuzzle;
    bell.rotation.z=.14*sin(t*3.15)+.23*pat*sin(age*4.5-.52)+.26*step;
    bow.visible=sleep+eat<.62;
    tongue.scale.setScalar(.001+pat*.86+eat*(.55+.4*sin(age*9.4)));
    tail.rotation.set(.065*awake*sin(t*1.85)+.11*play,.12*sin(t*1.36)*awake-.51*sleep,
      .045*sin(t*2.13)*awake+.11*play+.025*breath);
    for(const limb of sides){
      const {s,ear,eye,iris,lid,arm}=limb;
      const flick=exp(-((sin(t*.76+s*.94)*9)**2))*sin(t*24);
      ear.rotation.z=-s*(.16*flick*awake+.17*pat+.18*sleep+.075*lookX*s);
      ear.rotation.x=.09*sin(t*1.84+s)+.26*sleep-.13*play;
      eye.visible=closed<.8;
      eye.scale.y=Math.max(.025,1-closed**2);
      iris.position.x=-s*.007+lookX*.024;
      iris.position.y=.003+lookY*.014;
      lid.visible=closed>=.8;
      lid.scale.set(1,1-.56*sleep,1);
      lid.rotation.z=-s*.07*sleep;
      const target=s===side?play*(.29+.85*sin(PI*Math.min(1,swat/.68))):0;
      const paw=limb.reach+=(target-limb.reach)*follow;
      const hello=s===-1?wave:0;
      arm.rotation.x=-paw-.13*step*s-hello*1.69-.73*sleep-.33*eat;
      arm.rotation.z=s*(.53*paw+hello*(.78+.21*sin(t*8))+.11*sleep);
      arm.position.y=1.064+.11*hello+.125*paw-.17*sleep;
      arm.position.z=.376+.18*sleep+.12*eat;
    }
  }};
}
