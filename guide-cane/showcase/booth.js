/* 试听使用既有设备语音素材；与静态图片分开说明，不连接现场设备。 */
(function(){
  'use strict';
  var player=document.getElementById('scene-audio'),button=document.getElementById('voice-play');
  var video=document.getElementById('demo-video'),serial=0;
  function audioState(playing){
    button.setAttribute('aria-pressed',String(playing));
    button.querySelector('small').textContent=playing?'提示语音示例 · 点击停止':'提示语音示例 · 点击试听';
    button.querySelector('.voice-action').textContent=playing?'■':'▶';
    button.setAttribute('aria-label',(playing?'停止':'试听')+'提示语音示例：'+scenes[sceneId].voice);
  }
  window.stopSceneAudio=function(){serial++;player.pause();player.currentTime=0;audioState(false);};
  button.addEventListener('click',function(){
    if(button.getAttribute('aria-pressed')==='true'){stopSceneAudio();return;}
    stopTour();video.pause();var attempt=++serial;
    player.src=scenes[sceneId].audio;audioState(true);
    player.play().catch(function(){if(attempt===serial){audioState(false);announce('语音未能播放，请确认展示包已完整解压。');}});
  });
  player.addEventListener('ended',function(){audioState(false);});
  player.addEventListener('error',function(){if(button.getAttribute('aria-pressed')==='true'){audioState(false);announce('语音素材无法读取，请确认展示包已完整解压。');}});
  video.addEventListener('play',stopSceneAudio);
  document.addEventListener('visibilitychange',function(){if(document.hidden)stopSceneAudio();});
  // 弹窗打开时暂停媒体，避免看图或阅读海报时仍有背景声音。
  new MutationObserver(function(changes){if(changes.some(function(change){return change.target.open;})){stopSceneAudio();video.pause();}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.getElementById('poster-open').addEventListener('click',function(){document.getElementById('poster-dialog').showModal();});
  var chapters=Array.from(document.querySelectorAll('.demo-chapters [data-time]'));
  function updateChapter(){
    chapters.forEach(function(item,index){
      var start=Number(item.dataset.time),end=index+1<chapters.length?Number(chapters[index+1].dataset.time):video.duration;
      var active=video.currentTime>=start&&video.currentTime<end;
      item.setAttribute('aria-current',String(active));
      item.style.setProperty('--chapter-progress',active?Math.max(0,Math.min(100,(video.currentTime-start)/(end-start)*100))+'%':'0%');
    });
  }
  video.addEventListener('timeupdate',updateChapter);video.addEventListener('loadedmetadata',updateChapter);video.addEventListener('seeked',updateChapter);updateChapter();
})();
