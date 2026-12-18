/* 部件图鉴独立管理图片与说明，通过既有入口返回三维装配。 */
(function(){
  'use strict';
  function init(){
    if(document.getElementById('module-atlas-dialog'))return;
    var items=[
      {id:'folding',title:'折叠杖杆',image:'rods-v2.jpg',kind:'实物照片',part:'rod',summary:'四段杖杆对接展开，拆开后便于收纳。',position:'手柄下方至杖尖。',choice:'杖杆与杖尖可分别维护。'},
      {id:'compute',title:'计算主机',image:'board-v2.jpg',kind:'实物照片',part:'compute',model:'orange-pi',summary:'在设备端处理道路画面。',position:'盲杖设备舱。',choice:'与散热装甲及 GPIO 拓展板配合。'},
      {id:'cooler',title:'散热与拓展',image:'cooler-v2.jpg',kind:'实物照片',part:'compute',model:'cooler',summary:'风扇用 4 针短线插拓展板 CN1，手柄串口通过 3 针 XH 插入 CN2。',position:'杖身计算板上方。',choice:'风扇线与排针接插件可单独检视。'},
      {id:'housing',title:'主机盒与支架',image:'housing-v2.jpg',kind:'实物照片',part:'compute',model:'host-case',summary:'让主机与杖体固定，同时保留接口开口。',position:'杖杆靠近手柄一侧。',choice:'壳体与夹持支架可分开维护。'},
      {id:'handle-shell',title:'手柄外壳',image:'handle-outside-v2.jpg',kind:'实物照片',part:'handle',model:'handle-shell',summary:'两片外壳合成手柄；内侧有支撑柱和通风开孔。',position:'杖杆握持端。',choice:'内外侧照片可在三维探索的手柄卡片中查看。'},
      {id:'handle',title:'手柄按键板',image:'buttons-v2.jpg',kind:'实物照片',part:'handle',model:'keypad',summary:'六个实体按键连接常用操作。',position:'手柄顶部。',choice:'按键板与主控板可分别维护。'},
      {id:'controller',title:'手柄主控板',image:'controller-v2.jpg',kind:'实物照片',part:'handle',model:'controller',summary:'连接按键操作与设备控制。',position:'手柄内部。',choice:'按形态配置有线或无线串口连接。'},
      {id:'wired-camera',title:'有线摄像头',image:'camera-v2.jpg',kind:'实物照片',part:'camera',model:'wired-camera',summary:'采集前方道路与通行区域，伸缩线插入挂钩对面的内嵌 USB-C。',position:'盲杖取景位置或胸前肩带。',choice:'依安装位置选择伸缩线或沿带走线。'},
      {id:'wireless-camera',title:'无线摄像头',image:'wireless-current.png',kind:'实物照片',summary:'采集前方画面并无线传给主机，支持姿态与电量信息。',position:'可独立佩戴或按取景方向固定。',choice:'独立供电；外壳接口与背部卡爪按实物展示。'},
      {id:'battery',title:'电池',image:'battery-v2.jpg',kind:'外观示意',part:'power',model:'battery',summary:'三节 18650 三角叠放，经黄色双圆孔 2-pin 接到电源板。',position:'一体式手柄内部的电池舱。',choice:'外观按旧图与新版描述整理，非新版实拍。'},
      {id:'power-control',title:'电源控制',image:'power-v2.jpg',kind:'实物照片',part:'power',model:'power-board',summary:'连接电池与设备供电。',position:'电池与主机的供电链路中。',choice:'与电池分别检修，匹配电压和负载。'},
      {id:'reel',title:'伸缩线盒',image:'reel-v2.jpg',kind:'实物照片',part:'reel',model:'reel-box',summary:'杖体端接开发板 USB-A；手柄端出伸缩线，沿底壳预留线槽接至末端摄像头的 USB-C。',position:'主机下方的方形舱位。',choice:'可在装配中查看走线。'},
      {id:'attitude',title:'姿态模块',image:'imu-v2.jpg',kind:'商家图整理',summary:'提供俯仰标定与偏离提醒。',position:'按安装方向布置感知模块。',choice:'可独立选配，安装后完成方向标定。'},
      {id:'speaker',title:'扬声器',image:'speaker-current.png',kind:'实物照片',part:'handle',model:'speaker',summary:'播放道路提示与语音回复。扬声器通过 2 针 XH 取电，3.5 mm 音频线接耳麦转接线。',position:'随一体式或腰包形态配置音频组件。',choice:'按安装空间与音频驱动要求选配。'},
      {id:'microphone',title:'麦克风',image:'microphone-current.png',kind:'实物照片',part:'handle',model:'microphone',summary:'接收语音需求与操作指令，3.5 mm 麦克风线接耳麦转接线。',position:'随一体式或腰包形态配置音频组件。',choice:'按采集方式与拾音位置配置维护。'},
      {id:'glasses',title:'无线眼镜',image:'glasses-current.png',kind:'实物照片',summary:'从佩戴者视角采集画面，无线接入计算主机。',position:'佩戴于头部，镜腿容纳采集与无线组件。',choice:'与有线、无线摄像头按需选择一路输入。'},
      {id:'vibration',title:'振动模块',image:'vibration-current.png',kind:'实物照片',summary:'以分级振动补充语音，传达需要注意的道路风险。',position:'手柄触觉反馈位置。',choice:'可在App中调整振动强度，与语音提示配合。'},
      {id:'waist',title:'腰包分离式',image:'waist-current.png',kind:'实物组合',summary:'计算主机置于腰包，摄像头固定包带，导盲杖独立握持。',position:'腰包与导盲杖分开携带。',choice:'手柄按键经无线串口与包内主机交互。'}
    ];
    var groupIds={perception:['compute','wired-camera','wireless-camera','glasses','attitude','waist'],interaction:['handle','controller','speaker','microphone','vibration']};
    items.forEach(function(item){item.category=groupIds.perception.includes(item.id)?'perception':groupIds.interaction.includes(item.id)?'interaction':'structure';});
    var category='all';
    document.querySelectorAll('.atlas-entry span').forEach(function(count){count.textContent=items.length;});
    var reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    var selected=0,opener=null,restoreFocus=true,imageRequest=0,photoPending=false,photoCancelled=false,photoFromAtlas=false,escapeHeld=false;
    var modelIcon='<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><path d="M40 9 66 24v31L40 71 14 55V24Z M14 24l26 16 26-16 M40 40v31 M27 17l26 16v16"/></svg>';
    var dialog=document.createElement('dialog');dialog.id='module-atlas-dialog';
    dialog.setAttribute('aria-labelledby','module-atlas-title');
    dialog.innerHTML='<div class="atlas-header"><div><p class="atlas-eyebrow">模块化设计</p><h2 id="module-atlas-title">看见每个部件的作用</h2></div><button type="button" class="atlas-close" aria-label="关闭部件图鉴">×</button></div><div class="atlas-filters" role="group" aria-label="按部件用途筛选"><button data-category="all" aria-pressed="true">全部部件 <span>18</span></button><button data-category="perception" aria-pressed="false">感知与计算</button><button data-category="interaction" aria-pressed="false">交互与反馈</button><button data-category="structure" aria-pressed="false">供电与结构</button></div><div class="atlas-body"><div class="atlas-grid" role="tablist" aria-label="选择部件"></div><section id="module-atlas-detail" class="atlas-detail" role="tabpanel"><button type="button" class="atlas-photo" aria-label="放大部件照片"><img class="atlas-detail-image" alt=""><span class="atlas-image-status">正在载入图片</span><span class="atlas-kind"></span><span class="atlas-photo-action">放大查看 ↗</span></button><div class="atlas-model-placeholder" hidden>'+modelIcon+'<b>在三维装配中查看</b><span>观察线盒位置与线缆走向</span></div><div class="atlas-copy"><div class="atlas-detail-heading"><h3></h3><span class="atlas-position-count"></span></div><p class="atlas-summary"></p><dl><dt>安装位置</dt><dd class="atlas-location"></dd><dt>选配维护</dt><dd class="atlas-choice"></dd></dl><div class="atlas-actions"><button type="button" class="atlas-enlarge">放大图片 ↗</button><button type="button" class="atlas-model-link">在装配中查看 ↗</button></div></div></section></div><div class="atlas-footer"><span>部件分别选配，随产品形态组合</span><span>方向键选择部件 · 点击大图放大</span></div>';
    document.body.append(dialog);
    var grid=dialog.querySelector('.atlas-grid'),detail=dialog.querySelector('.atlas-detail');
    var photo=dialog.querySelector('.atlas-photo'),mainImage=dialog.querySelector('.atlas-detail-image');
    var imageStatus=dialog.querySelector('.atlas-image-status'),modelPlaceholder=dialog.querySelector('.atlas-model-placeholder');
    var enlarge=dialog.querySelector('.atlas-enlarge'),modelLink=dialog.querySelector('.atlas-model-link');
    var media=document.getElementById('media-dialog');
    var buttons=items.map(function(item,index){
      var button=document.createElement('button');button.type='button';button.className='atlas-card';button.id='atlas-tab-'+item.id;
      button.dataset.atlasItem=item.id;button.setAttribute('role','tab');button.setAttribute('aria-controls','module-atlas-detail');button.tabIndex=-1;
      var visual=document.createElement('span');visual.className='atlas-card-visual';
      if(item.image){var image=document.createElement('img');image.src='assets/'+item.image;image.alt='';image.draggable=false;visual.append(image);}
      else{visual.classList.add('atlas-card-model');visual.innerHTML=modelIcon;}
      var title=document.createElement('span');title.className='atlas-card-title';title.textContent=item.title;
      var kind=document.createElement('span');kind.className='atlas-card-kind';kind.textContent=item.kind;
      button.append(visual,title,kind);button.addEventListener('click',function(){select(index,false);});grid.append(button);return button;
    });
    function visibleIndexes(){return items.map(function(item,i){return category==='all'||item.category===category?i:-1;}).filter(function(i){return i>=0;});}
    function filter(next){
      category=next;dialog.dataset.category=category;
      buttons.forEach(function(button,i){button.hidden=category!=='all'&&items[i].category!==category;});
      dialog.querySelectorAll('[data-category]').forEach(function(button){button.setAttribute('aria-pressed',String(button.dataset.category===category));});
      var visible=visibleIndexes();
      grid.style.setProperty('--atlas-rows',Math.ceil(visible.length/(innerWidth>=1200?6:4)));
      if(!visible.includes(selected))select(visible[0],false);
    }
    dialog.querySelectorAll('[data-category]').forEach(function(button){button.addEventListener('click',function(){filter(button.dataset.category);});});
    function pauseMedia(){
      if(typeof window.stopTour==='function')window.stopTour();
      if(typeof window.stopSceneAudio==='function')window.stopSceneAudio();
      var video=document.getElementById('demo-video');if(video)video.pause();
    }
    function select(index,focus){
      selected=Math.max(0,Math.min(items.length-1,index));var item=items[selected],request=++imageRequest;
      dialog.dataset.selected=item.id;
      buttons.forEach(function(button,i){var active=i===selected;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});
      detail.setAttribute('aria-labelledby',buttons[selected].id);
      detail.querySelector('h3').textContent=item.title;
      detail.querySelector('.atlas-position-count').textContent=String(selected+1).padStart(2,'0')+' / '+items.length;
      detail.querySelector('.atlas-summary').textContent=item.summary;
      detail.querySelector('.atlas-location').textContent=item.position;
      detail.querySelector('.atlas-choice').textContent=item.choice;
      detail.querySelector('.atlas-kind').textContent=item.kind;
      photo.hidden=!item.image;modelPlaceholder.hidden=!!item.image;enlarge.hidden=!item.image;
      modelLink.hidden=!item.part;modelLink.textContent=item.id==='reel'?'查看线盒装配 ↗':'在装配中查看 ↗';
      photo.setAttribute('aria-label','放大'+item.title+' · '+item.kind);
      if(item.image){
        mainImage.hidden=true;mainImage.dataset.ready='false';imageStatus.hidden=false;imageStatus.textContent='正在载入图片';
        var prepared=new Image();prepared.src='assets/'+item.image;
        prepared.decode().then(function(){
          if(request!==imageRequest)return;
          mainImage.src=prepared.src;mainImage.alt=item.title+' · '+item.kind;mainImage.hidden=false;mainImage.dataset.ready='true';imageStatus.hidden=true;
          if(dialog.open&&!reduced.matches)mainImage.animate([{opacity:.3},{opacity:1}],{duration:180,easing:'ease-out'});
        }).catch(function(){if(request===imageRequest)imageStatus.textContent='图片暂未载入，请重新选择';});
      }
      if(focus)buttons[selected].focus({preventScroll:true});
    }
    function openAtlas(id,trigger){
      if(!dialog.open){opener=trigger||document.activeElement;restoreFocus=true;}
      pauseMedia();
      var next=items.findIndex(function(item){return item.id===id;});if(next>=0&&category!=='all'&&items[next].category!==category)filter('all');select(next>=0?next:selected,false);
      if(!dialog.open)dialog.showModal();buttons[selected].focus({preventScroll:true});
    }
    function closeAtlas(){if(photoPending)photoCancelled=true;if(dialog.open)dialog.close();}
    function showPhoto(){
      var item=items[selected];if(!item.image||photoPending||typeof window.showImage!=='function')return;
      photoPending=true;photoCancelled=false;photoFromAtlas=true;pauseMedia();
      Promise.resolve(window.showImage('assets/'+item.image,item.title+' · '+item.kind)).then(function(){
        if((photoCancelled||!dialog.open)&&media&&media.open)media.close();
      }).catch(function(){
        if(typeof window.announce==='function')window.announce('图片暂时未能载入，请再次打开。');
      }).finally(function(){photoPending=false;});
    }
    photo.addEventListener('click',showPhoto);enlarge.addEventListener('click',showPhoto);
    modelLink.addEventListener('click',function(){
      var item=items[selected];if(!item.part)return;
      if(!window.productViewer||typeof window.productViewer.selectPart!=='function'){
        if(typeof window.announce==='function')window.announce('装配模型正在准备，请稍后再试。');return;
      }
      restoreFocus=false;closeAtlas();
      if(typeof window.showPanel==='function')window.showPanel('assembly');
      window.productViewer.selectPart(item.model||item.part);
      if(item.id==='reel'){var explode=document.querySelector('[data-assembly-target="1"]');if(explode)explode.click();}
      requestAnimationFrame(function(){var target=document.querySelector('.product-dock [data-part="'+item.part+'"]')||document.getElementById('part-focus');if(target)target.focus({preventScroll:true});});
    });
    dialog.querySelector('.atlas-close').addEventListener('click',closeAtlas);
    dialog.addEventListener('click',function(event){
      var box=dialog.getBoundingClientRect();
      if(event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom))closeAtlas();
    });
    dialog.addEventListener('cancel',function(event){event.preventDefault();event.stopPropagation();closeAtlas();});
    dialog.addEventListener('close',function(){
      if(dialog.open)return;
      if(restoreFocus&&opener&&opener.isConnected)opener.focus({preventScroll:true});
      opener=null;restoreFocus=true;
    });
    if(media)media.addEventListener('close',function(){
      if(!photoFromAtlas)return;photoFromAtlas=false;
      if(dialog.open)photo.focus({preventScroll:true});
    });
    // 先处理图鉴及其图片层的按键，防止 Esc 穿透到三维部件卡片。
    document.addEventListener('keydown',function(event){
      if(event.key==='Escape'&&escapeHeld){event.preventDefault();event.stopImmediatePropagation();return;}
      if(!dialog.open||event.ctrlKey||event.metaKey||event.altKey)return;
      var owner=event.target.closest&&event.target.closest('dialog');
      var photoOnTop=photoFromAtlas&&media&&media.open;
      if(photoOnTop){
        if(event.key==='Escape'){escapeHeld=true;event.preventDefault();event.stopImmediatePropagation();media.close();}
        return;
      }
      if(owner!==dialog)return;
      if(event.key==='Escape'){
        escapeHeld=true;
        event.preventDefault();event.stopImmediatePropagation();
        if(photoPending)photoCancelled=true;else closeAtlas();return;
      }
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
      event.preventDefault();event.stopImmediatePropagation();
      var columns=getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
      var visible=visibleIndexes(),position=visible.indexOf(selected);
      var next=event.key==='Home'?0:event.key==='End'?visible.length-1:position+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[event.key]||0);
      select(visible[Math.max(0,Math.min(visible.length-1,next))],true);
    },true);
    document.addEventListener('keyup',function(event){if(event.key==='Escape')escapeHeld=false;},true);
    window.addEventListener('blur',function(){escapeHeld=false;});
    document.addEventListener('click',function(event){
      var trigger=event.target.closest('[data-open-atlas]');if(!trigger)return;
      event.preventDefault();openAtlas(trigger.dataset.openAtlas,trigger);
    });
    window.moduleAtlas={open:function(id,trigger){openAtlas(id,trigger);},close:closeAtlas,select:function(id){var index=items.findIndex(function(item){return item.id===id;});if(index>=0)select(index,dialog.open);}};
    filter('all');select(0,false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
