(function(){
  'use strict';
  const rods=['6.1','6.2','6.3','6.4','6.5'];
  const front=['5.1','5.2','5.3','5.4'];
  const bracket=['7.1','7.2','7.3','7.4'];
  const lowerCarrier=new Set(['7.1','7.2','7.4','retractable-reel']);
  const levelCarrier=new Set(['7.3','8.1','8.2']);
  const carrierTravelStart=.30;
  const camera=['9.1','9.2','9.3','9.4'];
  const cameraSeat=[-.15,-1.72,0];
  const buttons=['4.8','4.9','4.10','4.11','4.12','4.13'];
  const controlBoards=new Set(['1','2','3']);
  const compute=['8.1','8.2','main-board','cooler','gpio-extension','retractable-plug','retractable-reel'];
  const steps=[
    [rods.slice(0,2),[-62,0,0],3.05,4.0],[rods.slice(0,3),[-66,0,0],2.85,3.82],
    [rods.slice(0,4),[-66,0,0],2.63,3.64],[['6.2'],[-46,0,0],3.75,4.55],
    [['main-board','retractable-plug','cooler','gpio-extension'],[0,38,0],5.85,7.06],
    [['cooler'],[0,25,0],5.23,6.62],[['gpio-extension'],[0,36,0],6.0,6.88],
    [['4.2'],[0,46,0],8.45,9.42],
    [['2','1','3'],[0,52,0],9.45,10.49],[['1','3'],[0,35,0],10.42,11.28],[['3'],[0,32,0],11.12,11.92],
    [['4.15'],[0,32,0],8.46,9.18]
  ];
  const phases=[
    ['拆解总览','杖杆、主机组件、手柄和摄像头分开展示'],
    ['01  杖杆对接','四段杖杆与杖尖沿轴线对接'],
    ['02  主机装配','支架从杖杆侧面就位，下方线盒绕销轴合拢，两处卡扣扣紧'],
    ['03  手柄装配','伸缩线沿底壳线槽穿行，电源和信号线束从下端口引出'],
    ['04  摄像头装配','镜头和前盖沿轴线对合，底座压入手柄卡槽后插接 USB-C'],
    ['装配完成','USB 视频、USB-C 供电、XH 串口与 3.5 mm 耳麦各自接入']
  ];
  const shells=new Set(['4.1','4.3','8.1','8.2','9.1','9.3','9.4']);
  function part(id){
    if(rodOrTip(id))return 'rod';
    if(id==='4.2'||id==='2')return 'power';
    if(camera.includes(id)||id==='camera-usb-c')return 'camera';
    if(id==='retractable-reel'||id==='retractable-plug'||id==='7.4')return 'reel';
    if(compute.includes(id)||bracket.includes(id)||['audio-splitter','fan-xh-plug','host-power-plug','host-uart-plug','host-audio-plug'].includes(id))return 'compute';
    return 'handle';
  }
  function rodOrTip(id){return rods.includes(id)||front.includes(id);}
  function progress(value){const t=Math.min(1,Math.max(0,value));return t*t*(3-2*t);}
  function stillOpen(clock,start,end){return 1-progress((clock-start)/(end-start));}
  function shiftAt(T,clock,amount,carrierShift){
    const positions=new Map();
    // 摄像头先脱开手柄上的卡槽，给上半壳抬起留出空间。
    const handleGap=amount===null?null:progress((amount-.31)/.69);
    const boardGap=amount===null?null:progress((amount-.40)/.60);
    for(const [keys,shift,start,end] of steps){
      const gap=['main-board','cooler','gpio-extension'].includes(keys[0])?boardGap:
        part(keys[0])==='handle'||keys[0]==='4.2'||keys[0]==='2'?handleGap:amount;
      const weight=gap??stillOpen(clock,start,end);
      if(!weight)continue;
      for(const key of keys){
        if(!positions.has(key))positions.set(key,new T.Vector3());
        positions.get(key).addScaledVector(new T.Vector3(...shift),weight);
      }
    }
    for(const id of bracket.concat(compute)){
      const shift=positions.get(id)||new T.Vector3();
      positions.set(id,shift.add(carrierShift));
    }
    // 主机盖先沿原来的两侧导槽抽出，再向上抬，避开导槽边缘。
    const lidGap=amount??stillOpen(clock,7.03,8.13);
    const lidUnseated=amount===null?.60:.27;
    positions.set('8.1',carrierShift.clone().add(new T.Vector3(
      -112*progress(lidGap/lidUnseated),62*progress((lidGap-lidUnseated)/.40),0)));
    if(amount){
      // 杖杆沿手柄底座的轴线退出，底座和线槽压片先装在底壳里。
      for(const id of rods){
        const shift=positions.get(id)||new T.Vector3(-20*amount,0,0);
        positions.set(id,shift.add(new T.Vector3(-56*amount,0,0)));
      }
    }
    // 上半壳留在按键拓展板上方，对齐后再垂直合拢。
    const coverGap=handleGap??stillOpen(clock,11.95,13.27);
    const coverShift=new T.Vector3(0,146*Math.pow(coverGap,.60),-39*progress((coverGap-.28)/.72));
    positions.set('4.3',coverShift);
    // 侧面嵌件先卡在上半壳内，随壳体一起落位。
    positions.set('4.14',coverShift.clone());
    // 扬声器沿喇叭孔的法线装入上壳；扣盖时两者一起移动。
    const speakerGap=handleGap??stillOpen(clock,9.25,10.20);
    positions.set('4.6',coverShift.clone().add(new T.Vector3(0,-11*speakerGap,-11*Math.sqrt(3)*speakerGap)));
    const fittingGap=handleGap??stillOpen(clock,9.05,9.84);
    positions.set('4.5',new T.Vector3(0,63*fittingGap,-36*progress((fittingGap-.22)/.78)));
    // 键帽法兰比孔宽，从壳体内侧沿孔轴装入，再随上半壳落位。
    const buttonGap=handleGap===null?stillOpen(clock,11.38,12.30):progress((handleGap-.16)/.84);
    for(const id of buttons)positions.set(id,coverShift.clone().add(new T.Vector3(0,-22*buttonGap,0)));
    // 摄像头底座进入手柄端部的滑槽，最后一段沿槽竖直压下。
    const mountLift=amount===null?stillOpen(clock,15.78,16.40):progress((amount-.08)/.19);
    const mountReach=amount===null?stillOpen(clock,15.34,15.77):progress((amount-.165)/.145);
    const housingGap=amount===null?stillOpen(clock,14.52,15.35):progress((amount-.47)/.53);
    const opticGap=amount===null?stillOpen(clock,14.51,15.14):progress((amount-.46)/.54);
    const bezelGap=amount===null?stillOpen(clock,15.04,15.50):progress((amount-.41)/.59);
    const mount=new T.Vector3(...cameraSeat).add(new T.Vector3(52*mountReach,50*mountLift,0));
    const body=mount.clone().add(new T.Vector3(36*housingGap,0,0));
    const lens=body.clone().add(new T.Vector3(32*opticGap,0,0));
    positions.set('9.4',mount);
    positions.set('9.1',body);
    positions.set('9.2',lens);
    positions.set('9.3',lens.clone().add(new T.Vector3(24*bezelGap,0,0)));
    // 公头留在手柄出线的一侧，卡座到底后再从下方送入母座。
    const usbGap=amount===null?stillOpen(clock,16.42,16.79):progress(amount/.08);
    positions.set('camera-usb-c',new T.Vector3(...cameraSeat).add(new T.Vector3(0,-12*usbGap,0)));
    return positions;
  }
  function pcbMaterials(T,geometry){
    // 量化后的阻焊、焊盘和封装表面可能同面。按层设置深度偏移，保持器件尺寸和顶点颜色。
    const coatings=[
      [],[0x1a916e,0x21a675],[0x977600],[0xd4ab21,0xefefa6,0xf2c22e,0xffa700],
      [0xdadada],[0xc0c0c0,0xa49d99],[0x404040,0x262626,0x393939],
      [0xffffff,0xefe9da,0xcbd2ef,0x00ff00,0xff0000]
    ];
    const layerByColor=new Map();
    coatings.forEach((colors,layer)=>colors.forEach(color=>layerByColor.set(color,layer)));
    const facesByLayer=coatings.map(()=>[]);
    const {position,color}=geometry.attributes;
    const origin=new T.Vector3(), edgeA=origin.clone(),edgeB=origin.clone(),faceColor=new T.Color();
    for(let i=0;i<position.count;i+=3){
      origin.fromBufferAttribute(position,i);
      edgeA.fromBufferAttribute(position,i+1).sub(origin);
      edgeB.fromBufferAttribute(position,i+2).sub(origin);
      if(edgeA.cross(edgeB).lengthSq()<1e-12)continue;
      const layer=layerByColor.get(faceColor.fromBufferAttribute(color,i).getHex())??0;
      facesByLayer[layer].push(i,i+1,i+2);
    }
    let start=0;
    const materials=facesByLayer.map((faces,layer)=>{
      geometry.addGroup(start,faces.length,layer);
      start+=faces.length;
      return new T.MeshStandardMaterial({
        vertexColors:true,roughness:.82,metalness:.04,polygonOffset:true,
        polygonOffsetFactor:0,polygonOffsetUnits:-2*layer
      });
    });
    geometry.setIndex(facesByLayer.flat());
    return materials;
  }
  async function unpack(T,[id,count,encoded,scale=25]){
    const compressed=Uint8Array.from(atob(encoded),letter=>letter.charCodeAt(0));
    const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const bytes=new DataView(await new Response(stream).arrayBuffer());
    if(bytes.byteLength!==count*12)throw Error('网格长度不符：'+id);
    const xyz=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*3);
    const shade=Array.from({length:256},(_,index)=>T.ColorManagement.toWorkingColorSpace(new T.Color(index/255,index/255,index/255),T.SRGBColorSpace).r);
    for(let vertex=0;vertex<count;vertex++){
      for(let axis=0;axis<3;axis++){
        const index=vertex*3+axis, offset=vertex*12;
        xyz[index]=bytes.getInt16(offset+2*axis,true)/scale;
        normals[index]=bytes.getInt8(offset+6+axis)/127;
        colors[index]=shade[bytes.getUint8(offset+9+axis)];
      }
      if(id==='9.2'&&xyz[vertex*3]>220.87){
        xyz[vertex*3]=220.87+(xyz[vertex*3]-220.87)*.5;
        const length=Math.hypot(normals[vertex*3]*2,normals[vertex*3+1],normals[vertex*3+2])||1;
        normals[vertex*3]*=2/length;normals[vertex*3+1]/=length;normals[vertex*3+2]/=length;
      }
      const red=bytes.getUint8(vertex*12+9),green=bytes.getUint8(vertex*12+10),blue=bytes.getUint8(vertex*12+11);
      if(controlBoards.has(id)&&red===0&&(green===106||green===107)&&blue===163){
        colors.set([shade[22],shade[128],shade[76]],vertex*3);
      }
      const powerXh=id==='2'&&red===26&&green===145&&blue===110&&xyz[vertex*3]<31.06;
      const uartXh=id==='1'&&red===26&&green===140&&blue===105&&xyz[vertex*3]>64.45&&xyz[vertex*3]<74.55&&xyz[vertex*3+2]<-10.4;
      if(powerXh||uartXh)colors.set([shade[239],shade[233],shade[218]],vertex*3);
    }
    if(id==='4.6'){
      for(let corner=0;corner<xyz.length;corner+=9){
        const face=[corner,corner+3,corner+6];
        if(face.every(p=>xyz[p]>150.31)&&face.some(p=>.5*xyz[p+1]+.866*xyz[p+2]>17)){
          for(const p of face)colors.set([shade[27],shade[29],shade[32]],p);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(xyz,3));
    geo.setAttribute('normal',new T.BufferAttribute(normals,3));
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    let options={vertexColors:true,roughness:.52,metalness:.12};
    if(shells.has(id))options={color:id==='8.2'?0xd9d4c8:0xe9e6dc,roughness:.58};
    else if(id==='9.2')options={color:0x242a31,roughness:.36,metalness:.30};
    else if(rods.includes(id))options={color:id==='6.5'?0xc63c31:id==='6.2'?0xe5decd:0xc7d1d9,roughness:.36,metalness:id==='6.5'?.38:.62};
    else if(buttons.includes(id))options={color:0x418b88,roughness:.48};
    else if(bracket.includes(id))options={color:0xd9d6ca,roughness:.63};
    const materials=controlBoards.has(id)||id==='esp32-c3-supermini'?pcbMaterials(T,geo):new T.MeshStandardMaterial(options);
    return [id,new T.Mesh(geo,materials)];
  }
  async function create(T){
    const root=new T.Group(), nodes=new Map(), links=[];
    function material(color,metalness=0,roughness=.48){return new T.MeshStandardMaterial({color,metalness,roughness});}
    const metal=material(0xbac3cb,.66,.32),black=material(0x242b32,.26,.50),graphite=material(0x343e48,.48,.38);
    const green=material(0x1b774e,.13),cream=material(0xf0e7d4),blue=material(0x1a4383,.11,.32);
    const gold=material(0xb79b60,.70,.35),yellow=material(0xe8aa14,.03,.56);
    function mesh(parent,geom,finish,position,rot){
      const object=new T.Mesh(geom,finish);object.position.set(...position);
      if(rot)object.rotation.set(...rot);
      parent.add(object);return object;
    }
    function box(parent,position,dim,finish){return mesh(parent,new T.BoxGeometry(...dim),finish,position);}
    function round(parent,position,radius,depth,finish,axis='y',top=radius){
      const rot=axis==='x'?[0,0,-Math.PI/2]:axis==='z'?[Math.PI/2,0,0]:null;
      return mesh(parent,new T.CylinderGeometry(top,radius,depth,48),finish,position,rot);
    }
    function ring(parent,position,outer,inner,depth,finish,axis='x'){
      const face=new T.Shape();face.absarc(0,0,outer,0,Math.PI*2);
      const opening=new T.Path();opening.absarc(0,0,inner,0,Math.PI*2,true);face.holes.push(opening);
      const geometry=new T.ExtrudeGeometry(face,{depth,bevelEnabled:false,curveSegments:25});
      return mesh(parent,geometry,finish,position,axis==='x'?[0,Math.PI/2,0]:axis==='y'?[-Math.PI/2,0,0]:null);
    }
    function group(id, object=new T.Group()){
      object.name=id;object.userData.id=id;object.userData.part=part(id);object.userData.base=object.position.clone();
      nodes.set(id,object);root.add(object);return object;
    }
    const [[,superMini],...sourceParts]=await Promise.all(
      [window.ESP32_C3_SUPERMINI_MESH,...window.CANE_V2_MESH].map(entry=>unpack(T,entry))
    );
    for(const [id,object] of sourceParts){
      if(buttons.includes(id)){
        // 孔口内侧在 24 mm，1 mm 厚的键帽法兰留 0.06 mm 缝隙。
        object.geometry.computeBoundingBox();
        object.geometry.translate(0,22.94-object.geometry.boundingBox.min.y,0);
      }
      group(id,object);
    }
    // 模块板底贴在载板上，USB‑C 向外露出，天线朝白色排座。
    superMini.name='ESP32-C3 SuperMini';
    superMini.position.set(61.6,9.92,17.4);
    nodes.get('1').add(superMini);

    // STEP 中两处直径 2 mm 的转销共用一条平行于杖杆的轴线。
    const hinge=new T.Vector3(0,2.5,-9.48606), caneAxis=new T.Vector3(1,0,0);
    // 主机盒和盖板原有约 3.19° 的横向偏转。绕转销校平上部，保留上下销轴同心。
    const levelAngle=Math.asin(.055667);
    // 扣舌只在脱钩的一瞬向外弹开。随后由销轴带动卡扣、托架和线盒整体转动。
    const latchSurfaces=['7.1','7.2'].map(id=>{
      const geometry=nodes.get(id).geometry;
      return {geometry,base:geometry.attributes.position.array.slice(),normals:geometry.attributes.normal.array.slice()};
    });
    const latchNormal=new T.Vector3();
    let previousFlex=-1;
    function releaseLatches(flex){
      if(flex===previousFlex)return;
      previousFlex=flex;
      for(const {geometry,base,normals} of latchSurfaces){
        const {position,normal}=geometry.attributes;
        for(let vertex=0;vertex<position.count;vertex++){
          const i=vertex*3, z=base[i+2];
          if(z<=7)continue;
          const along=Math.min(1,(z-7)/6);
          const stretch=1+flex*along*(1-along);
          latchNormal.set(normals[i],normals[i+1],normals[i+2]/stretch).normalize();
          position.setZ(vertex,z+flex*progress(along));
          normal.setXYZ(vertex,latchNormal.x,latchNormal.y,latchNormal.z);
        }
        position.needsUpdate=true;
        normal.needsUpdate=true;
        geometry.computeBoundingBox();
        geometry.computeBoundingSphere();
      }
    }

    // 先绕盖板自身的法线掉头，让长槽朝向 GPIO，再随主机盒一同校平。
    const mainLid=nodes.get('8.1');
    const lidCenter=new T.Vector3(-134.10,37.48,-1.82);
    const lidNormal=new T.Vector3(0,Math.cos(levelAngle),-Math.sin(levelAngle));
    mainLid.geometry.translate(-lidCenter.x,-lidCenter.y,-lidCenter.z);
    mainLid.geometry.applyMatrix4(new T.Matrix4().makeRotationAxis(lidNormal,Math.PI));
    mainLid.geometry.translate(lidCenter.x,lidCenter.y,lidCenter.z);

    const legacy=window.createCaneElectronics(T);
    const board=legacy.find(object=>object.userData.id==='main-board');
    const reel=legacy.find(object=>object.userData.id==='retractable-reel');
    const usb=legacy.find(object=>object.userData.id==='retractable-plug');
    board.position.set(-136.5,19,1.014);group('main-board',board);
    reel.position.set(-134,-21.5,.572);group('retractable-reel',reel);
    reel.children[0].material=material(0xa4afb9,.65,.35);
    usb.position.set(-188.1,26.2,-18.4524);group('retractable-plug',usb);

    const cooler=group('cooler');
    const sink=material(0x2c353f,.58,.39), fanPlastic=material(0x171d23,.06,.46);
    // 薄板和翅片避开主板侧边凸出的 HDMI、USB-C 和 3.5 mm 接口座。
    box(cooler,[-137,22.3,-3],[47,2.4,34],sink);
    box(cooler,[-105,22.3,-8.65],[18,2.4,17.3],sink);
    for(let fin=0;fin<10;fin++){
      const full=fin<6;
      box(cooler,[full?-127.75:-137,26,-16.6+3.2*fin],[full?65.5:47,5.3,1.12],sink);
    }
    for(const [ax,az] of [[-157,-19],[-98,-15.3]]){
      box(cooler,[ax,23.5,az],[8,4.5,8],sink);
      round(cooler,[ax,26,az],1.55,.75,metal);
    }
    const fanX=-130, fanZ=-4;
    ring(cooler,[fanX,29.1,fanZ],14.3,12.3,5.5,fanPlastic,'y');
    for(const dx of [-11.6,11.6])for(const dz of [-11.6,11.6]){
      box(cooler,[fanX+dx,31.9,fanZ+dz],[6,5.4,6],fanPlastic);
      round(cooler,[fanX+dx,34.9,fanZ+dz],1.6,.6,metal);
    }
    round(cooler,[fanX,32,fanZ],4.6,5.0,black);
    for(let blade=0;blade<7;blade++){
      const angle=blade*Math.PI*2/7;
      const profile=new T.Shape();
      profile.moveTo(3.2,-.6);profile.quadraticCurveTo(6,-2,11.7,-4);
      profile.quadraticCurveTo(13.0,-1.0,11.9,1.5);profile.quadraticCurveTo(7,3.1,3.8,2.3);profile.closePath();
      const bladeGeo=new T.ExtrudeGeometry(profile,{depth:.68,bevelEnabled:false});
      bladeGeo.rotateZ(angle);bladeGeo.rotateX(-Math.PI/2);
      mesh(cooler,bladeGeo,graphite,[fanX,32,fanZ]);
    }
    box(cooler,[-115,29,8],[3.8,2.3,2.8],black);

    const extension=group('gpio-extension');
    const gpio={firstX:-97.2,z:26.7,pitch:2.54,columns:13,top:21.6,boardY:29.7};
    const lastX=gpio.firstX-(gpio.columns-1)*gpio.pitch, midX=(lastX+gpio.firstX)/2;
    const male=new T.Group();
    male.position.copy(board.position).negate();
    board.add(male);
    box(male,[midX,gpio.top+1.05,gpio.z],[gpio.columns*gpio.pitch,2.1,5.1],black);
    box(extension,[midX,26.9,gpio.z],[gpio.columns*gpio.pitch,5.6,5.15],black);
    // 展示实物照片中的短排母与旁侧连接区，排母直接对准主板两排针脚。
    const pcb=new T.Shape();
    const outline=[[lastX-3.2,24],[lastX-3.2,29.4],[lastX-2.1,30.5],[-92.5,30.5],[-91.4,29.4],[-91.4,9.6],[-92.6,8.4],[-112.7,8.4],[-113.8,9.6],[-113.8,23.0],[-114.8,24]];
    outline.forEach(([x,z],index)=>pcb[index?'lineTo':'moveTo'](x,-z));
    pcb.closePath();
    const extPcb=new T.ExtrudeGeometry(pcb,{depth:1.5,bevelEnabled:false});
    mesh(extension,extPcb,green,[0,gpio.boardY,0],[-Math.PI/2,0,0]);
    for(let pin=0;pin<gpio.columns;pin++)for(const zz of [gpio.z-gpio.pitch/2,gpio.z+gpio.pitch/2]){
      const xx=gpio.firstX-pin*gpio.pitch;
      box(male,[xx,24.0,zz],[.64,4.8,.64],gold);
      round(extension,[xx,31.35,zz],.68,.35,metal);
    }
    const fanSocket=[-113.2,32.7,15.6], uartSocket=[-91.3,32.7,14.6];
    box(extension,[-102.6,31.8,17.9],[4.8,1.15,4.8],black);
    for(let smd=0;smd<6;smd++)box(extension,[-109.7+smd*2.6,31.8,22.25],[1.25,.65,1.0],metal);

    const cell=group('4.2');
    const centerPairs=[[-9,-8.15],[9,-8.15],[0,7.44]];
    for(const [z,y] of centerPairs){
      round(cell,[148.36,y,z],9,65,blue,'x');
      for(const end of [115.69,181.03]){
        round(cell,[end,y,z],8.28,.34,metal,'x');
        ring(cell,[end-.17,y,z],9.16,7.9,.4,blue);
      }
    }
    const wrap=new T.Shape();
    let previous=null;
    for(let idx=0;idx<144;idx++){
      const angle=idx*Math.PI*2/144, ny=Math.sin(angle), nz=-Math.cos(angle);
      const center=centerPairs.reduce((best,candidate)=>candidate[0]*nz+candidate[1]*ny>best[0]*nz+best[1]*ny?candidate:best);
      const point=[-center[0]+9.17*Math.cos(angle),center[1]+9.17*ny];
      if(previous===null)wrap.moveTo(...point);else wrap.lineTo(...point);
      previous=point;
    }
    wrap.closePath();
    const film=new T.ExtrudeGeometry(wrap,{depth:63.7,bevelEnabled:false,steps:1});
    mesh(cell,film,material(0x244f8c,.08,.39),[116.5,0,0],[0,Math.PI/2,0]);
    for(const end of [115.44,181.27]){
      box(cell,[end,-8.1,0],[.30,3.8,21.4],metal);
      box(cell,[end,-.4,0],[.30,15.3,3.95],metal);
      for(const [z,y] of centerPairs)for(const dz of [-.98,.98])round(cell,[end+(end<150?-.18:.18),y,z+dz],.48,.12,graphite,'x');
    }

    const yellowPlug=new T.Group();
    yellowPlug.position.set(89.6,-9.4,-.7);
    cell.add(yellowPlug);
    const connectorShape=new T.Shape();
    connectorShape.moveTo(-6,-3.8);connectorShape.lineTo(6,-3.8);connectorShape.lineTo(6,1.65);
    connectorShape.lineTo(4,3.85);connectorShape.lineTo(-4,3.85);connectorShape.lineTo(-6,1.65);connectorShape.closePath();
    for(const gap of [-2.9,2.9]){
      const opening=new T.Path();opening.absarc(gap,0,2.03,0,Math.PI*2,true);connectorShape.holes.push(opening);
      ring(yellowPlug,[-3.28,0,gap],1.88,1.38,4.8,gold);
    }
    mesh(yellowPlug,new T.ExtrudeGeometry(connectorShape,{depth:7.1,bevelEnabled:true,bevelThickness:.35,bevelSize:.35,bevelSegments:2}),yellow,[-3.55,0,0],[0,Math.PI/2,0]);
    const power=nodes.get('2');
    box(power,[81.79,-9.4,-.7],[7.78,8.0,11.5],black);

    const optic=nodes.get('9.2');
    const lensY=21.8038,lensZ=.5;
    const glass=material(0x172f3f,.46,.16);
    ring(optic,[229.05,lensY,lensZ],10.7,8.3,1.12,black);
    ring(optic,[230.17,lensY,lensZ],8.36,7.22,.20,graphite);
    ring(optic,[230.34,lensY,lensZ],7.51,6.66,.23,black);
    mesh(optic,new T.SphereGeometry(7.0,40,28),glass,[229.74,lensY,lensZ]).scale.set(.14,1,1);
    for(let ridge=0;ridge<3;ridge++)ring(optic,[226.3+ridge*.67,lensY,lensZ],10.58,10.30,.22,graphite);
    // 摄像头母座嵌在挂钩对面的底面；延长线公头与壳体开孔同轴。
    const cameraPort=[210.36,3.8,.48];
    const housing=nodes.get('9.1');
    const cameraPlug=group('camera-usb-c');
    function capsulePath(path,width,height){
      const r=height/2, straight=(width-height)/2;
      path.moveTo(r,-straight);path.lineTo(r,straight);
      path.absarc(0,straight,r,0,Math.PI,false);
      path.lineTo(-r,-straight);path.absarc(0,-straight,r,Math.PI,Math.PI*2,false);path.closePath();
      return path;
    }
    function capsule(parent,center,width,height,depth,finish,opening,rot){
      const profile=capsulePath(new T.Shape(),width,height);
      if(opening)profile.holes.push(capsulePath(new T.Path(),...opening));
      return mesh(parent,new T.ExtrudeGeometry(profile,{depth,bevelEnabled:false,curveSegments:10}),finish,center,rot);
    }
    const [portX,portY,portZ]=cameraPort;
    const underside=[Math.PI/2,0,0];
    capsule(housing,[portX,5.32,portZ],9.10,3.47,1.52,metal,[8.06,2.66],underside);
    capsule(housing,[portX,5.50,portZ],8.06,2.66,.22,black,undefined,underside);
    box(housing,[portX,4.78,portZ],[.51,1.0,6.4],graphite);
    for(let pin=0;pin<10;pin++)box(housing,[portX+.29,4.62,portZ+(pin-4.5)*.53],[.07,.38,.25],gold);
    capsule(cameraPlug,[portX,4.62,portZ],7.86,2.46,1.64,metal,[7.15,1.76],underside);
    capsule(cameraPlug,[portX,3.30,portZ],10.15,4.7,6.95,black,undefined,underside);
    round(cameraPlug,[portX,-4.42,portZ],1.44,1.55,black);
    const cameraLeadEnd=[portX,-5.18,portZ];

    const xMinus=-Math.PI/2,xPlus=Math.PI/2,zMinus=Math.PI;
    function connectorFrame(parent,point,yaw){
      const frame=new T.Group();
      frame.position.set(...point).sub(parent.position);
      frame.rotation.y=yaw;
      parent.add(frame);
      return frame;
    }
    function routeEnd(frame,depth,offset=0){
      const p=new T.Vector3(offset,0,depth).applyAxisAngle(new T.Vector3(0,1,0),frame.rotation.y);
      return p.add(frame.position).add(frame.parent.position).toArray();
    }
    function xhSocket(parent,point,pins,yaw){
      const frame=connectorFrame(parent,point,yaw),width=(pins-1)*2.54+2.4;
      box(frame,[0,0,-4.1],[width,4.4,1.2],cream);
      box(frame,[0,-1.9,-2.0],[width,.6,4.0],cream);
      for(const side of [-1,1]){
        box(frame,[side*(width-.56)/2,0,-1.85],[.56,4.4,4],cream);
        box(frame,[side*width*.37,1.86,-2],[width*.22,.6,4],cream);
      }
      for(let n=0;n<pins;n++)box(frame,[(n-(pins-1)/2)*2.54,-.24,-2.17],[.6,.6,2.78],gold);
    }
    function xhPlug(parent,point,pins,yaw,depth=4.1){
      const frame=connectorFrame(parent,point,yaw),width=(pins-1)*2.54+1.9;
      box(frame,[0,0,depth/2],[width,3.24,depth],cream);
      box(frame,[0,1.65,depth*.44],[width*.40,.68,depth*.45],cream);
      return frame;
    }
    function audioPlug(parent,point,yaw,band,down=false){
      const frame=connectorFrame(parent,point,yaw);
      capsule(frame,[0,0,-4.6],3.5,3.5,4.45,gold);
      for(const marker of [-3.6,-2.55,-1.42])capsule(frame,[0,0,marker],3.54,3.54,.21,black);
      capsule(frame,[0,0,0],5.7,5.7,7.7,black);
      if(band)capsule(frame,[0,0,.85],5.75,5.75,.75,band);
      if(!down)return routeEnd(frame,7.7);
      round(frame,[0,-2.3,6.25],1.65,3.7,black);
      const tail=routeEnd(frame,6.25);
      tail[1]-=4.15;
      return tail;
    }
    function audioSocket(parent,point,band,yaw){
      const frame=connectorFrame(parent,point,yaw);
      capsule(frame,[0,0,-9.5],7.1,7.1,9.5,black,[3.55,3.55]);
      capsule(frame,[0,0,-.85],7.15,7.15,.85,band,[3.55,3.55]);
      return routeEnd(frame,-9.5);
    }

    const controller=nodes.get('1'), speaker=nodes.get('4.6');
    xhSocket(extension,fanSocket,4,xMinus);
    xhSocket(extension,uartSocket,3,xPlus);
    const plugMotion=new Map();
    function movingPlug(id,heldBy,socketOn,pull,start,end,unplugAt){
      plugMotion.set(id,{heldBy,socketOn,pull:new T.Vector3(...pull),start,end,unplugAt});
      return group(id);
    }
    const fanEnd=movingPlug('fan-xh-plug','cooler','gpio-extension',[-3.6,0,0],6.78,7.08);
    const uartEnd=movingPlug('host-uart-plug','4.1','gpio-extension',[6.5,0,0],7.74,8.36);
    const fanPlug=xhPlug(fanEnd,fanSocket,4,xMinus,3.1);
    const uartHost=xhPlug(uartEnd,uartSocket,3,xPlus,3.2);
    const uartHand=xhPlug(controller,[69.5,11.86,-17.35],3,zMinus,1.95);
    const controlEnd=movingPlug('control-xh-plug','2','1',[-3.6,0,0],11.18,11.68);
    const controlInput=xhPlug(controlEnd,[37.55,12.52,1.35],2,xMinus,4.15);
    const controlPower=xhPlug(power,[26.8,-7.76,-.14],2,xMinus,3.95);
    const speakerPower=xhPlug(power,[26.8,-7.76,7.86],2,xMinus,3.95);
    xhSocket(speaker,[134.36,8.5,16.5],3,xMinus);
    const speakerInput=xhPlug(speaker,[134.34,8.5,16.5],3,xMinus,4.0);

    // Orange Pi 5 官方模型中，供电 C 口位于 6 号件，3.5 mm 耳麦口位于 8 号件。
    const powerEnd=movingPlug('host-power-plug','4.1','main-board',[0,0,-12.2],7.75,8.37,.12);
    const audioEnd=movingPlug('host-audio-plug','audio-splitter','main-board',[0,0,-12.2],7.96,8.50,.12);
    plugMotion.set('retractable-plug',{heldBy:'main-board',socketOn:'main-board',pull:new T.Vector3(-10,0,0),start:7.14,end:7.66,unplugAt:.12});
    const powerC=connectorFrame(powerEnd,[-98,20.45,-30.95],zMinus);
    const acrossBoard=[0,0,Math.PI/2];
    capsule(powerC,[0,0,-2.5],7.86,2.48,2.35,metal,undefined,acrossBoard);
    capsule(powerC,[0,0,0],10.2,4.8,8.85,black,undefined,acrossBoard);
    round(powerC,[0,-2.3,7.25],1.45,3.6,black);
    const hostPowerTail=routeEnd(powerC,7.25);
    hostPowerTail[1]-=4.10;
    const splitter=group('audio-splitter');
    const audioBand=material(0x3a7166),micBand=material(0x875761);
    const speakerJunction=[-105.8,1.6,-19.2],micJunction=[-105.8,1.6,-27.1];
    const splitterOutput=audioPlug(audioEnd,[-108.53,21.9,-32.04],zMinus,undefined,true);
    const splitterYaw=1.02;
    const splitterSpeaker=audioSocket(splitter,speakerJunction,audioBand,splitterYaw);
    const splitterMic=audioSocket(splitter,micJunction,micBand,splitterYaw);
    const hostAudioTail=audioPlug(splitter,speakerJunction,splitterYaw,audioBand);
    const hostMicTail=audioPlug(splitter,micJunction,splitterYaw,micBand);

    function addLink(id,category,from,to,points,colors,radius,width,anchors){
      colors.forEach((color,index)=>{
        const pathMesh=new T.Mesh(new T.BufferGeometry(),material(color,.05,.52));
        pathMesh.frustumCulled=false;
        pathMesh.name=id;pathMesh.userData={id,part:category,from,to};
        root.add(pathMesh);links.push({mesh:pathMesh,from,to,points,radius,width,anchors:anchors||[[0,from],[points.length-1,to]],index,count:colors.length});
      });
    }
    addLink('battery-leads','power','4.2','4.2',[[116.1,-10,-.7],[109,-12,-.7],[104,-10,-.7],[97,-9.6,-.7],[93.1,-9.45,-.7]],[0xb92c25,0x202125],.82);
    addLink('fan-leads','compute','cooler','fan-xh-plug',[[-115.4,29,8],[-119.3,30.8,9.0],[-120.9,32.7,12.2],routeEnd(fanPlug,3.1)],
      [0x2b2c31,0x743d39,0x526453,0x8a754c],.29);
    addLink('reel-usb','reel','retractable-reel','retractable-plug',[[-164.6,-17.0,.57],[-173,-17,1],[-184,-15,-6],[-191,-12,-14],[-197,-2,-18.45],[-202,15,-18.45],[-202.6,26.2,-18.45]],[0x252b31],1.04,2.1,
      [[0,'retractable-reel'],[2,'retractable-reel'],[6,'retractable-plug']]);

    // 摄像头线单独从线盒出线，沿手柄下侧转入原有线槽。
    box(reel,[30.45,.9,-.572],[.9,2.9,6.3],black);
    const gripEntry=[8,-20.6,0];
    const reelRoute=[
      [-103.1,-20.6,0],[-96.8,-20.13,4.33],[-84,-18.52,8.49],[-63,-16.15,10.62],
      [-43,-15.09,12.25],[-26,-15.43,12.32],[-13.2,-17.62,8.31],[-3,-20.6,0],gripEntry
    ];
    addLink('reel-camera-usb','camera','retractable-reel','4.1',reelRoute,[0x222831],.54,2.5,
      [[0,'retractable-reel'],[7,'4.1'],[reelRoute.length-1,'4.1']]);
    const cameraCord=[gripEntry,[68,-20.6,0],[102,-20.6,0],[164,-20.6,0],[194,-20.6,0],[197.3,-20.6,0],
      [201,-20.4,.2],[207.1,-20.5,.4],[210.36,-17,.48],cameraLeadEnd];
    addLink('camera-usb-lead','camera','4.1','camera-usb-c',cameraCord,[0x222831],.54,2.5,
      [[0,'4.1'],[6,'4.1'],[7,'camera-usb-c'],[cameraCord.length-1,'camera-usb-c']]);

    // 电源板两个 2 针白座分别供手柄主控和扬声器；扬声器供电与音频由同一 3 针插头收拢。
    addLink('control-power','handle','2','control-xh-plug',[routeEnd(controlPower,3.95),[20.9,-5.7,.2],[19.8,2.0,.34],
      [23.5,9.8,.73],routeEnd(controlInput,4.15)],[0xc14d44,0x272b30],.45);
    // 扬声器线束从电池前端抬起，再贴着电池侧上方进入扬声器接头。
    addLink('speaker-power','handle','2','4.6',[routeEnd(speakerPower,3.95),[19.1,-9.4,8.4],[25,-8.7,12.3],
      [36,-6.9,12.4],[48,-7.3,12.9],[74,-7.6,12.15],[99,-5.6,13.0],[108,.7,14.0],
      [116,4.8,15.6],[124,6.5,16.6],[129,8.45,15.4],routeEnd(speakerInput,4.0,-1.27)],
      [0xb7443b,0x282a30],.46,undefined,[[0,'2'],[3,'4.1'],[6,'4.1'],[7,'4.6'],[11,'4.6']]);
    const splitJoin=[-120.8,2.2,-24.3];
    box(splitter,splitJoin,[4.1,3.3,4.2],black);
    addLink('speaker-splitter','compute','audio-splitter','audio-splitter',[splitterSpeaker,[-117.8,1.89,-24.4],splitJoin],[0x262c33],.65);
    addLink('mic-splitter','compute','audio-splitter','audio-splitter',[splitterMic,[-117.7,1.65,-29.6],[-120.5,2.04,-27.2],splitJoin],[0x262c33],.61);
    addLink('splitter-trunk','compute','audio-splitter','host-audio-plug',[splitJoin,[-118.5,1.7,-30.0],[-113.6,3.1,-35.8],[-110.1,7.0,-38.2],[-108.76,12.0,-38.4],splitterOutput],[0x252c33],.75,undefined,
      [[0,'audio-splitter'],[2,'audio-splitter'],[5,'host-audio-plug']]);

    // 四条功能线各自走线，出手柄时并排，靠主机端按接口方向分开。
    const parallelRun=[
      [4,-.5,20.39,.96],[-9,-1.82,19.75,1.19],[-25,-4.38,17.85,1.38],
      [-45,-7.37,15.62,1.53],[-64,-9.62,13.75,1.61],[-80,-11.4,12.77,1.57]
    ];
    const harness=[
      ['host-power','power','2','host-power-plug',[[31.1,-9.9,-8.5],[21.2,-10.2,-3.0],[18.3,-7.4,11.1]],
        [[-92.6,-13.2,7.4],[-97.0,-10.4,-3.6],[-97.5,-7.5,-16.2],[-97.7,-2.9,-28.7],[-97.5,2.3,-35.3],[-97.7,7.5,-37.7],[-98,12.4,-38.2],hostPowerTail],-2.35,-1.35,0x34373e,.57],
      ['host-uart','handle','1','host-uart-plug',[routeEnd(uartHand,1.95),[67,8.55,-19.0],[61.0,7.3,-18.2],[52,4.4,-15.4],[36,4.0,-13.3],[20.5,2.4,-13.6],[17.6,.8,-3.6],[18.8,-.6,13.0]],
        [[-84.6,-8.1,14.7],[-79.5,-1.2,14.6],[-78.8,9.9,14.6],[-79.2,22.2,14.6],[-81.7,29.0,14.6],[-85.0,32.15,14.6],routeEnd(uartHost,3.2)],-.78,1.68,0x303944,.52],
      ['host-audio','handle','4.6','audio-splitter',[routeEnd(speakerInput,4.0,2.54),[125,8.3,18.9],
        [116,7.1,16.8],[108,3.6,14.3],[101,1.4,15.6],[93,-.7,17.1],[74,-3.5,19.1],[55,-7.2,19.4],[33,-3.8,20.2]],
        [[-90.6,-10.2,9.51],[-95.2,-9.4,3.2],[-96.2,-8.4,-4.8],[-97.4,-3.05,-11.91],hostAudioTail],.68,.50,0x232930,.54],
      ['host-mic','handle','4.15','audio-splitter',[[187.85,-.75,7],[186.55,-.75,7],
        [184.85,-2.2,5.35],[184.55,-9.3,1.6],[183.85,-17.9,-7.4],[181.6,-18.6,-7.65],
        [168,-18.65,-7.55],[144,-18.65,-7.6],[115.2,-18.65,-7.65],[109,-18.0,-8.0],
        [102,-15.5,-9.3],[98,-11.9,-8.4],[92,-7.4,-3.6],[88,-4.0,8.3],
        [82,-3.0,16.5],[55,-6.05,19.5],[31,-2.2,20.4]],
        [[-89.65,-8.3,7.95],[-93.4,-8.2,1.7],[-94.4,-7.1,-7.0],[-96.4,-2.04,-17.67],hostMicTail],2.05,-.96,0x3a414a,.52]
    ];
    for(const [id,category,from,to,inside,outside,y,lateral,color,radius] of harness){
      const entry=[[23,y,20.60],[17,y,20.65],[11,y,20.63]];
      const span=parallelRun.map(([x,centerY,z,spread],index)=>[x,centerY+y*spread,z+lateral*index/(parallelRun.length-1)]);
      const start=inside.length+entry.length;
      const split=start+span.length;
      const points=inside.concat(entry,span,outside);
      // 跨杖杆的线段保持在杖杆外侧，转入机盒的线段沿各自的接头方向弯曲。
      const outsideAnchors=id==='host-power'?[[split+2,null],[split+4,'8.2'],[split+6,to]]:
        id==='host-uart'?[[split+1,null],[split+5,to]]:[[split+1,null]];
      const insideAnchors=id==='host-uart'?[[4,from],[7,'4.1']]:
        id==='host-mic'?[[1,from],[3,'4.1']]:id==='host-audio'?[[3,from],[4,'4.1']]:[[2,'4.1']];
      addLink(id,category,from,to,points,[color],radius,undefined,
        [[0,from],...insideAnchors,[start,'4.1'],[split-1,null],...outsideAnchors,[points.length-1,to]]);
    }

    const offsets=new Map();
    const zero=new T.Vector3(), cablePoint=new T.Vector3(), cableEnd=new T.Vector3();
    let previousClock=NaN,previousAmount=null;
    function applyPose(clock,amount){
      if(clock===previousClock&&amount===previousAmount)return;
      previousClock=clock;
      previousAmount=amount;
      const carrierGap=amount??(1-progress((clock-6.12)/1.78));
      const opening=progress(carrierGap/carrierTravelStart);
      const travel=progress((carrierGap-carrierTravelStart)/(1-carrierTravelStart));
      const degrees=62*opening;
      const swing=T.MathUtils.degToRad(degrees);
      // 旋开时抬起销轴，让内弧避开杖杆；扣钩越过杖杆后再沿侧面取出。
      const relief=6.5*Math.pow(opening,1.8)*(1-progress((travel-.30)/.70));
      const next=shiftAt(T,clock,amount,new T.Vector3(0,relief,-78*travel));
      const angleFor=id=>lowerCarrier.has(id)?swing:levelCarrier.has(id)?levelAngle:0;
      function placePoint(out,point,id){
        const angle=angleFor(id);
        out.copy(point);
        if(angle)out.sub(hinge).applyAxisAngle(caneAxis,angle).add(hinge);
        return out.add(offsets.get(id)||zero);
      }
      releaseLatches(1.65*progress(degrees/2)*(1-progress((degrees-10)/6)));
      for(const [id,node] of nodes){
        let shift=next.get(id)||zero;
        const mate=plugMotion.get(id);
        if(mate){
          // 插头先随线束端移动，等插座归位后从拔出方向套入。
          const whoHolds=next.get(mate.heldBy)||zero, socketShift=next.get(mate.socketOn)||zero;
          if(amount!==null){
            const unplug=mate.unplugAt?progress(amount/mate.unplugAt):amount;
            shift=socketShift.clone().addScaledVector(mate.pull,unplug);
          }else{
            const inserted=progress((clock-mate.start)/(mate.end-mate.start));
            const hostSocket=id.startsWith('host-');
            // 主机端插头等在各自插座的拔出方向上，避免从盒壁中间横着穿过去。
            shift=(hostSocket?socketShift.clone():whoHolds.clone().lerp(socketShift,inserted)).addScaledVector(mate.pull,1-inserted);
          }
        }
        if(id==='audio-splitter'){
          shift=(next.get('8.2')||zero).clone();
          // 转接头随线束移到托架侧边，避开线盒旋开的范围。
          shift.x+=24*progress(carrierGap/.13);
        }
        if(id==='4.2'){
          const socketShift=next.get('2')||zero;
          const plugWeight=amount===null?progress((clock-10.38)/.48):0;
          const plugDisplacement=socketShift.clone().sub(shift).multiplyScalar(plugWeight);
          plugDisplacement.x+=3.4*(amount??(1-plugWeight));
          yellowPlug.position.set(89.6,-9.4,-.7).add(plugDisplacement);
          yellowPlug.userData.offset=plugDisplacement;
        }
        offsets.set(id,shift);
        placePoint(node.position,node.userData.base,id);
        if(lowerCarrier.has(id)||levelCarrier.has(id))node.rotation.x=angleFor(id);
      }
      for(const link of links){
        const {mesh,points,radius,width,anchors,index,count}=link;
        let section=0;
        const route=points.map((point,idx)=>{
          if(idx>anchors[section+1][0])section++;
          const [first,from]=anchors[section], [last,to]=anchors[section+1];
          const blend=(idx-first)/(last-first);
          const weight=anchors.length>2?progress(blend):blend;
          cablePoint.set(...point);
          const location=placePoint(new T.Vector3(),cablePoint,from).lerp(placePoint(cableEnd,cablePoint,to),weight);
          location.z+=(index-(count-1)/2)*radius*2.1;
          if(amount){
            if(mesh.name==='splitter-trunk'&&idx>=2&&idx<=4)location.z-=6*Math.sqrt(amount);
            if((mesh.name==='host-audio'||mesh.name==='host-mic')&&idx>=points.length-5&&idx<=points.length-3){
              location.y-=7*progress((amount-.34)/.66);
            }
          }
          if(mesh.name==='battery-leads')location.addScaledVector(yellowPlug.userData.offset,idx/(points.length-1));
          return location;
        });
        const spine=new T.CatmullRomCurve3(route);
        const geometry=new T.TubeGeometry(spine,Math.max(16,points.length*6),radius,8,false);
        if(width){
          const coords=geometry.attributes.position, side=new T.Vector3(), radial=new T.Vector3(), vertex=new T.Vector3();
          const segments=geometry.parameters.tubularSegments;
          for(let frame=0;frame<=segments;frame++){
            const point=spine.getPointAt(frame/segments), tangent=geometry.tangents[frame];
            side.set(0,0,1).addScaledVector(tangent,-tangent.z);
            if(side.lengthSq()<.04)side.copy(geometry.binormals[frame]);
            side.normalize();
            for(let ringVertex=0;ringVertex<9;ringVertex++){
              const k=frame*9+ringVertex;
              vertex.fromBufferAttribute(coords,k);radial.copy(vertex).sub(point);
              vertex.addScaledVector(side,radial.dot(side)*(width-1));coords.setXYZ(k,...vertex.toArray());
            }
          }
          geometry.computeVertexNormals();
        }
        mesh.geometry.dispose();mesh.geometry=geometry;
        mesh.userData.endpoints=[route[0].toArray(),route[route.length-1].toArray()];
      }
    }
    function inspect(){
      return [...nodes.values(),...links.map(link=>link.mesh)].map(node=>({id:node.userData.id,part:node.userData.part,base:node.userData.base?.toArray(),position:node.position.toArray(),endpoints:node.userData.endpoints}));
    }
    function seek(clock){applyPose(clock,null);}
    function setExploded(amount){applyPose(0,Math.min(1,Math.max(0,amount)));}
    seek(21);
    return {root,nodes,links,seek,setExploded,inspect,gpio,cameraPort};
  }
  window.CaneAssemblyV2={create,phases};
})();
