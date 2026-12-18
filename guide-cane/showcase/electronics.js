/* 主板采用官方 STEP 几何；控制板和按键触点按现有照片制作展示模型。 */
window.createCaneElectronics=function(T){
  'use strict';
  var assemblies=[];
  var colors={pcb:0x17496a,control:0x215747,chip:0x252d32,metal:0xa5b1b7,gold:0xbfa271,ink:0xd9e4db};
  function material(color,metal){return new T.MeshStandardMaterial({color:color,metalness:metal||.1,roughness:.42});}
  var mats={};Object.keys(colors).forEach(function(k){mats[k]=material(colors[k],k==='metal'?.72:k==='gold'?.65:.12);});
  function box(parent,x,y,z,w,h,d,kind){var mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mats[kind].clone());mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
  function pcb(parent,w,d){
    var shape=new T.Shape();shape.moveTo(-w/2,-d/2);shape.lineTo(w/2,-d/2);shape.lineTo(w/2,d/2);shape.lineTo(-w/2,d/2);shape.closePath();
    [-1,1].forEach(function(x){[-1,1].forEach(function(z){var hole=new T.Path();hole.absarc(x*(w/2-3.5),z*(d/2-3.5),1.5,0,Math.PI*2,true);shape.holes.push(hole);});});
    var geo=new T.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false,curveSegments:14});geo.rotateX(-Math.PI/2);geo.translate(0,-.8,0);parent.add(new T.Mesh(geo,mats[parent.name==='orange-pi'?'pcb':'control'].clone()));
    [-1,1].forEach(function(x){[-1,1].forEach(function(z){var pad=new T.Mesh(new T.TorusGeometry(2.1,.35,6,20),mats.gold.clone());pad.rotation.x=Math.PI/2;pad.position.set(x*(w/2-3.5),.85,z*(d/2-3.5));parent.add(pad);});});
  }
  function label(parent,text,x,y,z,w,d){
    var canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;var context=canvas.getContext('2d');context.fillStyle='#dce7df';context.font='500 48px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText(text,256,64);
    var texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    var mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);parent.add(mesh);
  }
  // 轻量网格焊接过重复顶点；按折角重新分配法线，避免PCB和平面接口出现软塌高光。
  function creasedGeometry(positions,indices){
    var faces=new Float32Array(indices.length),adjacent=new Array(positions.length/3),threshold=Math.cos(Math.PI/5);
    for(var f=0;f<indices.length;f+=3){
      var a=indices[f]*3,b=indices[f+1]*3,c=indices[f+2]*3;
      var ux=positions[b]-positions[a],uy=positions[b+1]-positions[a+1],uz=positions[b+2]-positions[a+2],vx=positions[c]-positions[a],vy=positions[c+1]-positions[a+1],vz=positions[c+2]-positions[a+2];
      var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,length=Math.hypot(nx,ny,nz)||1;faces[f]=nx/length;faces[f+1]=ny/length;faces[f+2]=nz/length;
      for(var k=0;k<3;k++){var id=indices[f+k];if(!adjacent[id])adjacent[id]=[];adjacent[id].push(f);}
    }
    var expanded=new Float32Array(indices.length*3),normals=new Float32Array(indices.length*3);
    for(var corner=0;corner<indices.length;corner++){
      var original=indices[corner],offset=corner*3,face=corner-corner%3,sx=0,sy=0,sz=0;
      expanded[offset]=positions[original*3];expanded[offset+1]=positions[original*3+1];expanded[offset+2]=positions[original*3+2];
      var links=adjacent[original];for(var j=0;j<links.length;j++){var n=links[j];if(faces[face]*faces[n]+faces[face+1]*faces[n+1]+faces[face+2]*faces[n+2]>threshold){sx+=faces[n];sy+=faces[n+1];sz+=faces[n+2];}}
      var norm=Math.hypot(sx,sy,sz)||1;normals[offset]=sx/norm;normals[offset+1]=sy/norm;normals[offset+2]=sz/norm;
    }
    var geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(expanded,3));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));return geometry;
  }
  // 按实际安装方向：USB/RJ45 朝杆体（−X），主板绕安装法线转向180度，尺寸不缩放。
  var main=new T.Group();main.name='orange-pi';main.position.set(-94.5,18.9,1.014);
  var boardData=window.ORANGE_PI5_MODEL;
  if(!boardData)throw new Error('Orange Pi 5 官方模型未加载');
  var palette=[0x17486d,0x232a30,0x252c34,0xc8d1d2,0xb3b9a7,0xa9b3ba,0x273139,0xb4bec3,0xb4bec3,0x292e33,0xb0b9bd,0x9daba7,0xa7b4bc,0xaab3b8,0x252d35,0x3b5e51,0xb99b68,0x9eacac,0x313a3f,0x313a3f,0xc5a774,0xbba779,0x263b49,0x26333d,0xd1b383,0xd1b383,0xd1b383,0xd1b383,0x262d35,0xa8b5be,0xa7b4bd,0x374047];
  boardData.parts.forEach(function(part,index){
    var positions=new Float32Array(part.positions.length);
    for(var v=0;v<positions.length;v+=3){positions[v]=part.positions[v];positions[v+1]=-part.positions[v+2];positions[v+2]=part.positions[v+1];}
    var geo=creasedGeometry(positions,part.indices);
    var isMetal=[3,5,7,8,10,12,13,24,25,26,27,29,30].includes(index);
    var mat=new T.MeshStandardMaterial({color:palette[index]||0x738080,metalness:isMetal?.7:.14,roughness:isMetal?.34:.52,envMapIntensity:.65});
    var mesh=new T.Mesh(geo,mat);mesh.name=part.component||part.name;mesh.userData.sourceComponent=part.path;main.add(mesh);
  });
  main.userData={part:'compute',id:'main-board',source:'Orange Pi 官方 STEP',base:main.position.clone()};assemblies.push(main);
  var controller=new T.Group();controller.name='control-board';controller.position.set(60.186,-1.5,-.529);pcb(controller,35,30);
  box(controller,0,2.5,0,16,3.4,21,'metal');label(controller,'ESP32-C6',0,4.25,0,14,3.4);
  box(controller,0,2.6,-12,14,3.6,5,'chip');
  for(var c=0;c<9;c++)[-1,1].forEach(function(side){box(controller,side*9,1.4,-9+c*2,1.4,.9,.9,'gold');});
  box(controller,-12,2.7,9,5,3.8,8,'chip');box(controller,12,2.7,8,5,3.8,9,'metal');
  controller.userData={part:'handle',id:'control-board',base:controller.position.clone()};assemblies.push(controller);
  // 原STEP按键板已存在，此处只补触点与板上器件；安装点来自六个按钮的中心。
  var contacts=new T.Group();contacts.name='button-electronics';
  [[48.365,-.501],[57.011,8.145],[47,10.971],[57.011,-9.146],[65.656,-.501],[57.011,-.501]].forEach(function(v){box(contacts,v[0],18.05,v[1],4,.9,4,'metal');box(contacts,v[0],18.8,v[1],2.5,.6,2.5,'chip');});
  contacts.userData={part:'handle',id:'button-electronics',base:new T.Vector3()};assemblies.push(contacts);
  // 方形伸缩延长线盒按托盒内腔制作示意；原壳体与官方主板不改动。
  var reel=new T.Group();reel.name='retractable-usb';reel.position.set(-96,-21,.572);
  // 内框为61×50毫米；每边仅留0.05毫米展示间隙，四角贴合内边缘。
  var reelWidth=60.9,reelDepth=49.9,bevel=.2,halfX=reelWidth/2-bevel,halfZ=reelDepth/2-bevel,radius=.35;
  var outline=new T.Shape();
  outline.moveTo(-halfX+radius,-halfZ);outline.lineTo(halfX-radius,-halfZ);outline.quadraticCurveTo(halfX,-halfZ,halfX,-halfZ+radius);outline.lineTo(halfX,halfZ-radius);outline.quadraticCurveTo(halfX,halfZ,halfX-radius,halfZ);outline.lineTo(-halfX+radius,halfZ);outline.quadraticCurveTo(-halfX,halfZ,-halfX,halfZ-radius);outline.lineTo(-halfX,-halfZ+radius);outline.quadraticCurveTo(-halfX,-halfZ,-halfX+radius,-halfZ);
  var reelGeo=new T.ExtrudeGeometry(outline,{depth:13,bevelEnabled:true,bevelThickness:.5,bevelSize:bevel,bevelSegments:3,steps:1,curveSegments:8});reelGeo.rotateX(-Math.PI/2);reelGeo.translate(0,-6.5,0);
  var reelShell=new T.Mesh(reelGeo,new T.MeshStandardMaterial({color:0x577173,metalness:.16,roughness:.43}));reelShell.name='reel-shell';reel.add(reelShell);
  var seamGeo=new T.ExtrudeGeometry(outline,{depth:.35,bevelEnabled:false,curveSegments:8});seamGeo.rotateX(-Math.PI/2);seamGeo.scale(reelWidth/(2*halfX),1,reelDepth/(2*halfZ));seamGeo.translate(0,-.175,0);
  reel.add(new T.Mesh(seamGeo,new T.MeshStandardMaterial({color:0x25383b,roughness:.7})));
  // 出线口位于靠杆体的−X侧，与主板USB口在同一端。
  box(reel,-reelWidth/2-1,4.5,0,3.5,3.8,5,'chip');
  reel.userData={part:'camera',id:'retractable-reel',base:reel.position.clone()};assemblies.push(reel);
  // 单口 USB-A 朝杆体（−X），宽边沿 Y；插头同步转向，线缆从杆侧接入。
  var plug=new T.Group();plug.name='retractable-usb-plug';plug.position.set(-146.1,26.1,-18.4524);plug.rotation.y=Math.PI;
  box(plug,1.2,0,0,8,10.2,3.8,'metal');box(plug,8.5,0,0,10,11.8,6,'chip');box(plug,14,0,0,3,4.4,4.4,'chip');
  plug.userData={part:'camera',id:'retractable-plug',base:plug.position.clone()};assemblies.push(plug);
  var cable=new T.Group();cable.name='retractable-cable';cable.userData={part:'camera',id:'retractable-cable',base:new T.Vector3()};
  var cableMesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0x25343c,metalness:.12,roughness:.42}));cable.add(cableMesh);assemblies.push(cable);
  var lastCableState='';
  window.updateCaneCables=function(){
    var key=reel.position.toArray().concat(plug.position.toArray()).map(function(n){return n.toFixed(3);}).join(',');if(key===lastCableState)return;lastCableState=key;
    var dr=reel.position.clone().sub(reel.userData.base),dp=plug.position.clone().sub(plug.userData.base);
    var route=[[-96-reelWidth/2,-16.5,.572,0],[-138,-16.5,.572,0],[-163,-12,20,.15],[-174,8,20,.65],[-174,26.1,-18.4524,1],[-160.6,26.1,-18.4524,1]];
    var points=route.map(function(p){return new T.Vector3(p[0],p[1],p[2]).add(dr.clone().lerp(dp,p[3]));});
    cable.userData.endpoints=[points[0].toArray(),points[points.length-1].toArray()];
    var geometry=new T.TubeGeometry(new T.CatmullRomCurve3(points,false,'centripetal'),72,1.35,10,false);cableMesh.geometry.dispose();cableMesh.geometry=geometry;
  };
  window.updateCaneCables();
  return assemblies;
};
