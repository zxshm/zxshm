/* 复用现有照片弹窗：缩放围绕指针，平移不越出图片边界。 */
(function(){
  'use strict';
  var dialog=document.getElementById('media-dialog'),image=document.getElementById('dialog-image'),caption=document.getElementById('dialog-caption');
  if(!dialog||!image||!caption)return;
  dialog.classList.add('media-viewer');
  var viewport=document.createElement('div');viewport.className='media-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','照片查看区域，可缩放和平移');
  image.before(viewport);viewport.append(image);
  var controls=document.createElement('div');controls.className='media-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','照片缩放');
  controls.innerHTML='<button type="button" data-media-action="out" aria-label="缩小照片" title="缩小">−</button><output aria-label="相对适屏尺寸的放大比例">100%</output><button type="button" data-media-action="in" aria-label="放大照片" title="放大">+</button><button type="button" data-media-action="reset" aria-label="恢复适屏尺寸" title="适屏 / 双击照片">↺</button>';
  caption.before(controls);
  var outButton=controls.querySelector('[data-media-action=out]'),inButton=controls.querySelector('[data-media-action=in]'),ratio=controls.querySelector('output');
  var naturalWidth=0,naturalHeight=0,base=1,zoom=1,x=0,y=0,animation=0,sequence=0,cancelOnClose=0,drag=null,pair=null,pointers=new Map();
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function stopAnimation(){if(animation)cancelAnimationFrame(animation);animation=0;}
  function limitPosition(state){
    var width=naturalWidth*base*state.zoom,height=naturalHeight*base*state.zoom;
    state.x=width<=viewport.clientWidth?(viewport.clientWidth-width)/2:Math.max(viewport.clientWidth-width,Math.min(0,state.x));
    state.y=height<=viewport.clientHeight?(viewport.clientHeight-height)/2:Math.max(viewport.clientHeight-height,Math.min(0,state.y));
    return state;
  }
  function paint(){
    image.style.width=naturalWidth*base+'px';image.style.height=naturalHeight*base+'px';
    image.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
    viewport.dataset.zoom=zoom.toFixed(4);viewport.dataset.zoomed=String(zoom>1.001);
    ratio.value=Math.round(zoom*100)+'%';ratio.textContent=ratio.value;
    outButton.disabled=zoom<=1.001;inButton.disabled=zoom>=5.999;
  }
  function apply(state,animate){
    stopAnimation();state=limitPosition(state);
    if(!animate||reduced.matches){zoom=state.zoom;x=state.x;y=state.y;paint();return;}
    var from={zoom:zoom,x:x,y:y},start=performance.now();
    function frame(now){
      var t=Math.min(1,(now-start)/190),ease=1-Math.pow(1-t,3);
      zoom=from.zoom+(state.zoom-from.zoom)*ease;x=from.x+(state.x-from.x)*ease;y=from.y+(state.y-from.y)*ease;paint();
      if(t<1)animation=requestAnimationFrame(frame);else animation=0;
    }
    animation=requestAnimationFrame(frame);
  }
  function reset(animate){
    if(!naturalWidth||!viewport.clientWidth)return;
    stopAnimation();base=Math.min(viewport.clientWidth/naturalWidth,viewport.clientHeight/naturalHeight,1);
    apply({zoom:1,x:0,y:0},animate);
  }
  function zoomAt(value,clientX,clientY,animate){
    var next=Math.max(1,Math.min(6,value)),bounds=viewport.getBoundingClientRect();
    var localX=clientX-bounds.left,localY=clientY-bounds.top,factor=next/zoom;
    apply({zoom:next,x:localX-(localX-x)*factor,y:localY-(localY-y)*factor},animate);
  }
  function zoomCenter(factor){var bounds=viewport.getBoundingClientRect();zoomAt(zoom*factor,bounds.left+bounds.width/2,bounds.top+bounds.height/2,true);}
  function resetPointers(){pointers.clear();drag=null;pair=null;viewport.classList.remove('is-dragging');}
  function pairState(){var p=Array.from(pointers.values());return p.length<2?null:{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,distance:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)};}
  function pointerEnd(event){
    pointers.delete(event.pointerId);if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);
    pair=pairState();drag=null;
    if(pointers.size===1){var entry=Array.from(pointers.entries())[0];drag={id:entry[0],x:entry[1].x,y:entry[1].y};}
    if(!pointers.size)viewport.classList.remove('is-dragging');
  }
  viewport.addEventListener('wheel',function(event){
    event.preventDefault();var delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?viewport.clientHeight:1);
    zoomAt(zoom*Math.exp(-delta*.0015),event.clientX,event.clientY,false);
  },{passive:false});
  viewport.addEventListener('pointerdown',function(event){
    if(event.button!==0)return;event.preventDefault();stopAnimation();viewport.focus({preventScroll:true});
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});viewport.setPointerCapture(event.pointerId);
    if(pointers.size>1){pair=pairState();drag=null;}else drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    if(zoom>1.001)viewport.classList.add('is-dragging');
  });
  viewport.addEventListener('pointermove',function(event){
    if(!pointers.has(event.pointerId))return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(pointers.size>1){
      var next=pairState();
      if(pair){x+=next.x-pair.x;y+=next.y-pair.y;zoomAt(zoom*next.distance/Math.max(10,pair.distance),next.x,next.y,false);}
      pair=next;return;
    }
    if(drag&&drag.id===event.pointerId){apply({zoom:zoom,x:x+event.clientX-drag.x,y:y+event.clientY-drag.y},false);drag.x=event.clientX;drag.y=event.clientY;}
  });
  viewport.addEventListener('pointerup',pointerEnd);viewport.addEventListener('pointercancel',pointerEnd);
  viewport.addEventListener('dblclick',function(event){event.preventDefault();reset(true);});
  controls.addEventListener('click',function(event){
    var button=event.target.closest('[data-media-action]');if(!button)return;
    if(button.dataset.mediaAction==='reset')reset(true);else zoomCenter(button.dataset.mediaAction==='in'?1.4:1/1.4);
  });
  dialog.addEventListener('keydown',function(event){
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key==='+'||event.key==='='){event.preventDefault();event.stopPropagation();zoomCenter(1.4);}
    else if(event.key==='-'){event.preventDefault();event.stopPropagation();zoomCenter(1/1.4);}
    else if(event.key==='0'){event.preventDefault();event.stopPropagation();reset(true);}
  });
  // 弹窗本体的留白不属于遮罩，兼容既有页面的关闭监听。
  dialog.addEventListener('click',function(event){
    var bounds=dialog.getBoundingClientRect();
    if(event.target===dialog&&event.clientX>=bounds.left&&event.clientX<=bounds.right&&event.clientY>=bounds.top&&event.clientY<=bounds.bottom)event.stopImmediatePropagation();
  },true);
  dialog.addEventListener('close',function(){
    if(cancelOnClose===sequence)sequence++;cancelOnClose=0;
    if(dialog.open)return;stopAnimation();resetPointers();zoom=1;x=0;y=0;viewport.dataset.zoom='1.0000';viewport.dataset.zoomed='false';
  });
  window.addEventListener('resize',function(){if(dialog.open)reset(false);});
  // 等新图片完成解码后再显示，避免放大期间先出现模糊占位或旧图片。
  window.showImage=async function(src,text){
    var request=++sequence,preload=new Image();cancelOnClose=dialog.open?request:0;preload.src=src;
    try{
      await preload.decode();if(request!==sequence)return;
      image.src=preload.src;await image.decode();if(request!==sequence)return;
      naturalWidth=preload.naturalWidth;naturalHeight=preload.naturalHeight;
      image.alt=text||'';caption.textContent=text||'';resetPointers();zoom=1;
      cancelOnClose=0;if(!dialog.open)dialog.showModal();reset(false);
      viewport.focus({preventScroll:true});
    }catch(error){if(request===sequence&&typeof window.announce==='function')window.announce('图片暂时未能载入，请再次打开。');}
  };
})();
