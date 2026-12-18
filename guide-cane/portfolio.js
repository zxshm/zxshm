/* 章节按钮直接定位视频；媒体播放始终由访客主动触发。 */
'use strict';
const video = document.getElementById('project-video');
document.querySelectorAll('[data-time]').forEach(button => {
  button.addEventListener('click', async () => {
    video.currentTime = Number(button.dataset.time);
    try { await video.play(); } catch (_) { video.focus(); }
  });
});
video.addEventListener('error', () => { document.getElementById('playback-status').hidden = false; });
