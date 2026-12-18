## zxshm · 机器人视觉与嵌入式开发

吉林大学本科生。我关注机器人在真实环境中的视觉感知，做过端侧模型部署、相机标定和多路视频拼接。

### [明途随行 · 智能导盲杖](https://zxshm.github.io/zxshm/guide-cane/)

<a href="https://zxshm.github.io/zxshm/guide-cane/#assembly"><img src="./guide-cane/showcase/assets/folded.png" width="37%" alt="折叠后的导盲杖样机，含计算主机、摄像头和手柄"></a> <a href="https://zxshm.github.io/zxshm/guide-cane/#scenes"><img src="./guide-cane/showcase/assets/scene-blind-current.png" width="60%" alt="实拍道路上的盲道分割与障碍物检测结果"></a>

导盲杖在本地识别障碍物、盲道和行人信号灯，通过语音和振动提醒使用者避障、纠偏，在路口播报灯色。

我负责训练目标检测和分割模型，将模型部署到 **RK3588**，并开发了配套的 **Flutter** 应用。针对行走时的镜头晃动，我用光流跟踪地面特征点，把较早得到的盲道轮廓对齐到当前画面。

**[技术文档](https://github.com/zxshm/zxshm/blob/main/guide-cane/technical-overview.md)**　·　**[看 1 分 27 秒实景演示](https://zxshm.github.io/zxshm/guide-cane/#evidence)**　·　[对比识别前后](https://zxshm.github.io/zxshm/guide-cane/#scenes)　·　[拆解三维样机](https://zxshm.github.io/zxshm/guide-cane/#assembly)

国家级大学生创新创业训练计划立项 · iCAN 全国总决赛三等奖

### 其他项目

| 项目 | 主要功能 |
| --- | --- |
| [居家健康问答](https://github.com/zxshm/home-health-qa) | 经用户授权后比对历次体检指标，检索科普资料并列出回答依据。[观看演示](https://zxshm.github.io/home-health-qa/) · [评测说明](https://github.com/zxshm/home-health-qa/blob/main/docs/evaluation.md) |
| [WeChat MCP Bridge](https://github.com/zxshm/wechat-mcp-bridge) | 通过自托管中继收发微信消息和文件，配合 Dot 在微信里继续电脑上的 Codex 对话。 |
| [Question Notes](https://github.com/zxshm/question-notes-agent) | 按课程记录学习中的疑问，复习时从笔记回到对应的课件页和习题。[体验课](https://github.com/zxshm/question-notes-agent/tree/main/examples/体验课) |
