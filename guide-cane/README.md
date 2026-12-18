# 明途随行 · 项目作品展示

明途随行在设备端识别道路障碍、盲道和行人信号灯，通过语音和振动辅助出行。展厅内可播放实景视频、对比识别画面、拆解三维样机并查看配套应用。

- **[技术文档](technical-overview.md)** · 系统架构、盲道跨帧对齐、灯色确认、NPU 调度及设备联调
- [项目介绍与交互展厅](https://zxshm.github.io/zxshm/guide-cane/)
- [竞赛获奖与国家级大创立项](https://zxshm.github.io/zxshm/guide-cane/#achievements)
- [实景演示视频](https://zxshm.github.io/zxshm/guide-cane/#evidence)
- [原画质视频](https://github.com/zxshm/zxshm/releases/download/guide-cane-demo-v1/guide-cane-final-1080p.mp4)

## 视频

最终版为 86.9 秒、1920×1080、30 帧/秒，包含中文语音、字幕、状态日志及多视角画面。网页默认使用由同一最终文件压制的 720p 流畅播放版，原画质文件作为 Release 附件提供。

原画质文件 SHA-256：`2f0df9666a4883779986fa0c3f6cf7c2d9c74252fc8c655dff57944680f7b718`。

视频展示道路录像和识别结果；互动展厅的手柄操作为功能体验，不连接实物设备。

## 三维模型加载

首次打开三维拆解时使用轻量网格。原始精细网格在后台加载，替换时保留当前镜头、选中的部件和拆解进度。精细网格下载失败时仍能操作轻量模型。

更新原始网格后，在仓库根目录运行 `python guide-cane/showcase/build_lite.py` 重新生成轻量网格。脚本依赖 NumPy、SciPy 和 fast-simplification。

## 展厅与素材

- Three.js：MIT License，版权与许可见 `showcase/assets/vendor/THREE-LICENSE.txt`。
- Orange Pi 5 机械模型来源：[Orange Pi 官方资料](http://www.orangepi.org/html/hardWare/computerAndMicrocontrollers/service-and-support/Orange-pi-5.html)。
- ESP32-C3 SuperMini 网格来源：Josselin Hefti 的 [ESP32 C3 Super mini MODEL](https://www.printables.com/model/1360390-esp32-c3-super-mini-model)，原模型标注 CC0 1.0。

项目样机、照片、道路场景和展示材料保留各自权利归属；本目录的公开展示不自动授予其他项目素材的再分发许可。
