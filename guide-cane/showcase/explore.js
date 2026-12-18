/* 原始装配帧、真实部件和网页功能体验共同构成展位交互。 */
'use strict';

var dragHandle=document.getElementById('compare-line');
function dragComparison(event){
  var bounds=document.getElementById('comparison').getBoundingClientRect();
  updateComparison((event.clientX-bounds.left)/bounds.width*100);
}
dragHandle.addEventListener('pointerdown',function(event){
  if(event.button!==0)return;
  event.preventDefault();stopTour();
  dragHandle.setPointerCapture(event.pointerId);
  dragHandle.classList.add('dragging');
  dragComparison(event);
});
dragHandle.addEventListener('pointermove',function(event){if(dragHandle.hasPointerCapture(event.pointerId))dragComparison(event);});
function finishComparison(event){
  if(dragHandle.hasPointerCapture(event.pointerId))dragHandle.releasePointerCapture(event.pointerId);
  dragHandle.classList.remove('dragging');
}
dragHandle.addEventListener('pointerup',finishComparison);
dragHandle.addEventListener('pointercancel',finishComparison);
dragHandle.addEventListener('keydown',function(event){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();event.stopPropagation();stopTour();
  updateComparison(event.key==='Home'?0:event.key==='End'?100:comparisonValue+(event.key==='ArrowLeft'?-5:5));
});
// 静态内容不接受鼠标焦点、文字插入点或浏览器原生图片拖拽。
document.addEventListener('pointerdown',function(event){
  if(!event.target.closest('button,a,input,video,canvas,[role=slider],dialog'))event.preventDefault();
});
document.addEventListener('dragstart',function(event){event.preventDefault();});

var demoState={vision:false,record:false,voice:false,phone:false},demoTimer;
document.getElementById('handle-demo-open').onclick=function(){document.getElementById('handle-dialog').showModal();};
function controlResponse(state,message){document.getElementById('control-state').textContent=state;document.getElementById('control-message').textContent=message;}
document.querySelectorAll('[data-control]').forEach(function(button){button.onclick=function(){
  clearTimeout(demoTimer);var action=button.dataset.control;
  document.querySelectorAll('[data-control]').forEach(function(item){item.classList.toggle('pressed',item===button);});
  if(action==='vision'){
    demoState.vision=!demoState.vision;
    if(demoState.vision)demoState.record=false;
    controlResponse(demoState.vision?'视觉识别已开启':'视觉识别已停止',demoState.vision?'开始理解前方道路。系统根据场景选择当前的引导方式。':'已暂停道路识别，再次按下可以启动。');
  }else if(action==='output'){
    demoState.phone=!demoState.phone;
    controlResponse('音频输出已切换',demoState.phone?'提示发送到手机端，手机可连接耳机收听。':'提示从设备扬声器播放，输出位置随产品形态布局。');
  }else if(action==='description'){
    controlResponse('正在介绍当前画面','拍摄与理解画面，随后给出环境信息。');
    demoTimer=setTimeout(function(){controlResponse('画面介绍','前方是人行道，右侧有绿化带。请留意路面与周围行人。');},650);
  }else if(action==='voice'){
    demoState.voice=!demoState.voice;
    controlResponse(demoState.voice?'正在聆听':'语音回复',demoState.voice?'说出你的需求。再次按下此键，结束录音并获取回复。':'已结束录音。可主动询问环境，也可通过语音操作设备。');
  }else if(action==='record'){
    demoState.record=!demoState.record;
    if(demoState.record)demoState.vision=false;
    controlResponse(demoState.record?'视频记录已开启':'视频记录已结束',demoState.record?'记录道路画面，便于回看使用过程。':'记录结束，便于回顾沿途路况。');
  }else if(action==='pair'){
    controlResponse('设备配对入口','手机端按连接引导完成配对，建立设备控制与状态同步。');
  }
  var vision=document.getElementById('vision-state'),output=document.getElementById('output-state'),record=document.getElementById('record-state');
  vision.textContent='视觉：'+(demoState.vision?'运行中':'待启动');vision.classList.toggle('enabled',demoState.vision);
  output.textContent='输出：'+(demoState.phone?'手机端':'盲杖端');output.classList.toggle('enabled',demoState.phone);
  record.textContent='记录：'+(demoState.record?'已开启':'未开启');record.classList.toggle('enabled',demoState.record);
};});
document.getElementById('handle-dialog').addEventListener('close',function(){clearTimeout(demoTimer);});
