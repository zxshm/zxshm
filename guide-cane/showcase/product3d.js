/* 基于用户总装 STEP 的真实三维展示；拆解位移只服务于结构观察。 */
window.startViewer = async function(data){
  'use strict';
  var canvas=document.getElementById('model-canvas'),surface=document.getElementById('model-surface');
  var stageBox=document.getElementById('product-explorer');
  var T=window.THREE,renderer;
  try{renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'});}
  catch(error){error.viewerMessage='浏览器无法启动 WebGL，请启用硬件加速或查看装配视频。';throw error;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  var scene=new T.Scene(),camera=new T.PerspectiveCamera(32,2,1,8000);
  var pivot=new T.Group(),model=new T.Group();pivot.add(model);scene.add(pivot);
  scene.add(new T.HemisphereLight(0xc8ecff,0x152437,1.0));
  [[0xffffff,2.2,200,500,500],[0x66d9e1,1.3,-400,100,-200],[0xe9f1ff,.8,100,-200,400]].forEach(function(v){var light=new T.DirectionalLight(v[0],v[1]);light.position.set(v[2],v[3],v[4]);scene.add(light);});
  // 柔和的摄影棚反射，让壳体曲面和机械细节在深色背景中保持清楚。
  var environment=[];
  for(var face=0;face<6;face++){
    var texture=document.createElement('canvas');texture.width=256;texture.height=256;
    var ctx=texture.getContext('2d'),gradient=ctx.createLinearGradient(0,0,256,256);
    gradient.addColorStop(0,'#577686');gradient.addColorStop(.42,face===2?'#ffffff':'#c4d2d8');gradient.addColorStop(.60,'#273d4e');gradient.addColorStop(1,'#101e2e');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);environment.push(texture);
  }
  var env=new T.CubeTexture(environment);env.needsUpdate=true;scene.environment=env;
  var meshes=[],movingNodes=[],explode=0,view='core',selected=null,hovered=null;
  var angle=new T.Vector3(.72,-.28,-.10),targetAngle=angle.clone(),distance=560,targetDistance=560,zoom=1,centerX=33,playback=null;
  var cardOffset=0,raycaster=new T.Raycaster(),pointer=new T.Vector2(),lastTime=performance.now();
  var pan=new T.Vector2(),targetPan=new T.Vector2(),gesture='rotate';
  var frameHandle=0,focusMode=false,savedView=null,focusCenter=new T.Vector3(),targetFocus=new T.Vector3(),highlightState='';
  var focusedNodes=[],imageRequest=0;
  function wake(){if(!frameHandle){lastTime=performance.now();frameHandle=requestAnimationFrame(render);}}
  var parts={
    rod:{title:'折叠杖杆',line:'四节杖杆连接后使用，分段后可折叠收纳。',tags:['四段杖杆','独立杖尖'],gallery:[['rods-v2.jpg','折叠杖杆实物']]},
    compute:{title:'主机与散热',line:'散热装甲覆盖处理器。拓展板插接主板排针，接入 4 针散热线和 3 针串口线。',tags:['杖身计算主机','GPIO 插接 · 短风扇线'],gallery:[['board-v2.jpg','杖身计算板实物'],['cooler-v2.jpg','散热与拓展板'],['housing-v2.jpg','主机盒与支架']]},
    handle:{title:'手柄交互',line:'手柄顶部六键用于常用操作。底壳设摄像头线槽，手柄下端侧口引出电源、串口、音频和麦克风线。',tags:['六键按键板','内外壳与控制板'],gallery:[['handle-outside-v2.jpg','手柄外壳外侧'],['handle-inside-v2.jpg','手柄外壳内侧'],['buttons-v2.jpg','手柄按键板'],['controller-v2.jpg','手柄主控板']]},
    camera:{title:'摄像头模块',line:'摄像头底座沿手柄端部的卡槽压入。伸缩线穿过手柄底壳线槽，接到挂钩对面的内嵌 USB-C。',tags:['短镜筒','底面内嵌 USB-C'],gallery:[['camera-v2.jpg','手柄摄像头实物'],['wireless-current.png','无线摄像头组件']]},
    power:{title:'电池与电源',line:'三节 18650 三角叠放，通过黄色双圆孔 2-pin 接电源板，两路 2 针 XH 分别供手柄主控和扬声器。',tags:['局部塑封 · 镍片点焊','短线束'],gallery:[['battery-v2.jpg','电池外观示意'],['power-v2.jpg','电源板正面'],['power-reverse-v2.jpg','电源板反面']]},
    reel:{title:'伸缩线盒',line:'线盒靠杖体的一侧接开发板 USB-A，另一侧出伸缩线，沿手柄底壳线槽接至末端摄像头。',tags:['杖体端接主板 USB-A','手柄端伸缩线走底壳线槽'],gallery:[['reel-v2.jpg','线盒实物'],['camera-v2.jpg','手柄摄像头实物']]}
  };
  // 底部快捷入口保留总览，模型表面的零件按对应实物独立打开。
  var componentDetails={
    keypad:{group:'handle',ids:['3','4.8','4.9','4.10','4.11','4.12','4.13'],title:'手柄按键拓展板',line:'通过 2×5 排针叠插在手柄主控板上。六个键帽由上半壳内侧装入，分别对准拓展板上的开关。',gallery:[parts.handle.gallery[2]]},
    controller:{group:'handle',ids:['1'],title:'手柄主控板',line:'ESP32-C3 SuperMini 读取按键，通过 3 针 XH 串口连到主机拓展板。',gallery:[parts.handle.gallery[3]]},
    'handle-shell':{group:'handle',ids:['4.1','4.3'],title:'手柄外壳',line:'上下壳包围握持区和电池舱，下壳预留伸缩线走线通道。',gallery:parts.handle.gallery.slice(0,2)},
    'guide-cover':{group:'handle',ids:['4.4','4.7'],title:'伸缩线槽盖',line:'两段槽盖固定手柄内的伸缩线，引导线缆从手柄末端出线。',gallery:[]},
    'handle-fitting':{group:'handle',ids:['4.5','4.14','10.1'],title:'手柄安装件',line:'安装件位于手柄内侧和端部，用于定位或固定其他部件。',gallery:[]},
    speaker:{group:'handle',ids:['4.6','host-audio'],title:'扬声器组件',line:'模块通过 XH 供电，音频插头接到主机的 3.5 mm 一分二转接线。',gallery:[['speaker-current.png','扬声器组件实物']]},
    microphone:{group:'handle',ids:['4.15','host-mic'],title:'麦克风组件',line:'采集语音，3.5 mm 插头接入耳麦转接线的麦克风分支。',gallery:[['microphone-current.png','麦克风组件实物']]},
    'orange-pi':{group:'compute',ids:['main-board'],title:'杖身计算板',line:'在本机处理道路画面，使用 USB-C 供电，通过 USB-A 接方形伸缩线盒。',gallery:[parts.compute.gallery[0]]},
    cooler:{group:'compute',ids:['cooler','fan-xh-plug','fan-leads'],title:'散热装甲与风扇',line:'散热装甲贴合处理器，风扇以 4 针短线接拓展板 CN1。',gallery:[parts.compute.gallery[1]]},
    'gpio-extension':{group:'compute',ids:['gpio-extension'],title:'GPIO 拓展板',line:'排母插接主板 GPIO 排针；CN1 接散热风扇，CN2 接手柄串口。',gallery:[parts.compute.gallery[1]]},
    'host-case':{group:'compute',ids:['7.1','7.2','7.3','8.1','8.2'],title:'主机盒与支架',line:'松开两处卡扣后，下方伸缩线盒绕销轴旋开，支架可从杖杆侧面整组取下。',gallery:[parts.compute.gallery[2]]},
    'power-board':{group:'power',ids:['2'],title:'电源控制板',line:'电池由黄色 2 针接头接入，板上的两路白色 XH 分别供手柄主控板和扬声器。',gallery:parts.power.gallery.slice(1)},
    battery:{group:'power',ids:['4.2','battery-leads'],title:'三节 18650 电池组',line:'三节电芯三角叠放，通过黄色 2 针插头接到电源板。',gallery:[parts.power.gallery[0]]},
    'wired-camera':{group:'camera',ids:['9.1','9.2','9.3','9.4','camera-usb-c','camera-usb-lead'],title:'手柄有线摄像头',line:parts.camera.line,gallery:[parts.camera.gallery[0]]},
    'reel-box':{group:'reel',ids:['retractable-reel','7.4','retractable-plug','reel-usb','reel-camera-usb'],title:'方形伸缩线盒',line:parts.reel.line,gallery:[parts.reel.gallery[0]]},
    'rod-joint':{group:'rod',ids:['5.1','5.2','5.3','5.4'],title:'杖杆接合件',line:'固定杖杆靠手柄的一端，并与主机盒附近的支架相配合。',gallery:[]},
    'audio-splitter':{group:'compute',ids:['audio-splitter','host-audio-plug','splitter-trunk','speaker-splitter','mic-splitter'],title:'3.5 mm 耳麦转接线',line:'单头插入开发板，两路分别连接手柄扬声器和麦克风。',gallery:[]},
    'usb-power-cord':{group:'power',ids:['host-power','host-power-plug'],title:'主机 USB-C 供电线',line:'独立从手柄下端出线，在主机盒下转向并接入开发板供电口。',gallery:[]},
    'serial-cord':{group:'compute',ids:['host-uart','host-uart-plug'],title:'3 针 XH 串口线',line:'传输手柄主控板 U3 与拓展板 CN2 之间的串口信号。',gallery:[]},
    'internal-power':{group:'power',ids:['control-xh-plug','control-power','speaker-power'],title:'手柄供电分支',line:'电源板的两路 XH 分别为手柄主控和扬声器供电。',gallery:[]}
  };
  var cards=Object.assign({},parts,componentDetails);
  var detailById=new Map();
  Object.entries(componentDetails).forEach(function([key,detail]){
    detail.ids.forEach(function(id){detailById.set(id,key);});
  });
  var detailOrientations=['compute','orange-pi','cooler','gpio-extension','host-case'];
  var assembly;
  try { assembly=await window.CaneAssemblyV2.create(T,data); }
  catch(error){renderer.dispose();throw error;}
  var highlightMaterials=new Map();
  function highlightMaterial(material,detail){
    if(!material.emissive)return material;
    var variants=highlightMaterials.get(material);
    if(!variants){variants=new Map();highlightMaterials.set(material,variants);}
    if(!variants.has(detail))variants.set(detail,material.clone());
    return variants.get(detail);
  }
  function indexParts(){
    movingNodes=assembly.root.children;
    meshes=[];
    highlightMaterials.clear();
    movingNodes.forEach(function(node){
      var id=node.userData.id,part=node.userData.part,detail=detailById.get(id)||part;
      node.userData.detail=detail;
      node.traverse(function(child){
        if(!child.isMesh)return;
        Object.assign(child.userData,{part:part,id:id,detail:detail});
        child.material=Array.isArray(child.material)?child.material.map(material=>highlightMaterial(material,detail)):
          highlightMaterial(child.material,detail);
        meshes.push(child);
      });
    });
  }
  indexParts();
  model.add(assembly.root);
  // 新装配完成后再替换，保留拆解动画、部件选择及相机位置。
  async function refine(){
    const next=await window.CaneAssemblyV2.create(T,{
      controller:window.ESP32_C3_SUPERMINI_MESH,cane:window.CANE_V2_MESH,board:window.ORANGE_PI5_MODEL
    });
    next.setExploded(explode);
    const previous=assembly;
    assembly=next;
    model.remove(previous.root);
    model.add(next.root);
    indexParts();
    isolate();
    const obsolete=new Set();
    previous.root.traverse(node=>{
      if(!node.isMesh)return;
      obsolete.add(node.geometry);
      for(const material of [node.material].flat()){
        obsolete.add(material);
        if(material.map)obsolete.add(material.map);
      }
    });
    obsolete.forEach(item=>item.dispose());
    stageBox.dataset.quality='full';
  }
  var width=0,height=0;
  function resize(){
    var bounds=surface.getBoundingClientRect();if(bounds.width<1||bounds.height<1)return;
    width=bounds.width;height=bounds.height;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    wake();
  }
  window.productViewer={refine:refine,resize:resize,selectPart:selectPart,inspect:function(){
    var rect=canvas.getBoundingClientRect();
    return {pan:pan.toArray(),angle:angle.toArray(),distance:distance,explode:explode,focused:focusMode,frames:frames,parts:movingNodes.map(function(node){
      var center=new T.Box3().setFromObject(node).getCenter(new T.Vector3()).project(camera);
      return {id:node.userData.id,part:node.userData.part,visible:node.visible,position:node.position.toArray(),endpoints:node.userData.endpoints,screen:[rect.left+(center.x+1)*rect.width/2,rect.top+(1-center.y)*rect.height/2]};
    })};
  }};window.addEventListener('resize',resize);new ResizeObserver(resize).observe(surface);
  function setView(next){if(focusMode)exitFocus();view=next;zoom=1;targetPan.set(0,0);document.querySelectorAll('[data-view]').forEach(function(button){button.setAttribute('aria-pressed',String(button.dataset.view===view));});wake();}
  function setExplode(value,animate){
    if(focusMode)exitFocus();
    playback=animate&&!reduce&&value!==explode?{from:explode,to:value,started:null}:null;
    if(!playback)explode=value;
    document.querySelectorAll('[data-assembly-target]').forEach(function(button){button.setAttribute('aria-pressed',String(Number(button.dataset.assemblyTarget)===value));});
    wake();
  }
  document.querySelectorAll('[data-assembly-target]').forEach(function(button){button.onclick=function(){setExplode(Number(button.dataset.assemblyTarget),true);};});
  document.querySelectorAll('[data-view]').forEach(function(button){button.onclick=function(){setView(button.dataset.view);};});
  document.querySelectorAll('[data-gesture]').forEach(function(button){button.onclick=function(){gesture=button.dataset.gesture;document.querySelectorAll('[data-gesture]').forEach(function(item){item.setAttribute('aria-pressed',String(item===button));});canvas.style.cursor=gesture==='pan'?'move':'grab';};});
  var progressInput=document.getElementById('assembly-progress');
  progressInput.oninput=function(event){setExplode(Number(event.target.value)/100);};
  document.getElementById('assembly-reset').onclick=function(){closePeek();setExplode(0);setView('core');targetPan.set(0,0);targetAngle.set(.72,-.28,-.10);wake();};
  var focusButton=document.createElement('button');focusButton.id='part-focus';focusButton.className='part-focus';focusButton.textContent='三维特写 ↗';
  var titleBar=document.createElement('div');titleBar.className='part-title-bar';var title=document.getElementById('part-title');title.before(titleBar);titleBar.append(title,focusButton);
  var backButton=document.createElement('button');backButton.id='focus-back';backButton.className='focus-back';backButton.textContent='← 返回装配';backButton.hidden=true;stageBox.append(backButton);
  var detailViews=document.createElement('div');detailViews.id='detail-views';detailViews.className='detail-views';detailViews.hidden=true;
  detailViews.innerHTML='<button data-detail-view="angle">斜视</button><button data-detail-view="front">正面</button><button data-detail-view="back">背面</button>';stageBox.append(detailViews);
  detailViews.querySelectorAll('button').forEach(function(button){button.setAttribute('aria-pressed',String(button.dataset.detailView==='angle'));button.onclick=function(){detailViews.querySelectorAll('button').forEach(function(item){item.setAttribute('aria-pressed',String(item===button));});var pose=button.dataset.detailView;targetAngle.set(pose==='front'?Math.PI/2:pose==='back'?-Math.PI/2:.82,pose==='angle'?.12:0,pose==='angle'?-.08:0);targetPan.set(0,0);zoom=1;wake();};});
  function isolate(){
    focusedNodes=movingNodes.filter(function(node){
      var id=node.userData.id;
      if(!focusMode)return false;
      if(componentDetails[selected])return node.userData.detail===selected;
      if(selected==='compute')return ['main-board','cooler','gpio-extension','fan-xh-plug','fan-leads'].includes(id);
      if(selected==='camera')return /^9\./.test(id)||id==='camera-usb-c';
      if(selected==='handle')return ['1','3','4.1','4.3','4.8','4.9','4.10','4.11','4.12','4.13','control-power'].includes(id);
      if(selected==='power')return ['2','4.2','battery-leads'].includes(id);
      return node.userData.part===selected;
    });
    movingNodes.forEach(function(node){node.visible=!focusMode||focusedNodes.includes(node);node.traverse(function(child){if(child.isMesh)child.userData.pickable=node.visible;});});
    detailViews.hidden=!focusMode||!detailOrientations.includes(selected);highlightState='';wake();
  }
  function enterFocus(){
    if(!selected)return;
    detailViews.querySelectorAll('button').forEach(function(item){item.setAttribute('aria-pressed',String(item.dataset.detailView==='angle'));});
    if(!focusMode)savedView={view:view,zoom:zoom,pan:targetPan.clone(),angle:targetAngle.clone()};
    var group=cards[selected].group||selected;
    focusMode=true;targetPan.set(0,0);zoom=1;targetAngle.set(.68,group==='camera'?-1.08:group==='power'?-.92:-.42,-.08);stageBox.classList.add('is-focused');backButton.hidden=false;focusButton.textContent='返回装配';focusButton.setAttribute('aria-pressed','true');isolate();
  }
  function exitFocus(){
    if(!focusMode)return;focusMode=false;stageBox.classList.remove('is-focused');backButton.hidden=true;focusButton.textContent='三维特写 ↗';focusButton.setAttribute('aria-pressed','false');
    if(savedView){view=savedView.view;zoom=savedView.zoom;targetPan.copy(savedView.pan);targetAngle.copy(savedView.angle);savedView=null;}isolate();
  }
  focusButton.onclick=function(){if(focusMode)exitFocus();else enterFocus();};backButton.onclick=exitFocus;
  function setPartImage(id,index){
    var item=cards[id].gallery[index],image=document.getElementById('part-image'),ticket=++imageRequest,prepared=new Image();prepared.src='assets/'+item[0];
    document.querySelectorAll('#part-gallery button').forEach(function(button,i){
      button.classList.toggle('active',i===index);
      button.setAttribute('aria-pressed',String(i===index));
    });
    image.src=prepared.src;image.alt=item[1];
    document.querySelector('#part-enlarge span').textContent=item[1]+' ↗';
    if(!reduce)prepared.decode().then(function(){
      if(ticket!==imageRequest)return;
      image.getAnimations().forEach(function(a){a.cancel();});
      image.animate([{opacity:.25},{opacity:1}],{duration:200,easing:'ease-out'});
    }).catch(function(){});
  }
  function selectPart(id){
    if(!cards[id])return;
    tooltip.hidden=true;hovered=null;
    selected=id;var data=cards[id],group=data.group||id;focusButton.textContent=focusMode?'返回装配':'三维特写 ↗';focusButton.setAttribute('aria-pressed',String(focusMode));
    document.getElementById('product-peek').hidden=false;stageBox.classList.add('has-selection');
    document.getElementById('part-title').textContent=data.title;document.getElementById('part-description').textContent=data.line;
    var tags=document.getElementById('part-tags');tags.replaceChildren();(data.tags||[]).forEach(function(value){var span=document.createElement('span');span.textContent=value;tags.appendChild(span);});
    var gallery=document.getElementById('part-gallery');gallery.replaceChildren();data.gallery.forEach(function(item,index){var button=document.createElement('button');var image=document.createElement('img');image.src='assets/'+item[0];image.alt='';var text=document.createElement('span');text.textContent=item[1];button.append(image,text);button.onclick=function(){setPartImage(id,index);};gallery.appendChild(button);});
    gallery.hidden=data.gallery.length<2;
    document.querySelector('.peek-photo').hidden=data.gallery.length===0;
    if(data.gallery.length)setPartImage(id,0);else imageRequest++;
    document.getElementById('handle-demo-open').hidden=id!=='handle'&&id!=='keypad';
    document.querySelectorAll('.product-dock button').forEach(function(button){button.classList.toggle('active',button.dataset.part===group);button.setAttribute('aria-pressed',String(button.dataset.part===group));});
    if(focusMode){targetPan.set(0,0);zoom=1;targetAngle.set(.82,.12,-.08);detailViews.querySelectorAll('button').forEach(function(item){item.setAttribute('aria-pressed',String(item.dataset.detailView==='angle'));});isolate();}else if(group==='rod')setView('whole');else if(view==='whole')setView('core');
    wake();
  }
  function closePeek(){exitFocus();selected=null;imageRequest++;document.getElementById('product-peek').hidden=true;stageBox.classList.remove('has-selection');document.querySelectorAll('.product-dock button').forEach(function(button){button.classList.remove('active');button.setAttribute('aria-pressed','false');});wake();}
  document.getElementById('peek-close').onclick=closePeek;
  document.addEventListener('keydown',function(event){if(event.key==='Escape'&&!document.querySelector('dialog[open]'))closePeek();});
  document.querySelectorAll('.product-dock [data-part]').forEach(function(button){button.onclick=function(){selectPart(button.dataset.part);};});
  document.getElementById('part-enlarge').onclick=function(){showImage(document.getElementById('part-image').src,document.getElementById('part-image').alt);};
  function hit(event){
    var bounds=canvas.getBoundingClientRect();pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(meshes.filter(function(mesh){return mesh.userData.pickable!==false;}),false)[0]?.object||null;
  }
  var pressed=null,tooltip=document.getElementById('model-tooltip'),touches=new Map(),touchPair=null;
  function panBy(dx,dy){var unit=2*distance*Math.tan(camera.fov*Math.PI/360)/canvas.getBoundingClientRect().height;targetPan.x-=dx*unit;targetPan.y+=dy*unit;wake();}
  function pairState(){var points=Array.from(touches.values());return points.length<2?null:{x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2,gap:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)};}
  canvas.addEventListener('contextmenu',function(event){event.preventDefault();});
  canvas.addEventListener('pointerdown',function(event){
    if(event.button>2)return;event.preventDefault();canvas.setPointerCapture(event.pointerId);
    if(event.pointerType==='touch'){touches.set(event.pointerId,{x:event.clientX,y:event.clientY});if(touches.size>1){touchPair=pairState();pressed=null;tooltip.hidden=true;return;}}
    pressed={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false,pan:gesture==='pan'||event.button!==0||event.shiftKey,button:event.button};
  });
  canvas.addEventListener('pointermove',function(event){
    if(event.pointerType==='touch'&&touches.has(event.pointerId)){
      touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(touches.size>1){var next=pairState();if(touchPair){panBy(next.x-touchPair.x,next.y-touchPair.y);zoom=T.MathUtils.clamp(zoom*touchPair.gap/Math.max(10,next.gap),.4,2.8);}touchPair=next;return;}
    }
    if(pressed&&pressed.id===event.pointerId){
      var dx=event.clientX-pressed.lastX,dy=event.clientY-pressed.lastY;
      if(Math.hypot(event.clientX-pressed.x,event.clientY-pressed.y)>5)pressed.moved=true;
      if(pressed.moved){if(pressed.pan){panBy(dx,dy);canvas.style.cursor='move';}else{targetAngle.y+=dx*.005;targetAngle.x+=dy*.005;canvas.style.cursor='grabbing';}tooltip.hidden=true;hovered=null;wake();}
      pressed.lastX=event.clientX;pressed.lastY=event.clientY;return;
    }
    var mesh=hit(event),nextHover=mesh?.userData.detail||null;if(hovered!==nextHover){hovered=nextHover;wake();}canvas.style.cursor=gesture==='pan'?'move':mesh?'pointer':'grab';
    tooltip.hidden=!mesh;
    if(mesh){var rect=stageBox.getBoundingClientRect(),scale=rect.width/stageBox.offsetWidth;tooltip.textContent=cards[hovered].title+' · 点击查看';tooltip.style.left=((event.clientX-rect.left)/scale+14)+'px';tooltip.style.top=((event.clientY-rect.top)/scale-40)+'px';}
  });
  canvas.addEventListener('pointerup',function(event){
    touches.delete(event.pointerId);touchPair=pairState();if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    if(event.pointerType==='touch'&&touches.size===1){var remaining=Array.from(touches.entries())[0],point=remaining[1];pressed={id:remaining[0],x:point.x,y:point.y,lastX:point.x,lastY:point.y,moved:true,pan:gesture==='pan',button:0};return;}
    if(!pressed||pressed.id!==event.pointerId)return;var click=!pressed.moved&&!pressed.pan&&pressed.button===0;pressed=null;canvas.style.cursor=gesture==='pan'?'move':'grab';
    if(click){var mesh=hit(event);if(mesh)selectPart(mesh.userData.detail);}
  });
  canvas.addEventListener('pointercancel',function(event){touches.delete(event.pointerId);touchPair=null;pressed=null;});canvas.addEventListener('pointerleave',function(){if(!pressed){hovered=null;tooltip.hidden=true;wake();}});
  canvas.addEventListener('wheel',function(event){event.preventDefault();if(event.shiftKey)panBy(-event.deltaX,-event.deltaY);else zoom=T.MathUtils.clamp(zoom*Math.exp(event.deltaY*.001),.4,2.8);wake();},{passive:false});
  canvas.addEventListener('dblclick',function(event){var mesh=hit(event);if(mesh){selectPart(mesh.userData.detail);enterFocus();}});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)wake();});
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frames=0;
  function render(now){
    frameHandle=0;var dt=Math.min(.5,Math.max(.001,(now-lastTime)/1000));lastTime=now;
    if(document.hidden||currentPanel!=='assembly')return;
    if(!width)resize();
    var damp=reduce?1:1-Math.exp(-dt*5.7);
    if(playback){
      playback.started??=now;
      var elapsed=Math.min(1,(now-playback.started)/Math.max(260,1400*Math.abs(playback.to-playback.from)));
      var eased=elapsed*elapsed*(3-2*elapsed);
      explode=T.MathUtils.lerp(playback.from,playback.to,eased);
      if(elapsed===1)playback=null;
    }
    angle.lerp(targetAngle,reduce?1:1-Math.exp(-dt*12));pivot.rotation.set(angle.x,angle.y,angle.z);pan.lerp(targetPan,reduce?1:1-Math.exp(-dt*14));
    var targetCenter=view==='whole'?-402-explode*68:35+explode*42;centerX+=(targetCenter-centerX)*damp;model.position.set(-centerX,0,0);
    assembly.setExploded(explode);scene.updateMatrixWorld(true);
    targetFocus.set(0,explode*(view==='whole'?25:51),0);targetDistance=(view==='whole'?Math.max(1600,1400/(.50*camera.aspect)):560+explode*230)*zoom;
    if(focusMode&&focusedNodes.length){
      var bounds=new T.Box3();focusedNodes.forEach(function(node){bounds.expandByObject(node);});bounds.getCenter(targetFocus);
      var size=bounds.getSize(new T.Vector3()),tan=Math.tan(camera.fov*Math.PI/360);
      targetDistance=Math.max(90,Math.max(size.y/2/tan,size.x/2/(tan*camera.aspect*.64))*1.32+size.z/2)*zoom;
    }
    focusCenter.lerp(targetFocus,damp);distance+=(targetDistance-distance)*damp;
    cardOffset+=((selected?.12:0)-cardOffset)*damp;
    camera.position.set(focusCenter.x+pan.x,focusCenter.y+pan.y,focusCenter.z+distance);camera.lookAt(focusCenter.x+pan.x,focusCenter.y+pan.y,focusCenter.z);camera.setViewOffset(width,height,width*cardOffset,0,width,height);camera.updateProjectionMatrix();
    var nextHighlight=[selected,hovered,focusMode].join(':');
    if(nextHighlight!==highlightState){
      highlightState=nextHighlight;
      for(const mesh of meshes){
        const active=!focusMode&&(mesh.userData.detail===hovered||
          (componentDetails[selected]?mesh.userData.detail===selected:mesh.userData.part===selected));
        for(const material of [mesh.material].flat()){
          if(!material.emissive)continue;
          material.emissive.setHex(active?0x183f36:0);
          material.emissiveIntensity=active?.4:0;
        }
      }
    }
    var percent=Math.round(explode*100);
    progressInput.value=percent;stageBox.dataset.explode=explode.toFixed(3);stageBox.dataset.view=view;
    var status=percent===0?'已组装':percent===100?'已展开':'同步拆解 '+percent+'%';
    document.getElementById('assembly-phase').textContent=focusMode?cards[selected].title+' · 拖动查看细节':status;
    renderer.render(scene,camera);frames++;stageBox.dataset.rendered=frames;
    var moving=playback||angle.distanceTo(targetAngle)>.0001||pan.distanceTo(targetPan)>.001||Math.abs(centerX-targetCenter)>.001||Math.abs(distance-targetDistance)>.001||Math.abs(cardOffset-(selected?.12:0))>.0001||focusCenter.distanceTo(targetFocus)>.001;
    if(moving&&!frameHandle)frameHandle=requestAnimationFrame(render);
  }
  stageBox.dataset.quality="lite";resize();wake();
};
