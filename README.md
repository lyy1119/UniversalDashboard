# UniversalDashboard

A Dashboard for EVERYTHING!

面向智能家居、运维与实验监控的多用户面板平台。工作流负责采集和处理，面板负责展示。当前提供 React + Ant Design 交互原型和 Go 静态服务。

## 快速体验

使用 Node 24，在 web 目录执行 `npm ci && npm run dev`。默认进入工作流编辑器。

- 点击「工作流」切换文件或查看节点，点击「测试」查看模拟结果。
- 「面板」切换预览，「分享」生成示例链接。「设置」切换主题或进入后台。
- 后台选择「工作流 → 工作流 → 文件」可更换仪表盘的数据，返回「仪表盘」查看。前后台复用编辑页，分别记住选择。

仅使用模拟数据。登录、用户管理和分享范围只演示界面，修改 URL 即可访问示例，请勿接入真实敏感数据。清除站点数据可重置偏好。

## 安装

在 web 目录执行 `npm run build`，随后在项目根目录执行 `go run .`，打开 http://127.0.0.1:8080 。

使用 Release 时，校验 SHA256SUMS.txt 后解压平台程序，将任一 web-dist 包解压到工作目录下的 web/dist。Docker 镜像已包含前端。详见[部署说明](docs/architecture/deployment.md)。

[开发指南](DEVELOPMENT.md) · [架构索引](docs/architecture/overview.md)
