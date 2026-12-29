# UniversalDashboard 开发指南

部署、备份和首次运行见 [README](README.md)。本文仅作开发入口与导航，专题存于 docs。

## 项目地图

| 开发任务 | 先读 |
| --- | --- |
| 模块、依赖方向、运行时边界、数据流 | [系统架构与源码索引](docs/architecture/overview.md) |
| 构建、发布、部署与恢复 | [发布与部署](docs/architecture/deployment.md) |
| 抽象、职责、依赖决策 | [设计原则](docs/development/principles.md) |
| 文件组织、测试、提交 | [源码组织与维护](docs/development/coding-standards.md) |
| Agent 工作方式 | [AGENTS](AGENTS.md) |

## 从源码运行

Install Go as specified by go.mod. Run `go mod download` then `go run .`. Frontend: in `web` run `npm ci` and `npm run dev`.

使用 Node 24 与 go.mod 指定的 Go 版本。静态服务启动前在 web 执行 `npm run build`。参数见[部署说明](docs/architecture/deployment.md)。

## 验证与发布

`go vet ./...` and `go test ./...`. In `web` run `npm ci`, `npm test --if-present` and `npm run build`.

- 修复缺陷前尽量复现，补上能在旧实现失败的回归用例。
- 记录验证条件、结果和未覆盖边界；接口和存储改动核对兼容性。
- 修改运行行为同步 README；结构与数据流变化同步专题，按节标注最近核实日期，只更新核对过的部分。

发行规则见[发布与部署](docs/architecture/deployment.md)。新版本先添加 `docs/release-notes/vX.Y.Z.md`，随代码合入 main；仅在明确要求发布时打标签。

## 已知边界

工作流、账号与共享均使用演示数据。验证时分别在桌面与手机宽度测试文件切换、仪表盘绑定、主题、退出后公开和私有面板。
