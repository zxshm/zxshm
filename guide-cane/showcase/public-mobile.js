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
      history.replaceState(null, '', '#' + id);
      if (window.innerWidth <= 760) window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };
  window.addEventListener('resize', window.fitStage);
  window.addEventListener('hashchange', () => window.showPanel(location.hash.slice(1)));
  window.fitStage();
  if (window.panels.includes(location.hash.slice(1))) window.showPanel(location.hash.slice(1));
})();
