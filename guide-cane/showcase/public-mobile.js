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
  const previousShow = window.showPanel;
  window.showPanel = function (id) {
    previousShow(id);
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
