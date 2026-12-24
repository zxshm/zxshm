## zxshm

我关注机器人视觉和嵌入式开发，平时也给自己写学习和编程工具。

### [明途随行 · 智能导盲杖](https://zxshm.github.io/zxshm/guide-cane/)

<a href="https://zxshm.github.io/zxshm/guide-cane/#assembly"><img src="./guide-cane/showcase/assets/folded.png" width="37%" alt="折叠后的导盲杖样机，含计算主机、摄像头和手柄"></a> <a href="https://zxshm.github.io/zxshm/guide-cane/#scenes"><img src="./guide-cane/showcase/assets/scene-blind-current.png" width="60%" alt="实拍道路上的盲道分割与障碍物检测结果"></a>

导盲杖在本地识别障碍物、盲道和行人信号灯，通过语音和振动提示路况。我负责训练目标检测和分割模型，将它们部署到 **RK3588**，并开发了配套的 **Flutter** 应用。

摄像头随脚步摆动，分割结果返回时，镜头往往已经移位。为减少误报，我用双向 LK 光流跟踪地面特征点，将[盲道轮廓对齐到当前画面](https://github.com/zxshm/zxshm/blob/main/guide-cane/technical-overview.md#盲道引导中的跨帧对齐)，再判断行人是否偏离盲道。

**[实景演示 · 1:27](https://zxshm.github.io/zxshm/guide-cane/#evidence)**　·　[识别前后对比](https://zxshm.github.io/zxshm/guide-cane/#scenes)　·　[三维拆解](https://zxshm.github.io/zxshm/guide-cane/#assembly)　·　[技术文档](https://github.com/zxshm/zxshm/blob/main/guide-cane/technical-overview.md)　·　[板端实测](https://github.com/zxshm/zxshm/blob/main/guide-cane/technical-overview.md#怎样理解实测帧率)

[国家级大创立项 · iCAN 全国总决赛三等奖](https://zxshm.github.io/zxshm/guide-cane/#achievements)

### 健康与学习助手

<table>
<tr>
<td width="50%" valign="top">
<a href="https://zxshm.github.io/home-health-qa/"><img src="https://raw.githubusercontent.com/zxshm/home-health-qa/main/docs/dialog-cover.webp" alt="知安开发版演示，用虚构档案比较两周血压记录"></a>
<p><strong><a href="https://github.com/zxshm/home-health-qa">知安 · 健康对话 Agent</a></strong></p>
<p>知安按约定提醒用户量血压。新开对话后，它能在授权范围内查阅记录，比较两周均值并整理就诊小结。</p>
<p><a href="https://zxshm.github.io/home-health-qa/">开发版演示 · 1:29</a> · <a href="https://zxshm.github.io/home-health-qa/#trend">跨对话查档</a> · <a href="https://github.com/zxshm/home-health-qa/blob/main/docs/medical-retrieval.md">检索与核验</a></p>
</td>
<td width="50%" valign="top">
<a href="https://github.com/zxshm/question-notes-agent/tree/main/examples/体验课"><img src="https://raw.githubusercontent.com/zxshm/question-notes-agent/main/docs/assets/plan.jpg" alt="数字信号处理体验课，结合三份模拟卷、课堂笔记和个人疑问安排一小时复习"></a>
<p><strong><a href="https://github.com/zxshm/question-notes-agent">Question Notes · 学习插件</a></strong></p>
<p>记下听课时的疑问，复习时找回对应的课件页和原题。体验课用三份模拟卷演示怎样安排考前一小时。</p>
<p><a href="https://github.com/zxshm/question-notes-agent/tree/main/examples/体验课">数字信号处理体验课</a> · <a href="https://github.com/zxshm/question-notes-agent/blob/main/docs/安装指南.md">安装指南</a></p>
</td>
</tr>
</table>

### 开发与笔记工具

| 项目 | 用途 |
| --- | --- |
| [WeChat MCP Bridge](https://github.com/zxshm/wechat-mcp-bridge) | 通过微信给 Dot 发消息，[接续电脑上的 Codex 对话](https://github.com/zxshm/wechat-mcp-bridge/blob/main/docs/dot-codex-local-control.md)，补充需求、收发文件。 |
| [Dot 网页工作台](https://github.com/zxshm/dot-web-workbench) | 在本机浏览器里选项目、提交附件、回答 Codex 的追问，下载生成的文件。 |
| [Codex 项目同步](https://github.com/zxshm/codex-project-sync) | 在 Windows 和 macOS 之间迁移项目和对话。两边都有改动时，[保留各自的版本](https://github.com/zxshm/codex-project-sync#项目文件与聊天如何比较)。 |
| [AI Study Notes](https://github.com/zxshm/AIStudyNotes) | iPad 手写笔记原型。用 [PencilKit](https://github.com/zxshm/AIStudyNotes/blob/master/AIStudyNotes/Views/PencilCanvasView.swift) 在 PDF 上写笔记，框选推导步骤后在侧栏提问。 |
