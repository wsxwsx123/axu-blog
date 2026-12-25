import * as T from "./vendor/three.module.min.js";
const {sin,cos,abs,exp,PI,sqrt}=Math;
const V=(...v)=>new T.Vector3(...v);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const gauss=(x,y)=>exp(-x*x-y*y);
const ivory=0xffebd4, caramel=0xf2a258, stripe=0xc97734, cocoa=0x562c22;

// All surfaces, including the eyes, markings and fur, are generated in 3D.
export function makeKitten(cat,torso,head){
  let seed=1729;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const add=(p,m,x=0,y=0,z=0)=>{m.position.set(x,y,z);p.add(m);return m};
  const joint=(p,name,...xyz)=>{const g=add(p,new T.Group(),...xyz);g.name=name;return g};
  cat.name="NianGao";torso.name="Spine";head.name="Head";
  const sphere=new T.SphereGeometry(1,32,24);
  const paints=new Map();
  function obj(p,geo,color,...xyz){
    if(!color.isMaterial && !paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.79}));
    return add(p,new T.Mesh(geo,color.isMaterial?color:paints.get(color)),...xyz);
  }
  function oval(p,c,x,y,z,w,h,d){
    const m=obj(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m;
  }
  function stroke(p,c,r,pts){
    return obj(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),20,r,6),c);
  }
  const plush=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  const milk=new T.Color(ivory),ginger=new T.Color(caramel),red=new T.Color(stripe);
  const shade=new T.Color(),normal=V(),point=V(),axis=V(),flow=V(),cross=V();
  // Each guard hair follows the local tangent comb direction. Normals follow
  // the underlying coat instead of each narrow triangle's geometric normal.
  function fleece(parent,name,center,radii,style,total,length,sculpt){
    const geo=new T.SphereGeometry(1,total>10000?100:44,total>10000?72:32);
    const pos=geo.attributes.position,colors=[];
    function sample(x,y,z){
      point.set(x*radii[0],y*radii[1],z*radii[2]);
      normal.set(x/radii[0],y/radii[1],z/radii[2]).normalize();
      shade.copy(milk);
      const a=abs(x),twist=sin(x*30+y*7)*.014+sin(x*63+y*9)*.008;
      flow.set(x*.43,-.7,z*.15);
      if(style==="head"){
        const q=a+.042*sin(y*4)+twist;
        const orange=smooth((y-.14+q*.28-.77*exp(-q*q*18)-.47*exp(-((q-.44)**2)*25)+.26*(1-z))*5);
        const patch=smooth((q+.26*y-.51+twist)*7)*smooth((y+.13-twist)*9);
        const bands=smooth((.117-abs(q-.316))*9)*smooth((y-.16)*4)+.82*smooth((.073-abs(y+.065+.13*a))*15)*smooth((a-.58)*6);
        shade.lerp(ginger,Math.max(orange,patch)*.83).lerp(red,Math.min(.86,bands*.66));
        if(z<0)shade.lerp(ginger,smooth(-z*3)*.9).lerp(red,.5*smooth((sin(x*16+2*y)-.36)*2)*smooth(-z*3));
        if(z>.49)shade.lerp(new T.Color(0xfab6a3),.58*gauss((a-.58)/.138,(y+.26)/.09));
        flow.set(x*1.27,y*.75-.16,z*.21);
      }else if(style==="body"){
        shade.lerp(ginger,smooth((.4-z+.23*a)*3)).lerp(red,smooth((cos(y*14+x*1.3)-.45)*2)*smooth(-z+.3)*.56);
        shade.multiplyScalar(1-.25*smooth((z-.35)*3)*smooth((.32-y)*3)-.21*smooth((y-.18)*3));
      }else if(style==="gold")shade.copy(ginger);
      if(sculpt)sculpt(point,normal,x,y,z);
      shade.multiplyScalar(.95+.07*rand());
    }
    for(let i=0;i<pos.count;i++){
      sample(pos.getX(i),pos.getY(i),pos.getZ(i));
      pos.setXYZ(i,...point.toArray());colors.push(shade.r,shade.g,shade.b);
    }
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const pivot=joint(parent,name,...center);
    obj(pivot,geo,plush);
    const vertices=[],hairColors=[],normals=[];
    for(let i=0;i<total;i++){
      const y=2*rand()-1,r=sqrt(1-y*y),t=rand()*2*PI,x=r*cos(t),z=r*sin(t);
      sample(x,y,z);
      const onFace=style==="head"&&z>.46;
      const grooming=onFace?.12+.88*smooth((abs(x)-.48)*4+Math.max(0,y-.37)*3):1;
      const len=length*grooming*(.34+.78*rand())*(1+.19*sin(25*x+17*y));
      const width=Math.min(.012,len*.21)*(.45+.66*rand());
      axis.set(rand()-.5,rand()-.5,rand()-.5);
      cross.crossVectors(normal,axis).normalize().multiplyScalar(width);
      flow.addScaledVector(normal,-flow.dot(normal)).normalize().addScaledVector(normal,.64+rand()*.48).addScaledVector(axis,.32).normalize();
      point.addScaledVector(normal,-.004);
      vertices.push(point.x-cross.x,point.y-cross.y,point.z-cross.z,point.x+cross.x,point.y+cross.y,point.z+cross.z,
        point.x+flow.x*len,point.y+flow.y*len,point.z+flow.z*len);
      const brightness=.73+rand()*.43;
      for(let j=0;j<3;j++){
        const k=brightness*(j===2?1.2:1);
        normals.push(normal.x,normal.y,normal.z);
        hairColors.push(shade.r*k,shade.g*k,shade.b*k);
      }
    }
    const strands=new T.BufferGeometry();
    for(const [key,arr] of [["position",vertices],["color",hairColors],["normal",normals]])
      strands.setAttribute(key,new T.Float32BufferAttribute(arr,3));
    obj(pivot,strands,plush).name="Fur";
    return pivot;
  }
  const mobile=matchMedia("(max-width: 700px)").matches;
  fleece(head,"Cheeks",[0,0,0],[1.14,.918,.902],"head",mobile?23000:44000,.153,(p,n,x,y,z)=>{
    const cheek=gauss((abs(x)-.55)/.38,(y+.27)/.29);
    p.x*=1-.09*y+.045*cheek;
    if(z>0){
      p.z+=.07*cheek+.143*gauss(x/.33,(y+.25)/.235)-.079*gauss((abs(x)-.408)/.205,(y-.014)/.24);
      p.z+=.055*gauss((abs(x)-.138)/.15,(y+.306)/.125);
    }
  });
  const body=fleece(torso,"Chest",[0,.84,-.105],[.79,.9,.76],"body",mobile?9200:16500,.118,(p,n,x,y,z)=>{
    p.x*=1-.17*y;p.z+=.141*Math.max(y,0)*z;
  });
  const ears=[],eyes=[],arms=[],haunches=[],backPaws=[];
  const bright=new T.MeshBasicMaterial({color:0xfffdf8});
  const dark=new T.MeshStandardMaterial({color:0x21131b,roughness:.17});
  for(const s of [-1,1]){
    const ear=joint(head,"Ear"+s,s*.716,.522,-.069);ears.push(ear);
    const shape=(p,n,x,y,z)=>{
      const t=(y+1)/2;
      p.x=s*.25*t+x*(.568-.443*t);
      p.y=-.27+1.02*t;
      p.z=z*(.362-.229*t)-.097*t;
      if(z>0)p.z-=.117*gauss(x/.67,(y-.02)/.87);
    };
    fleece(ear,"Pinna",[0,0,0],[.4,.5,.3],"gold",2400,.052,shape);
    const lining=new T.SphereGeometry(1,42,32), v=lining.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i),t=(y+1)/2;
      v.setXYZ(i,s*(.044+.193*t)+x*(.405-.347*t),-.107+.761*t,
        .18-.161*t+.065*z-.043*gauss(x/.6,y/.72));
    }
    lining.computeVertexNormals();obj(ear,lining,0xf4998a);
    const eye=joint(head,"Eye"+s,s*.436,.003,.781);eyes.push(eye);
    eye.rotation.y=s*.32;
    eye.scale.set(1.1,1,.97);
    oval(eye,0x6a3c29,0,.015,0,.234,.242,.099);
    oval(eye,0xffecd6,0,-.008,.017,.229,.225,.101);
    const iris=joint(eye,"Iris",0,.006,.044);
    const irisGeo=new T.SphereGeometry(1,48,36),iv=irisGeo.attributes.position,ic=[];
    for(let i=0;i<iv.count;i++){
      const c=new T.Color(0x311b1a).lerp(new T.Color(0xc8792c),smooth(.41-iv.getY(i)));
      c.multiplyScalar(.86+.18*rand());ic.push(c.r,c.g,c.b);
    }
    irisGeo.setAttribute("color",new T.Float32BufferAttribute(ic,3));
    obj(iris,irisGeo,plush).scale.set(.207,.219,.115);
    oval(iris,dark,0,.032,.046,.154,.159,.089);
    oval(iris,bright,-.065,.105,.13,.044,.043,.012);
    oval(iris,bright,-.11,.053,.12,.014,.014,.009);
    oval(iris,0xffdb9a,.083,-.117,.099,.017,.012,.008);
    eye.userData.iris=iris;
    eye.userData.lid=stroke(head,0x623320,.018,[[s*.222,-.052,.895],[s*.335,.013,.872],[s*.478,.051,.824],[s*.63,-.01,.755]]);
    stroke(head,0x753f2c,.012,[[0,-.266,1.084],[s*.065,-.318,1.081],[s*.167,-.333,1.056],[s*.236,-.288,1.009]]);
    for(let k=0;k<3;k++){
      const curve=new T.CatmullRomCurve3([V(s*.39,-.236-.042*k,.878),V(s*.77,-.202-.085*k,.839),V(s*1.29,-.18-.172*k,.688)]);
      obj(head,new T.TubeGeometry(curve,16,.0047,5),0xb57e57);
    }
    const hip=joint(torso,"Hip"+s,s*.554,.46,-.166);haunches.push(hip);
    fleece(hip,"Thigh",[0,0,0],[.355,.431,.482],"body",2600,.074);
    const foot=joint(cat,"Foot"+s,s*.602,.166,.119);backPaws.push(foot);
    fleece(foot,"Hindpaw",[0,0,0],[.229,.162,.365],"white",1100,.036);
    const arm=joint(cat,"Shoulder"+s,s*.319,1.037,.524);arms.push(arm);
    fleece(arm,"Foreleg",[0,-.39,0],[.231,.47,.226],"white",3300,.053,(p,n,x,y,z)=>{
      p.x*=1+.19*y;p.x+=.055*s*y;p.z-=.088*y;
    });
    const paw=joint(arm,"Wrist"+s,-.045*s,-.84,.154);arm.userData.paw=paw;
    fleece(paw,"Paw",[0,0,0],[.249,.192,.253],"white",1500,.036);
    for(let j=-1;j<=1;j++){
      oval(paw,ivory,j*.132,-.018,.134-.029*abs(j),.115,.151,.152);
      oval(paw,0xf4a8a3,j*.124,-.15,.143-.03*abs(j),.049,.027,.061);
    }
    oval(paw,0xf09896,0,-.184,-.038,.111,.032,.083);
  }
  const nose=oval(head,0xf49185,0,-.196,1.044,.104,.065,.059);
  nose.geometry=sphere.clone();
  const nv=nose.geometry.attributes.position;
  for(let i=0;i<nv.count;i++)nv.setX(i,nv.getX(i)*(1+.51*nv.getY(i)));
  nose.geometry.computeVertexNormals();
  oval(head,bright,-.03,-.174,1.095,.02,.009,.008);
  stroke(head,0x814134,.011,[[0,-.22,1.088],[0,-.247,1.085],[0,-.277,1.084]]);
  const tongue=oval(head,0xf37d84,0,-.354,1.056,.064,.061,.024);
  // A swept, tapered tube curls forward from the base of the spine.
  const tail=joint(cat,"Tail",0,.02,0);
  const curve=new T.CatmullRomCurve3([V(.23,.47,-.67),V(.95,.376,-.53),V(1.37,.73,-.25),
    V(1.548,.74,.189),V(1.437,.424,.538),V(1.124,.265,.756),V(.786,.238,.82)]);
  const tube=new T.TubeGeometry(curve,74,.32,28,false);
  const p=tube.attributes.position,tints=[],fur=[],fc=[],fn=[];
  for(let i=0;i<p.count;i++){
    const t=tube.attributes.uv.getX(i),center=curve.getPointAt(t);
    const norm=V().fromBufferAttribute(tube.attributes.normal,i);
    const rad=(.217+.111*sin(PI*t*.95))*sqrt(Math.max(0,1-Math.pow(t,14)));
    const q=center.clone().addScaledVector(norm,rad);p.setXYZ(i,q.x,q.y,q.z);
    const c=ginger.clone().lerp(milk,.82*smooth(1.7*cos(t*23+.34*norm.y)-.28));
    tints.push(c.r,c.g,c.b);
    for(let j=0;j<4;j++){
      const start=q.clone().addScaledVector(curve.getTangentAt(t),rand()*.04);
      const end=start.clone().addScaledVector(norm,.022+.045*rand()).addScaledVector(curve.getTangentAt(t),.083*rand());
      fur.push(start.x-.009,start.y-.01,start.z,start.x+.009,start.y+.01,start.z,end.x,end.y,end.z);
      for(let k=0;k<3;k++){fn.push(norm.x,norm.y,norm.z);fc.push(c.r,c.g,c.b)}
    }
  }
  tube.setAttribute("color",new T.Float32BufferAttribute(tints,3));tube.computeVertexNormals();obj(tail,tube,plush);
  const fringe=new T.BufferGeometry();
  for(const [key,arr] of [["position",fur],["color",fc],["normal",fn]])fringe.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  obj(tail,fringe,plush);
  const bow=joint(cat,"Bow",0,1.19,.715);
  const silk=new T.MeshStandardMaterial({color:0x397c78,roughness:.54});
  const gold=new T.MeshStandardMaterial({color:0xf6ae37,metalness:.38,roughness:.23});
  for(const s of [-1,1]){
    oval(bow,silk,s*.161,0,0,.166,.126,.092).rotation.z=s*.36;
    oval(bow,0x235552,s*.175,.012,.082,.092,.026,.012).rotation.z=s*.25;
  }
  oval(bow,0x5eaaa0,0,.003,.044,.087,.089,.105);
  const charm=joint(bow,"Bell",0,-.055,.049);
  oval(charm,gold,0,-.14,0,.134,.132,.131);
  obj(charm,new T.TorusGeometry(.13,.009,6,32),0xb46b22,0,-.13,0).rotation.x=PI/2;
  oval(charm,cocoa,0,-.177,.123,.024,.024,.009);
  oval(charm,0xfff4ce,-.055,-.075,.101,.026,.017,.009);
  return {pose({clock,age,pat,play,eat,sleep,wave,lookX,lookY,closed,bob,side,by,stride,swat}){
    bow.position.y=1.195+bob-.18*play;
    bow.scale.setScalar(Math.max(.001,1-smooth((eat+sleep)*2)));
    charm.rotation.z=sin(clock*4)*(.07+.36*stride+.22*pat);
    body.scale.set(1+.16*sleep,1-.36*sleep-.21*eat+bob,1+.06*sleep);
    body.position.y=.84+bob-.275*sleep-.12*eat;
    head.position.set(.105*pat*sin(clock*4)-.225*sleep,2.18+bob+.055*pat-1.053*sleep-.979*eat+.086*eat*sin(age*11)-.105*play,.152+.48*sleep+.627*eat+.07*pat);
    head.rotation.set(-.143-.292*lookY+eat*(.57+.089*sin(age*11))-.156*pat+.12*sleep,
      .44*lookX*(1-sleep-eat)-.215*sleep+.135*pat*sin(clock*4),-.133+.075*sin(clock*1.44)+.21*pat*sin(clock*4)+.335*sleep);
    tail.rotation.y=.147*sin(clock*2.02)+.21*play-.33*sleep;
    tail.rotation.z=.045+.043*sin(clock*2.7)+.146*play;
    tongue.visible=pat>.7&&sin(clock*5)>.25;
    for(let i=0;i<2;i++){
      const s=i?1:-1, eye=eyes[i],arm=arms[i];
      eye.scale.y=Math.max(.01,1-closed);eye.visible=closed<.79;eye.userData.lid.visible=!eye.visible;
      eye.userData.iris.position.x=-s*.008+lookX*.024;eye.userData.iris.position.y=.006+lookY*.021;
      ears[i].rotation.z=s*(-.218*pat-.19*sleep+.205*Math.pow(Math.max(0,cos(clock*2.75+i)),26));
      const reach=s===side?play*(.58+Math.min(.96,by*.37)+.55*swat):0;
      arm.rotation.set(-reach-1.19*sleep+s*.35*stride*sin(clock*12)-(i?wave*2.52:0),
        0,s*(.045+.55*reach+.11*sleep+(i?wave*(.92+.18*sin(age*13)):0)));
      arm.position.y=1.037-.62*sleep;
      arm.userData.paw.rotation.x=-.41*reach-.33*wave+.83*sleep;
      haunches[i].position.y=.46-.118*sleep;
      haunches[i].scale.y=1-.25*sleep;
      backPaws[i].position.z=.119+.1*sleep;
    }
  }};
}
