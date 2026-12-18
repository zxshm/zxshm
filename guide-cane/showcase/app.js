/* 展厅仅使用本地素材。按键体验为说明功能的示例，不连接实际设备。 */
'use strict';
var panels = ['overview','forms','scenes','assembly','evidence'];
var currentPanel = 'overview';
var tourTimer = null;
var stage = document.getElementById('stage');
var statusTimer;

function fitStage() {
  var requested = document.documentElement.dataset.format;
  var format = requested === 'auto' ? (window.innerWidth / window.innerHeight > 1.68 ? '16:9' : '16:10') : requested;
  document.documentElement.dataset.layout = format;
  var height = format === '16:9' ? 900 : 1000;
  var scale = Math.min(window.innerWidth / 1600, window.innerHeight / height);
  document.documentElement.style.setProperty('--dialog-zoom',String(Math.min(1.65, Math.max(.65,scale))));
  stage.style.transform = 'scale(' + scale + ')';
  stage.style.left = ((window.innerWidth - 1600 * scale) / 2) + 'px';
  stage.style.top = ((window.innerHeight - height * scale) / 2) + 'px';
  document.getElementById('format-label').textContent = format;
}
function announce(message) {
  var node = document.getElementById('status-message');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(function(){node.classList.remove('show');},3500);
}
function showPanel(id) {
  if (panels.indexOf(id) < 0) return;
  if(id!==currentPanel && window.stopSceneAudio)window.stopSceneAudio();
  var previous=currentPanel;
  currentPanel = id;
  stage.dataset.theme=['overview','forms','evidence'].includes(id)?'light':'dark';
  stage.dataset.panel=id;
  document.querySelectorAll('.panel').forEach(function(panel){
    var active = panel.id === id;
    panel.hidden = !active;
    panel.classList.toggle('active',active);
  });
  document.querySelectorAll('.nav button').forEach(function(button){
    var active = button.dataset.go === id;
    button.classList.toggle('active',active);
    if(active) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
  });
  if(window.productViewer && id==='assembly') window.productViewer.resize();
  if(id !== 'evidence') document.getElementById('demo-video').pause();
  if(previous!==id&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var activePanel=document.getElementById(id);activePanel.getAnimations().forEach(function(a){a.cancel();});
    activePanel.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
  }
}
function stopTour() {
  if(tourTimer) clearInterval(tourTimer);
  tourTimer = null;
  document.getElementById('tour').setAttribute('aria-pressed','false');
  document.querySelector('#tour span').textContent = '自动巡展';
  document.getElementById('tour-progress').classList.remove('running');
}
function toggleTour() {
  if(tourTimer){stopTour();return;}
  if(window.stopSceneAudio)window.stopSceneAudio();
  document.getElementById('demo-video').pause();
  tourTimer = setInterval(function(){showPanel(panels[(panels.indexOf(currentPanel)+1)%panels.length]);},18000);
  document.getElementById('tour').setAttribute('aria-pressed','true');
  document.querySelector('#tour span').textContent = '暂停巡展';
  document.getElementById('tour-progress').classList.add('running');
  announce('已开启巡展。操作交互控件即可暂停。');
}
document.addEventListener('click',function(event){
  var tour = event.target.closest('#tour');
  if(tour){toggleTour();return;}
  if(event.target.closest('button,a,input,[role=slider]') && !event.target.closest('#fullscreen')) stopTour();
  var go=event.target.closest('[data-go]');
  if(go) showPanel(go.dataset.go);
});
document.addEventListener('input',stopTour);
document.getElementById('demo-video').addEventListener('play',stopTour);
window.addEventListener('resize',fitStage);
document.addEventListener('visibilitychange',function(){
  if(document.hidden){stopTour();document.getElementById('demo-video').pause();}
});
async function toggleFullscreen(){
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch(error){announce('浏览器未允许网页全屏，可按 F11 全屏显示。');}
}
document.getElementById('fullscreen').addEventListener('click',toggleFullscreen);
document.addEventListener('fullscreenchange',function(){
  document.getElementById('fullscreen').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'进入全屏');
  fitStage();
});
document.addEventListener('keydown',function(event){
  if(event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.target.matches('input,textarea,video,[role=slider]') || document.querySelector('dialog[open]')) return;
  if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','PageUp','PageDown'].includes(event.key)){
    event.preventDefault();stopTour();
    var direction=['ArrowUp','ArrowLeft','PageUp'].includes(event.key)?-1:1;
    showPanel(panels[Math.max(0,Math.min(panels.length-1,panels.indexOf(currentPanel)+direction))]);
  }
  if(event.key.toLowerCase()==='f'){event.preventDefault();toggleFullscreen();}
  if(event.key==='Home'){event.preventDefault();stopTour();showPanel('overview');}
});

