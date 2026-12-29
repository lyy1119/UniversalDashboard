# 构建、发布与部署

[开发指南](../../DEVELOPMENT.md) · [CI 工作流](../../.github/workflows/build.yml)

```mermaid
flowchart TD
  Ref["main / PR / 手动分支 / v* 标签"] --> Guard["检查引用与计算版本"]
  Guard --> Test["测试"]
  Test --> Build["平台构建"]
  Guard --> Web["Web 静态资源"]
  Web --> Build
  Build --> Art["归档 Actions 产物"]
  Art --> Tag{"合法标签 push?"}
  Tag -->|否| End["仅保留产物"]
  Tag -->|是| Release["生成发布说明、校验和与 Release"]
```

Go 使用 CGO_ENABLED=0 交叉构建 Linux 和 Windows 的 amd64、arm64 程序。main.version 与 VITE_APP_VERSION 使用同一版本。每次构建上传四个二进制、一份 web-dist 和两份 Linux Docker 镜像。Release 另外将 Linux 程序以 0755 打包为 tar.gz，Windows 程序打包为 ZIP，同一份 Web 资源分别制成 tar.gz 和 ZIP。镜像使用 Buildx 从对应 Linux 程序和前端组装，以 docker load 兼容的 tar.gz 发布。

标签必须指向已在 main 历史中的提交，且为 push 触发。Release 使用同次构建的产物。
版本文件 docs/release-notes/<tag>.md 与 template.md 合并，模板中的 {{VERSION}} 替换为完整标签，附自动变更记录；缺失版本日志会警告但仍生成通用说明。

发布权限仅给 Release job。Demo 需单独配置环境、服务器、严格 SSH 主机验证与健康检查，默认不部署。程序/静态文件回滚不等同于数据回滚；不兼容迁移前必须备份。

## 运行与回退

最近核实 2026-12-29。将前端解压至 web/dist，运行 ./UniversalDashboard 或 UniversalDashboard.exe。默认 -addr 127.0.0.1:8080，-web 指向公开静态目录，GET /healthz 返回版本。Docker 使用 docker load -i 镜像文件，再运行 docker run --rm -p 127.0.0.1:8080:8080 universaldashboard:标签。回退时将程序和前端一同换回上版，或重载旧镜像。目前无服务端业务数据。

## 构建产物清理

Actions 按构建批次保留最近 3 次产物（含本次），所有分支、标签和 PR 共用名额。单份产物最长保留 14 天，Release 附件不受影响。 `cleanup.yml` 在构建开始和结束时分别检查，按启动时间排序，只删除 `build.yml` 已结束批次的旧产物。并行构建期间可能暂时超过 3 批。
