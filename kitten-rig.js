import {GLTFLoader} from './vendor/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import * as T from './vendor/three.module.min.js';

// Short, directionally brushed nap covers the skin between longer locks.
function shortCoat(shader){
  shader.vertexShader='varying vec3 fleece;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n fleece=position;');
  shader.fragmentShader=`
    varying vec3 fleece;
    float grain(vec2 x){
      vec3 p=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float nap(vec2 u){
      vec2 i=floor(u),f=fract(u);
      f=f*f*(3.-2.*f);
      return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
                 mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=fleece.xy+fleece.z*vec2(.13,.051);
    float flow=p.x*(1.+.65*p.y)+.026*sin(9.*p.y+4.*p.x);
    vec2 uv=vec2(flow,p.y);
    float strands=nap(uv*vec2(154.,18.))+.6*nap(uv*vec2(87.,9.));
    float fade=1.-smoothstep(.009,.028,fwidth(flow));
    diffuseColor.rgb*=1.+(strands-.8)*.205*fade;
  `);
}

// Grow the undercoat once in joint space. The camera-facing width of each
// ribbon tapers to a translucent point along a curved centreline.
async function velvet(model){
  // Transfer pigment only to the coat. The sockets, nose, mouth, eyes and
  // eyelids have their own geometry and are excluded from colour sampling.
  const guide=new Image();
  guide.src=new URL('./stickers/kitten-poses.webp',import.meta.url).href;
  let pigments;
  try{
    await guide.decode();
    const atlas=document.createElement('canvas');
    atlas.width=atlas.height=512;
    const ctx=atlas.getContext('2d');
    ctx.drawImage(guide,0,0);
    pigments=ctx.getImageData(0,0,512,512).data;
  }catch{/* Use the Blender vertex colours if the optional palette is unavailable. */}
  const palette=new T.Vector3();
  function pigment(c,u,v,w){
    if(!pigments||w<=0||u<0||u>=511||v<0||v>=511)return;
    const i=4*(Math.round(u)+512*Math.round(v));
    if(pigments[i+3]<235||pigments[i]<162||pigments[i+1]<83)return;
    palette.set((pigments[i]/255)**2.2,(pigments[i+1]/255)**2.2,(pigments[i+2]/255)**2.2);
    c.lerp(palette,w);
  }
  const density={Face:12600,Haunch:1220,Sleeve:1480,Chest:3100,Plume:4200,Shell:970};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 root, bend, strand, tint;
      varying vec4 shade;
      varying float edge;
      void main(){
        float t=position.y;
        vec3 n=normalize(normalMatrix*bend);
        vec3 flow=mat3(modelViewMatrix)*strand;
        vec3 axis=normalize(vec3(-flow.y,flow.x,0.00001));
        vec3 point=(modelViewMatrix*vec4(root,1.)).xyz+flow*t;
        float fuzz=fract(dot(root,vec3(39.54,106.2,75.43)));
        point+=mat3(modelViewMatrix)*bend*(t*(1.-t)*.62-.017);
        point+=axis*position.x*mix(.005+.005*fuzz,.0007,t);
        edge=position.x;
        float rim=pow(1.-abs(n.z),2.);
        vec3 key=normalize(vec3(-.63,.72,.41));
        float diffuse=.5+.5*dot(n,key);
        float sheen=pow(max(0.,1.-abs(dot(normalize(flow),key))),5.);
        float light=.69+.32*diffuse+.19*rim+.054*sheen;
        vec3 color=tint*light*vec3(1.06,.995,.96)*(.91+.18*t);
        color=mix(color,vec3(1.48,1.17,.83),(.12+.40*rim)*t*t);
        shade=vec4(color,(.62-.39*t)*smoothstep(-.48,.02,n.z)*smoothstep(.022,.09,length(bend)));
        gl_Position=projectionMatrix*vec4(point,1.);
      }`,
    fragmentShader:`
      varying vec4 shade;
      varying float edge;
      void main(){
        gl_FragColor=shade;
        gl_FragColor.a*=1.-smoothstep(.38,1.,abs(edge));
        if(gl_FragColor.a<.028)discard;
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
    if(/^Ear.?tuft/i.test(o.name))o.visible=false;
    if(kind==='Muzzle')o.position.z-=.022;
    if(kind==='Whisker'){
      o.material=o.material.clone();
      o.material.transparent=true;o.material.opacity=.52;
    }
    if(['Face','Muzzle','Paw','Toe','Sleeve','Chest','Haunch','Heel'].includes(kind)){
      const paint=o.material.clone();
      paint.color.setHex(kind==='Face'?0xfff9f5:0xfff5ee);
      paint.emissive.setHex(kind==='Face'?0x473737:0x301e18);
      paint.onBeforeCompile=shortCoat;
      o.material=paint;
    }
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
      attributes[key]=new T.InstancedBufferAttribute(new Float32Array(count*5*3),3);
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
      let len=.182;
      d.set(.36*x+.13*sin(13*y+7*x),-1,.08);
      if(kind==='Face'){
        const mask=z<0?1:sat((X-.48)*2.8+Math.max(.04-y,y-.29)*2.6);
        if(z>.45 && (((X-.354)/.197)**2+((y-.12)/.162)**2<1 || (X<.24 && y>-.15 && y<.12)))continue;
        len=.02+(.197+.064*sin(24*y+7*X))*mask;
        if(y>.34)len*=.72;
        if(y<-.38)len*=.67;
        d.set(x*1.51+.12*sin(y*21),y>.52?.67:-.78+.68*sin(14*y+2*X),-.45);
        c.multiplyScalar(.79+.21*sat((y+.76)*2.5));
        const blush=exp(-(((X-.585)/.18)**2+((y+.058)/.084)**2))*sat(z*2);
        c.y*=1-.15*blush;c.z*=1-.17*blush;
        const u=213+131*x+31*y,v=179+33*x-131*y;
        const blend=sat(Math.max(y-.24,X-.51,-y-.105)*9);
        pigment(c,u,v,.78*sat(z*4)*blend);
      }else if(kind==='Shell'){
        if(c.y<c.x*.57){
          if(rand()<.38)continue;
          c.y*=1.27;c.z*=1.14;
        }
        d.set((o.parent.name==='EarL'?-1:1)*.6,.38,.1);len=.114;
      }else if(kind==='Plume'){
        d.set(y-.48,.53-x,.48);len=.231;
        pigment(c,284+133*x,437-133*y,.88*sat((x-.21)*4));
        c.y*=.91;c.z*=.85;
      }else if(kind==='Chest'){
        len=.223*sat((y-.69)*4);
        pigment(c,200+121*x,482-139*y,.79*sat(z*4));
        c.multiplyScalar(.57+.43*sat((1.42-y)*2.4));
      }else if(kind==='Sleeve'){
        len=.117*sat((y+.99)*4);
        pigment(c,(o.parent.name==='ArmL'?161:237)+110*x,338-138*y,.88);
        c.multiplyScalar((.76+.24*sat(-y*1.45))*(1-.16*sat((X-.105)*7)));
      }else if(kind==='Haunch'){
        len*=sat((y-.095)*4);
        pigment(c,200+128*x,482-136*y,.84);
      }
      if(len<.002)continue;
      d.addScaledVector(n,-d.dot(n)).normalize();
      d.x+=.37*(rand()-.5);d.y+=.33*(rand()-.5);d.z+=.32*(rand()-.5);
      const length=len*(.64+.63*rand());
      const lateral=new T.Vector3().crossVectors(d,n).normalize();
      d.addScaledVector(n,.18+.31*rand()).multiplyScalar(length);
      const tone=.91+.18*rand();
      // Each lock spreads at the root, converges near the tip and has a flyaway.
      for(let h=0;h<5;h++){
        const offset=(h-2)*length*.068;
        const flick=(rand()-.5)*length*(h===4?.41:.13);
        const hair=d.clone().multiplyScalar(.84+.28*rand()).addScaledVector(lateral,flick-offset);
        q.clone().addScaledVector(lateral,offset).toArray(attributes.root.array,used*3);
        hair.toArray(attributes.strand.array,used*3);
        n.clone().multiplyScalar(length).toArray(attributes.bend.array,used*3);
        c.clone().multiplyScalar(tone*(.91+.18*rand())).toArray(attributes.tint.array,used*3);
        used++;
      }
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
  const {scene:model}=await loader.loadAsync(new URL('./models/niangao-web.glb?v=apricot',import.meta.url).href);
  const node=name=>model.getObjectByName(name);
  const head=node('Head'),body=node('Body'),tail=node('Tail'),bell=node('Bell');
  const tongue=node('Tongue'),bow=node('Bow');
  await velvet(model);
  const sides=['L','R'].map((id,i)=>({
    s:i*2-1,ear:node('Ear'+id),eye:node('Eye'+id),iris:node('Iris'+id),
    lid:node('Lid'+id),arm:node('Arm'+id),reach:0
  }));
  for(const {eye,ear} of sides){
    eye.scale.set(1.022,1,1);
    ear.scale.set(1.035,.99,1);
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
    head.position.set(.04*free+.09*nuzzle-.21*sleep+.041*step,
      2.115+bob+.062*pat-1.08*eat-1.13*sleep-.235*crouch+.054*chew-.09*play,
      .14+.72*sleep+1.03*eat+.123*play);
    head.rotation.set(-.051-.182*lookY*free-.23*pat+.655*eat+.18*sleep+.05*chew,
      (.018+.305*lookX)*free+.107*nuzzle+.27*sleep,
      (-.255+.045*sin(t*1.36)-.105*lookX)*free+.21*nuzzle+.15*sleep+.035*step,'YXZ');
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
      iris.position.x=-s*.007+lookX*.013;
      iris.position.y=.012+lookY*.008;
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
