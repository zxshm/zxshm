/* 页面操作：同帧大图对比、部件直达和六键可视反馈。 */
(function(){
  'use strict';
  var assemblyDialog=document.getElementById('assembly-video-dialog');
  var assemblyVideo=document.getElementById('assembly-video');
  document.querySelector('[data-open-assembly-video]').addEventListener('click',function(){
    document.getElementById('demo-video').pause();
    assemblyDialog.showModal();
  });
  assemblyDialog.addEventListener('close',function(){assemblyVideo.pause();});
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  var picture=document.querySelector('.scene-picture'),enlarge=document.getElementById('enlarge-scene');
  var slot=document.createComment('场景图片原位置');picture.before(slot);
  var expanded=document.createElement('dialog');expanded.id='comparison-dialog';
  expanded.setAttribute('aria-label','放大道路原图与识别结果对比');
  expanded.innerHTML='<button class="dialog-close" aria-label="关闭放大对比">×</button><div class="expanded-heading"><span>道路画面与行动提示</span><b>拖动分隔柄，查看识别前后</b></div>';
  document.body.append(expanded);
  enlarge.addEventListener('click',function(){
    if(expanded.open){expanded.close();return;}
    expanded.append(picture);expanded.showModal();
    enlarge.textContent='收起对比 ↙';window.fitComparison();document.getElementById('compare-line').focus({preventScroll:true});
  });
  expanded.querySelector('.dialog-close').onclick=function(){expanded.close();};
  expanded.addEventListener('close',function(){slot.after(picture);enlarge.textContent='放大对比 ↗';window.fitComparison();enlarge.focus({preventScroll:true});});
  expanded.addEventListener('click',function(event){var r=expanded.getBoundingClientRect();if(event.target===expanded&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))expanded.close();});
  document.querySelectorAll('[data-compare]').forEach(function(button){button.onclick=function(){updateComparison(Number(button.dataset.compare));};});
  // 横向缩略图先说明场景，再将空间留给完整道路画面。
  document.querySelectorAll('[data-scene]').forEach(function(button){
    var photo=document.createElement('img');photo.loading='lazy';photo.src=scenes[button.dataset.scene].result;photo.alt='';photo.className='scene-thumbnail';button.prepend(photo);
  });
  document.querySelectorAll('[data-open-handle]').forEach(function(button){button.onclick=function(){document.getElementById('handle-dialog').showModal();};});
  // 沿用六键逻辑，仅用已有图片呈现动作；不启用麦克风或连接真实设备。
  var visual=document.querySelector('.handle-photo');visual.classList.add('handle-visual');
  var pictureNode=visual.querySelector('img'),caption=visual.querySelector('span');
  var phone=document.createElement('img');phone.loading='lazy';phone.src='assets/phone-control.jpg';phone.alt='手机控制界面';phone.className='handle-output-phone';visual.append(phone);
  var activity=document.createElement('div');activity.className='handle-activity';activity.setAttribute('aria-hidden','true');activity.innerHTML='<i></i><i></i><i></i><i></i><i></i>';visual.append(activity);
  var badge=document.createElement('small');badge.className='handle-visual-badge';badge.textContent='功能演示';visual.append(badge);
  var imageSequence=0;
  function switchVisual(src,label){
    var ticket=++imageSequence,prepared=new Image();prepared.src=src;
    prepared.decode().then(function(){
      if(ticket!==imageSequence)return;pictureNode.src=src;pictureNode.alt=label;caption.textContent=label;
      if(!reduced.matches){pictureNode.getAnimations().forEach(function(a){a.cancel();});pictureNode.animate([{opacity:.3},{opacity:1}],{duration:180});}
    }).catch(function(){if(ticket===imageSequence){pictureNode.src=src;pictureNode.alt=label;caption.textContent=label;}});
  }
  document.querySelectorAll('[data-control]').forEach(function(button){button.addEventListener('click',function(){
    var action=button.dataset.control;visual.dataset.action=action;
    visual.classList.toggle('is-listening',action==='voice'&&demoState.voice);
    visual.classList.toggle('is-recording',action==='record'&&demoState.record);
    visual.classList.toggle('to-phone',demoState.phone);
    if(action==='vision')switchVisual(demoState.vision?scenes.blind.result:scenes.blind.original,demoState.vision?'道路识别画面示例':'原始道路画面');
    else if(action==='description')switchVisual(scenes.blind.original,'画面介绍示例');
    else if(action==='voice')switchVisual('assets/microphone-current.png',demoState.voice?'麦克风组件 · 正在聆听':'麦克风组件 · 录音结束');
    else if(action==='output')switchVisual('assets/speaker-current.png',demoState.phone?'设备 → 手机端提示':'扬声器组件 · 设备端提示');
    else if(action==='record')switchVisual(scenes.blind.original,demoState.record?'视频记录功能示例':'视频记录已结束');
    else switchVisual('assets/buttons-v2.jpg','手柄配对入口');
  });});
  document.getElementById('handle-dialog').addEventListener('close',function(){
    visual.classList.remove('is-listening','is-recording','to-phone');delete visual.dataset.action;
    demoState.vision=false;demoState.record=false;demoState.phone=false;demoState.voice=false;
    document.querySelectorAll('[data-control]').forEach(function(button){button.classList.remove('pressed');});
    [['vision-state','视觉：待启动'],['output-state','输出：盲杖端'],['record-state','记录：未开启']].forEach(function(item){var chip=document.getElementById(item[0]);chip.textContent=item[1];chip.classList.remove('enabled');});
    controlResponse('等待按键操作','按下任一功能键，查看对应的交互反馈。');switchVisual('assets/buttons-v2.jpg','按键板实物');
  });
  document.querySelectorAll('[data-quick-app]').forEach(function(button){
    button.addEventListener('click',function(){showImage('assets/phone-control.jpg','App 管理 · 设备、模式与状态');});
  });
  // 页脚始终提供当前位置和实际键盘入口，不增加额外栏目。
  // 播放器外框与原视频比例一致，章节按钮对齐到实际画面边缘。
  var videoColumn=document.querySelector('.video-column'),videoFrame=document.querySelector('.video-frame');
  function fitVideo(){
    if (window.innerWidth <= 760) {
      videoColumn.style.removeProperty('--video-width');
      videoFrame.style.removeProperty('height');
      return;
    }
    var caption=document.querySelector('.video-caption'),chapters=document.querySelector('.demo-chapters');
    var available=videoColumn.clientHeight-caption.offsetHeight-chapters.offsetHeight-34;
    if(available<=0)return;var width=Math.min(videoColumn.clientWidth,available*16/9);
    videoColumn.style.setProperty('--video-width',width+'px');videoFrame.style.height=width*9/16+'px';
  }
  new ResizeObserver(fitVideo).observe(videoColumn);fitVideo();
})();
