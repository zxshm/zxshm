/* 形态信息按需展开，摄像头配置与主机形态分别选择。 */
(function(){
  'use strict';
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reveal(element){if(!reduced){element.getAnimations().forEach(function(a){a.cancel();});element.animate([{opacity:.2,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});}}
  // 分隔柄只在实际图片范围内移动，避免拖入竖图两侧的留白。
  var comparison=document.getElementById('comparison'),original=document.getElementById('scene-original');
  function fitComparison(){
    var parent=comparison.parentElement,header=parent.querySelector('.picture-header'),bottom=parent.querySelector('.picture-bottom');
    var available=parent.clientHeight-header.offsetHeight-bottom.offsetHeight;
    if(available>0&&original.naturalWidth){var ratio=original.naturalWidth/original.naturalHeight,width=Math.min(parent.clientWidth,available*ratio);comparison.style.width=width+'px';comparison.style.height=width/ratio+'px';}
  }
  window.fitComparison=fitComparison;comparison.style.alignSelf='center';new ResizeObserver(fitComparison).observe(comparison.parentElement);original.addEventListener('load',fitComparison);fitComparison();
  document.querySelectorAll('.form-photo').forEach(function(button){button.onclick=function(){var image=button.querySelector('img');showImage(image.src,image.alt);};});
  var formDetails={
    integrated:{compute:'主机集成在杖体，独立设备舱便于维护。',camera:'有线摄像头沿伸缩线接入，也可切换无线摄像头或无线眼镜。',handle:'杖内有线串口连接；麦克风与扬声器位于手柄。'},
    crossbody:{compute:'计算主机固定在腰包内，导盲杖与主机分开携带。',camera:'当前腰包样机的有线摄像头固定于包带，线缆接入包内主机。',handle:'手柄按键通过无线串口与包内主机交互，保留语音和振动反馈。'}
  };
  document.querySelectorAll('[data-form-detail]').forEach(function(button){button.addEventListener('click',function(){
    var box=button.closest('[data-form]');box.querySelectorAll('button').forEach(function(item){item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',String(item===button));});
    var line=box.querySelector('.form-detail');line.textContent=formDetails[box.dataset.form][button.dataset.formDetail];reveal(line);
  });});
  document.querySelectorAll('[data-form-detail]').forEach(function(button){button.setAttribute('aria-pressed',String(button.classList.contains('active')));});
  var connection=document.getElementById('connection-dialog'),choice=connection.querySelector('.connection-choice');
  connection.querySelector('h2').textContent='模块独立，按需组合';connection.querySelector('.eyebrow').textContent='系统组成';
  var options=document.createElement('div');options.className='connection-options';
  var label=document.createElement('span');label.textContent='产品形态';choice.before(options);options.append(label,choice);
  var cameras=document.createElement('div');cameras.className='connection-options';cameras.innerHTML='<span>图像输入</span><div class="camera-choice"><button data-camera="wired" class="active">有线摄像头</button><button data-camera="wireless">无线摄像头</button><button data-camera="glasses">无线眼镜</button></div>';
  options.after(cameras);
  var config='integrated',cameraType='wired';
  var pendingImages=new WeakMap();
  function swapConnectionImage(id,filename){
    var image=document.getElementById(id),src='assets/'+filename;pendingImages.set(image,src);
    if(image.getAttribute('src')===src)return;
    var next=new Image();next.src=src;next.decode().then(function(){if(pendingImages.get(image)!==src)return;image.src=src;reveal(image.parentElement);}).catch(function(){if(pendingImages.get(image)===src)image.src=src;});
  }
  function updateConnection(){
    var separated=config==='crossbody',wireless=cameraType!=='wired',glasses=cameraType==='glasses';
    if(separated){cameraType='wired';wireless=false;glasses=false;}
    document.querySelectorAll('[data-config]').forEach(function(button){button.classList.toggle('active',button.dataset.config===config);button.setAttribute('aria-pressed',String(button.dataset.config===config));});
    document.querySelectorAll('[data-camera]').forEach(function(button){
      button.disabled=separated&&button.dataset.camera!=='wired';
      button.title=button.disabled?'当前腰包样机使用包带有线摄像头':'';
      button.classList.toggle('active',button.dataset.camera===cameraType);button.setAttribute('aria-pressed',String(button.dataset.camera===cameraType));
    });
    swapConnectionImage('connection-camera',glasses?'glasses-current.png':wireless?'wireless-current.png':'camera-v2.jpg');
    document.getElementById('connection-camera').alt=glasses?'无线眼镜实物':wireless?'无线摄像头实物':'有线摄像头实物';
    document.getElementById('connection-camera-label').textContent=glasses?'无线眼镜 · 佩戴视角':wireless?'无线摄像头 · 灵活安装':separated?'包带摄像头 · USB接入':'有线摄像头 · 伸缩线连接';
    swapConnectionImage('connection-compute',separated?'waist-current.png':'board-v2.jpg');
    document.getElementById('connection-compute').alt=separated?'腰包分离式实物组合':'杖身计算板实物';
    document.getElementById('connection-compute-label').textContent=separated?'腰包计算主机':'杖身计算主机';
    document.getElementById('connection-control-label').textContent=separated?'手柄按键 · 无线串口':'手柄按键 · 杖内串口';
    connection.dataset.formMode=config;connection.dataset.inputMode=cameraType;
    var links=connection.querySelectorAll('.connection-visual>i');
    links[0].classList.toggle('is-wireless',wireless);links[0].innerHTML='<span aria-hidden="true">→</span><small>'+(wireless?'无线图传':separated?'USB连接':'伸缩线')+'</small>';
    links[1].classList.toggle('is-wireless',separated);links[1].innerHTML='<span aria-hidden="true">↔</span><small>'+(separated?'无线串口':'杖内串口')+'</small>';
    document.getElementById('connection-note').textContent=separated?
      '当前腰包样机：包带有线摄像头接入包内主机，手柄通过无线串口交互。':
      '三种输入按需选一路，识别与风险判断由主机完成；语音可由手杖、手机或耳机播放，振动补充风险提示。';
  }
  document.querySelectorAll('[data-config]').forEach(function(button){button.onclick=function(){config=button.dataset.config;updateConnection();};});
  document.querySelectorAll('[data-camera]').forEach(function(button){button.onclick=function(){cameraType=button.dataset.camera;updateConnection();};});
  document.querySelectorAll('[data-open-connection],#connection-open').forEach(function(button){button.onclick=function(){updateConnection();connection.showModal();};});
  connection.querySelector('.connection-caption').textContent='实物组合 · 电池图为外观示意 · 姿态模块为商家图整理';
  connection.querySelectorAll('[data-module-image]').forEach(function(button){button.onclick=function(){showImage('assets/'+button.dataset.moduleImage,button.dataset.moduleCaption);};});
  var video=document.getElementById('demo-video');
  function duration(){if(Number.isFinite(video.duration))document.getElementById('video-duration').textContent=Math.floor(video.duration/60)+' 分 '+Math.round(video.duration%60)+' 秒';}
  video.addEventListener('loadedmetadata',duration);duration();
  document.getElementById('video-fullscreen').onclick=function(){if(video.requestFullscreen)video.requestFullscreen().catch(function(){announce('可使用播放器内的全屏按钮。');});};
  var runtime=document.createElement('dialog');runtime.id='runtime-dialog';runtime.setAttribute('aria-labelledby','runtime-title');runtime.innerHTML='<button class="dialog-close" aria-label="关闭性能实测">×</button><p class="eyebrow">板端视觉实测</p><h2 id="runtime-title">视觉流水线处理帧率</h2><div class="runtime-stats"><div><span>道路避障</span><strong>30.03 <small>FPS</small></strong></div><div><span>盲道引导</span><strong>26.03 <small>FPS</small></strong></div><div><span>路口辅助</span><strong>30.03 <small>FPS</small></strong></div></div><div class="runtime-input"><span>测试条件</span><b>有线1080P · 室内静置 · 19类开启</b></div><p class="runtime-conditions">普通模式5分钟，盲道、过街模式各30秒。帧率为视觉流水线处理帧率。</p>';
  document.body.append(runtime);runtime.querySelector('button').onclick=function(){runtime.close();};runtime.onclick=function(event){var rect=runtime.getBoundingClientRect();if(event.target===runtime&&(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom))runtime.close();};document.getElementById('runtime-open').onclick=function(){runtime.showModal();};
  document.querySelector('#help-dialog h2').textContent='展位操作';
  document.querySelectorAll('#help-dialog p')[1].textContent='方向键切换栏目。三维模型：左键旋转、右键或 Shift＋左键平移、滚轮缩放；也可选“平移”再拖动。选择部件后可进入特写。照片支持滚轮缩放、拖动平移与双击复位；触屏支持双指操作。';
  document.querySelector('#handle-dialog h2').textContent='手边的六个按键';document.querySelector('#handle-dialog .eyebrow').textContent='手柄操作';document.querySelector('.handle-intro').textContent='点击按键查看反馈';
  document.getElementById('handle-demo-open').childNodes[0].textContent='体验手柄按键 ';
  setScene('obstacle');
})();
