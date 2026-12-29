# 系统架构与源码索引

最近核实 2026-12-29 · [开发指南](../../DEVELOPMENT.md) · [部署](deployment.md)

UniversalDashboard 是独立的多用户监控平台，覆盖智能家居、运维、实验监控。平台管理用户、工作流和多个面板。以下为目标数据流，当前仅实现界面及静态托管。

```mermaid
flowchart TD
  Trigger[定时触发] --> Source[数据源]
  Source --> Transform[解析与处理]
  Transform --> Live[实时输出]
  Transform --> History[历史节点]
  History <--> CSV[分段 CSV]
  History --> Trend[历史查询]
  Live --> API[面板读取 API]
  Trend --> API
  DB[SQLite 权限与绑定] --> API
  API --> UI[卡片渲染]
```

| 关注点 | 当前实现 | 目标设计 |
| --- | --- | --- |
| 启动、健康检查 | [Go 服务](../../main.go)、[测试](../../main_test.go) | [构建与部署](deployment.md) |
| 页面、用户和共享 | [App 与共用 Editor](../../web/src/main.tsx) | [访问与展示](access.md) |
| 示例流、画布、卡片 | [Canvas 和 Board](../../web/src/Flow.tsx) | [工作流与历史存储](workflow.md) |

当前通过 URL hash 切换页面。浏览器 localStorage 保存演示会话、主题和前后台各自的工作流选择。前后台共用 Editor，后台固定浅色，隐藏面向用户的分享和设置。预览、链接与后台仪表盘复用 Board。移动端重排节点和连线。已提供 Web App Manifest，PWA 离线能力和安装验证待完成。
