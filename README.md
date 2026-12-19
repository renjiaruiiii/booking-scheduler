# 可配置预约与资源排期系统

面向会议室、运动场馆等场景的全栈预约系统，覆盖资源维护、周期排期、在线预约和后台运营。项目提供 `35+` 个 REST API，并支持 Docker Compose 部署。

## 核心功能

- **三类角色与权限控制：** 普通用户（`USER`）浏览资源、预约和管理自己的预约；资源管理员（`RESOURCE_ADMIN`）维护本人管理的资源与规则、处理相关预约；系统管理员（`SYSTEM_ADMIN`）管理全部资源和预约、用户角色、操作日志及 Outbox 事件。基于 JWT + RBAC 控制功能权限，并按资源范围限制管理员可访问的数据。
- **资源排期：** 配置每周多个开放日和时段，设置排除日期，并按日期范围批量生成时间片。修改规则后可重新生成，同时保留已预约和阻塞的时间片。
- **预约流程：** 支持查询可约时间、提交和取消预约，以及管理员确认、拒绝和完成预约。
- **并发一致性：** 使用 Prisma 事务、时间片条件更新、唯一约束和幂等键，避免并发超卖与重复提交。
- **异步事件与审计：** 通过 Outbox + BullMQ 投递预约事件并处理失败重试；操作日志记录资源、规则、预约和角色等关键变更。

## 性能记录

- **批量排期：** 规则命中场景下生成 `90` 天时间片，耗时由 `0.338s` 降至 `0.008s`，约提升 `42` 倍。
- **Redis 缓存：** 测试响应时间由约 `310ms` 降至 `100ms`，降低约 `68%`；容器内测试吞吐量约 `1000 QPS`，错误率 `0%`。
- **并发预约：** `15` 个请求同时抢占同一时间片时，仅 `1` 个成功、`14` 个返回预期冲突，超卖率 `0%`；同一幂等请求重复提交 `3` 次仅创建 `1` 条预约。

> 性能数据来自项目测试记录。`1000 QPS` 为容器内测试结果，不代表公网访问性能。

## 技术栈

- **前端：** React、TypeScript、Ant Design、Vite
- **后端：** NestJS、Prisma、REST API、Swagger
- **数据与异步：** MySQL、Redis、BullMQ、Outbox
- **部署：** Docker、Docker Compose、Nginx

## 本地运行

环境要求：Node.js 22+、pnpm 10+、Docker Desktop。

1. 安装依赖，并复制 `.env.example` 为 `.env`。Windows PowerShell 可运行：

```powershell
pnpm install
Copy-Item .env.example .env
```

2. 启动 MySQL 和 Redis，并应用 Prisma 迁移：

```bash
docker compose -p booking-scheduler up -d
pnpm --filter @booking/api exec prisma migrate dev
```

3. 分别在两个终端启动 API 和前端：

```bash
pnpm dev:api
pnpm dev:web
```

本地地址：

- 前端：<http://localhost:5173>
- API 健康检查：<http://localhost:3000/api/v1/health>
- Swagger 文档：<http://localhost:3000/api/v1/docs>

## Docker 部署

仓库提供生产环境 Compose 配置及 API、Web 镜像。将 `.env.production.example` 复制为 `.env.production`，填入数据库凭据和 JWT 密钥后启动：

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

真实密钥和生产环境配置不要提交到仓库。

## 验证

```bash
pnpm format:check
pnpm typecheck
pnpm test
```

## 项目结构

```text
apps/api/                NestJS API、Prisma Schema 与数据库迁移
apps/web/                React 前端
scripts/                 数据库备份与通用 k6 脚本
docker-compose.yml       本地 MySQL、Redis
docker-compose.prod.yml 生产环境服务编排
```
