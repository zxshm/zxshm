/* 公开版增加可分享的栏目地址与手机自然滚动。 */
(function () {
  'use strict';
  const previousFit = window.fitStage;
  window.removeEventListener('resize', previousFit);
  window.fitStage = function () {
    if (window.innerWidth <= 760) {
      document.documentElement.dataset.layout = 'mobile';
      document.documentElement.style.setProperty('--dialog-zoom', '1');
      document.getElementById('format-label').textContent = '手机';
      return;
    }
    previousFit();
  };
  // 先取可操作的轻量网格。精细网格在首帧之后独立加载，断网时保留当前视角和操作。
  const message = document.getElementById('model-message');
  const retry = document.getElementById('model-retry');
  const loadingBox = document.getElementById('model-loading');
  const explorer = document.getElementById('product-explorer');
  const resources = new Map();
  const core = ['assets/vendor/three.min.js', 'electronics.js?v=6', 'assembly-v2.js?v=6',
    'assets/assembly-lite.js?v=6', 'product3d.js?v=6'];
  const details = ['assets/cane-v2-mesh.js', 'assets/esp32-c3-supermini.js', 'assets/orange-pi5-model.js'];
  let loading, refining;
  function request(src, priority, attempt = 0) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const url = new URL(src, document.baseURI);
      if (attempt) url.searchParams.set('retry', Date.now());
      script.src = url.href;
      script.fetchPriority = priority;
      const finish = ok => {
        clearTimeout(timer);
        script.onload = script.onerror = null;
        script.remove();
        if (ok) resolve();
        else reject(new Error('模型资源下载失败 ' + src));
      };
      const timer = setTimeout(() => finish(false), priority === 'high' ? 12000 : 45000);
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      document.head.append(script);
    });
  }
  function resource(src, priority) {
    if (!resources.has(src)) {
      const job = request(src, priority).catch(() => request(src, priority, 1)).catch(error => {
        resources.delete(src);
        throw error;
      });
      resources.set(src, job);
    }
    return resources.get(src);
  }
  function refine() {
    if (refining || window.currentPanel !== 'assembly') return;
    refining = Promise.all(details.map(src => resource(src, 'low')))
      .then(() => window.productViewer.refine())
      .catch(error => {
        console.warn('精细网格暂不可用，保留轻量模型', error);
        refining = null;
      });
  }
  async function start() {
    retry.hidden = true;
    loadingBox.hidden = false;
    explorer.setAttribute('aria-busy', 'true');
    let count = 0;
    const progress = () => { message.textContent = '正在加载三维组件  ' + count + ' / ' + core.length; };
    progress();
    try {
      await Promise.all(core.map(async src => {
        await resource(src, 'high');
        count++;
        if (loadingBox.hidden || !retry.hidden) return;
        progress();
      }));
      message.textContent = '正在组装模型…';
      if (!window.CANE_LITE || !window.THREE || !window.startViewer ||
          !window.CaneAssemblyV2 || !window.createCaneElectronics) {
        resources.clear();
        throw new Error('三维组件不完整');
      }
      await window.startViewer(window.CANE_LITE);
      loadingBox.hidden = true;
      requestAnimationFrame(() => requestAnimationFrame(refine));
    } catch (error) {
      console.error(error);
      loading = null;
      message.textContent = error.viewerMessage || '模型未能载入，请重试或先查看装配视频。';
      retry.hidden = false;
    } finally {
      explorer.removeAttribute('aria-busy');
    }
  }
  window.loadAssembly = function () {
    if (!loading) loading = start();
    else if (window.productViewer) refine();
    return loading;
  };
  retry.addEventListener('click', window.loadAssembly);
  const previousShow = window.showPanel;
  window.showPanel = function (id) {
    previousShow(id);
    if (id === 'assembly') window.loadAssembly();
    if (id === 'evidence') document.getElementById('demo-video').preload = 'metadata';
    if (window.panels.includes(id)) {
      history.replaceState(null, '', location.pathname + location.search + '#' + id);
      if (window.innerWidth <= 760) window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };
  window.addEventListener('resize', window.fitStage);
  // 旧的分享地址仍可直接定位到演示区。首次访问不自动发声。
  function openSection() {
    const name = location.hash.slice(1);
    window.showPanel(name === 'video' ? 'evidence' : name || 'overview');
  }
  window.addEventListener('hashchange', openSection);
  window.fitStage();
  if (location.hash) openSection();

  // 在同一次用户点击中启动展厅已有的播放器，保留暂停位置。
  const video = document.getElementById('demo-video');
  document.getElementById('play-demo').addEventListener('click', () => {
    video.play().catch(() => window.announce('请点击播放器继续观看'));
  });
})();
