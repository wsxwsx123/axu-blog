import {GLTFLoader} from './vendor/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import * as T from './vendor/three.module.min.js';

// Grow the undercoat once in joint space. The camera-facing width of each
// ribbon tapers to a translucent point along a curved centreline.
function velvet(model){
  const density={Face:36000,Haunch:4100,Sleeve:4000,Chest:10800,Plume:15000,Shell:2600,Paw:1100};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 root, bend, strand, tint;
      varying vec4 shade;
      void main(){
        float t=position.y;
        vec3 n=normalize(normalMatrix*bend);
        vec3 flow=mat3(modelViewMatrix)*strand;
        vec3 axis=normalize(vec3(-flow.y,flow.x,0.00001));
        vec3 point=(modelViewMatrix*vec4(root,1.)).xyz+flow*t;
        point+=mat3(modelViewMatrix)*bend*(t*(1.-t)*.54-.012);
        point+=axis*position.x*mix(.0095,.001,t);
        float rim=pow(1.-abs(n.z),2.);
        float light=.91+.129*n.y-.098*n.x+.225*rim;
        vec3 color=tint*light*vec3(1.13,1.,.945);
        color=mix(color,vec3(1.34,1.13,.84),(.14+.31*rim)*t);
        shade=vec4(color,(.78-.54*t)*smoothstep(-.55,.06,n.z));
        gl_Position=projectionMatrix*vec4(point,1.);
      }`,
    fragmentShader:`
      varying vec4 shade;
      void main(){
        gl_FragColor=shade;
        #include <colorspace_fragment>
      }`
  });
  let seed=739;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const sat=x=>Math.max(0,Math.min(1,x));
  const surfaces=[];
  model.traverse(o=>{
    if(!o.isMesh)return;
    const kind=o.name.replace(/[^A-Za-z].*$/,'');
    if(density[kind])surfaces.push([o,kind]);
  });
  for(const [o,kind] of surfaces){
    o.updateMatrix();
    const {position,normal,color}=o.geometry.attributes;
    const index=o.geometry.index;
    const sample=(attr,i)=>new T.Vector3().fromBufferAttribute(attr,i);
    const pts=[],norm=[],colors=[],areas=[];
    let total=0;
    for(let i=0;i<position.count;i++){
      const q=sample(position,i).applyMatrix4(o.matrix);
      pts.push(q);
      norm.push(sample(normal,i).normalize());
      colors.push(sample(color,i));
    }
    const triangle=new T.Triangle();
    for(let i=0;i<index.count;i+=3){
      triangle.set(pts[index.getX(i)],pts[index.getX(i+1)],pts[index.getX(i+2)]);
      areas.push(total+=triangle.getArea());
    }
    const g=new T.InstancedBufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,.46,0,1,.46,0,0,1,0],3));
    g.setIndex([0,1,2,2,1,3,2,3,4]);
    const count=density[kind],attributes={};
    for(const key of ['root','strand','bend','tint']){
      attributes[key]=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
      g.setAttribute(key,attributes[key]);
    }
    let tri=0,used=0;
    const q=new T.Vector3(),n=q.clone(),c=q.clone(),d=q.clone();
    for(let i=0;i<count;i++){
      const area=(i+rand())*total/count;
      while(areas[tri]<area)tri++;
      const a=index.getX(tri*3),b=index.getX(tri*3+1),k=index.getX(tri*3+2);
      const u=Math.sqrt(rand()),v=u*rand();
      const interpolate=(out,arr)=>out.copy(arr[a]).multiplyScalar(1-u).addScaledVector(arr[b],u-v).addScaledVector(arr[k],v);
      interpolate(q,pts);interpolate(n,norm).normalize();interpolate(c,colors);
      const {x,y,z}=q,X=Math.abs(x);
      let len=.147;
      d.set(.36*x+.13*sin(13*y+7*x),-1,.08);
      if(kind==='Face'){
        const mask=z<0?1:sat((X-.48)*2.8+Math.max(.04-y,y-.29)*2.6);
        if(z>.45 && ((X-.37)**2+(y-.12)**2<.057 || (X<.29 && y>-.21 && y<.18)))continue;
        len=.034+(.165+.041*sin(24*y+7*X))*mask;
        d.set(x*1.38+.12*sin(y*21),y>.47?.67:-.57+.37*sin(15*y+2*X),-.45);
        const blush=exp(-(((X-.585)/.18)**2+((y+.058)/.084)**2))*sat(z*2);
        c.y*=1-.3*blush;c.z*=1-.28*blush;
      }else if(kind==='Shell'){
        if(c.y<c.x*.57)continue;
        d.set(x,.55,.1);len=.077;
      }else if(kind==='Plume'){
        d.set(y-.48,.53-x,.48);len=.17;
      }else if(kind==='Paw')len=.038;
      else if(kind==='Chest')len=.195;
      d.addScaledVector(n,-d.dot(n)).normalize();
      d.x+=.37*(rand()-.5);d.y+=.33*(rand()-.5);d.z+=.32*(rand()-.5);
      const length=len*(.44+.8*rand());
      d.addScaledVector(n,.23+.37*rand()).multiplyScalar(length);
      c.multiplyScalar(.79+.32*rand());
      q.toArray(attributes.root.array,used*3);
      d.toArray(attributes.strand.array,used*3);
      n.multiplyScalar(length).toArray(attributes.bend.array,used*3);
      c.toArray(attributes.tint.array,used*3);
      used++;
    }
    g.instanceCount=used;
    const fur=new T.Mesh(g,material);
    fur.frustumCulled=false;
    o.parent.add(fur);
  }
}


const {sin,cos,exp,PI}=Math;
export async function loadKitten(){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {scene:model}=await loader.loadAsync(new URL('./models/niangao-web.glb?v=velvet',import.meta.url).href);
  const node=name=>model.getObjectByName(name);
  const head=node('Head'),body=node('Body'),tail=node('Tail'),bell=node('Bell');
  const tongue=node('Tongue'),bow=node('Bow');
  velvet(model);
  const sides=['L','R'].map((id,i)=>({
    s:i*2-1,ear:node('Ear'+id),eye:node('Eye'+id),iris:node('Iris'+id),
    lid:node('Lid'+id),arm:node('Arm'+id),reach:0
  }));
  for(const {eye,ear} of sides){
    eye.scale.set(1.045,1,1);
    ear.scale.set(.97,.88,1);
  }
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
      2.115+bob+.062*pat-1.08*eat-1.13*sleep-.235*crouch+.054*chew-.09*play,
      .14+.72*sleep+1.03*eat+.123*play);
    head.rotation.set(-.018-.212*lookY*free-.26*pat+.61*eat+.14*sleep+.05*chew,
      .335*lookX*free+.107*nuzzle+.27*sleep,
      (-.231+.055*sin(t*1.36)-.105*lookX)*free+.21*nuzzle+.15*sleep+.035*step,'YXZ');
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