var scenes={
  blind:{
    title:'盲道引导 · 走向与偏离提醒', headline:'保持行走方向',
    original:'assets/scene-blind-raw-current.png', result:'assets/scene-blind-current.png',compare:true,
    steps:['找到盲道','识别盲道范围与走向。','判断偏离方向','关注行走方向和盲道占用情况。','提醒调整方向','通过语音与振动，引导回到盲道。'],
    voice:'请沿盲道直行',audio:'assets/audio/blind.wav'
  },
  crosswalk:{
    title:'路口辅助 · 横道与信号提示',headline:'辅助判断路口状态',
    original:'assets/scene-crosswalk-raw-current.png',result:'assets/scene-crosswalk-current.png',compare:true,
    steps:['定位人行横道','找到横道位置，辅助对准通行方向。','观察灯色与来车','结合行人信号灯和周围车辆判断路况。','提示等待与行进','及时提示信号变化、方向偏离和道路风险。'],
    voice:'路口红灯，禁止通行',audio:'assets/audio/crosswalk.wav'
  },
  obstacle:{
    title:'道路避障 · 目标与通行区域',headline:'关注路线内的风险',
    original:'assets/scene-obstacle-raw-current.png',result:'assets/scene-obstacle-current.png',compare:true,
    steps:['识别前方障碍','识别行人、车辆及固定障碍。','关注行进路线','判断障碍是否影响当前行走路线。','优先提醒危险','优先传达需要立即注意的路况。'],
    voice:'小心眼前障碍物',audio:'assets/audio/obstacle.wav'
  }
};
var sceneId='obstacle';
var comparisonValue=0;
var sceneRevision=0;
function updateComparison(value){
  if(typeof value==='number') comparisonValue=Math.max(0,Math.min(100,value));
  document.getElementById('result-layer').style.clipPath='inset(0 0 0 '+comparisonValue+'%)';
  document.getElementById('compare-line').style.left=comparisonValue+'%';
  document.getElementById('compare-line').setAttribute('aria-valuenow',String(Math.round(comparisonValue)));
  document.getElementById('compare-line').hidden=comparisonValue===0||comparisonValue===100;
  document.querySelectorAll('[data-compare]').forEach(function(button){var preset=Number(button.dataset.compare);button.setAttribute('aria-pressed',String(preset===50?comparisonValue>0&&comparisonValue<100:comparisonValue===preset));});
  document.querySelector('.original-side').hidden=comparisonValue<15;
  document.querySelector('.result-side').hidden=comparisonValue>85;
}
function setScene(id){
  if(!scenes[id])return;
  if(window.stopSceneAudio)window.stopSceneAudio();
  var changed=sceneId!==id;
  var revision=++sceneRevision;
  sceneId=id;
  var data=scenes[id];
  document.querySelectorAll('[data-scene]').forEach(function(button){var active=button.dataset.scene===id;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));});
  document.getElementById('scene-picture-label').textContent=data.title;
  document.getElementById('scene-headline').innerHTML=data.headline;
  var raw=new Image(),result=new Image(),comparison=document.getElementById('comparison');
  raw.src=data.original;result.src=data.result;comparison.setAttribute('aria-busy','true');
  ['sense-title','sense-text','judge-title','judge-text','feedback-title','feedback-text'].forEach(function(key,i){document.getElementById(key).textContent=data.steps[i];});
  document.getElementById('voice-example').textContent=data.voice;
  document.getElementById('voice-play').setAttribute('aria-label','试听提示语音示例：'+data.voice);
  document.getElementById('compare-line').style.display=data.compare?'block':'none';
  document.querySelector('.original-side').style.display=data.compare?'block':'none';
  updateComparison();
  Promise.all([raw.decode(),result.decode()]).then(function(){
    if(revision!==sceneRevision)return;
    var rawNode=document.getElementById('scene-original'),resultNode=document.getElementById('scene-result');
    rawNode.src=data.original;rawNode.alt='与识别结果对应的原始道路画面';resultNode.src=data.result;resultNode.alt=data.title;
    comparison.setAttribute('aria-busy','false');if(window.fitComparison)window.fitComparison();
    if(changed&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){comparison.getAnimations().forEach(function(a){a.cancel();});comparison.animate([{opacity:.4},{opacity:1}],{duration:200});}
  }).catch(function(){if(revision===sceneRevision){comparison.setAttribute('aria-busy','false');announce('道路图片未能载入，请确认展示包已完整解压。');}});
}
document.querySelectorAll('[data-scene]').forEach(function(button){button.addEventListener('click',function(){setScene(button.dataset.scene);});});

function showImage(src,caption){
  var dialog=document.getElementById('media-dialog');
  document.getElementById('dialog-image').src=src;
  document.getElementById('dialog-image').alt=caption;
  document.getElementById('dialog-caption').textContent=caption;
  dialog.showModal();
}
// 场景放大由 experience.js 保留同一组原图、识别结果与分隔柄。
document.getElementById('app-preview-button').addEventListener('click',function(){showImage('assets/phone-control.jpg','手机控制 · 视觉识别、画面介绍与语音交互');});
document.getElementById('help-button').addEventListener('click',function(){document.getElementById('help-dialog').showModal();});
document.querySelectorAll('.dialog-close').forEach(function(button){button.addEventListener('click',function(){button.closest('dialog').close();});});
document.querySelectorAll('dialog').forEach(function(dialog){dialog.addEventListener('click',function(event){
  var rect=dialog.getBoundingClientRect();
  if(event.target===dialog&&(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom))dialog.close();
});});

document.querySelectorAll('[data-time]').forEach(function(button){button.addEventListener('click',function(){
  var video=document.getElementById('demo-video');
  video.currentTime=Number(button.dataset.time);
  video.play().catch(function(){announce('请点击视频中央播放按钮开始播放。');});
});});
fitStage();updateComparison();showPanel('overview');
