# 可配置预约与资源排期系统

面向会议室、运动场馆等场景的全栈预约系统，支持资源管理、周期规则排期、在线预约和后台运营，并提供 Docker Compose 部署配置。

## 项目亮点

- **预约一致性：** 使用 Prisma 事务、时间片条件更新、唯一约束和幂等键，保证并发预约时不超卖、不重复创建。
- **灵活排期：** 支持每周多日规则、排除日期和按日期范围批量生成时间片，规则调整后可重新生成。
- **性能优化：** 90 天时间片批量生成耗时由 `0.338s` 降至 `0.008s`，约提升 `42` 倍；Redis 缓存测试响应时间由约 `310ms` 降至 `100ms`。容器内测试约 `1000 QPS`，错误率 `0%`。
- **可靠异步与审计：** 使用 Outbox + BullMQ 投递业务事件并支持失败重试；操作日志记录关键管理行为。
- **权限管理：** 基于 JWT + RBAC 实现用户、资源管理员和系统管理员权限及数据范围控制。

> 性能数据来自项目测试记录；`1000 QPS` 为容器内测试结果，不代表公网访问性能。

## 技术栈

NestJS、React、TypeScript、Prisma、MySQL、Redis、BullMQ、Ant Design、Docker Compose

## 本地运行

环境要求：Node.js 22+、pnpm 10+、Docker Desktop。

1. 安装依赖，并将 `.env.example` 复制为 `.env`。

```bash
pnpm install
```

2. 启动 MySQL 和 Redis，再应用数据库迁移。

```bash
docker compose -p booking-scheduler up -d
pnpm --filter @booking/api exec prisma migrate dev
```

3. 分别启动 API 和前端。

```bash
pnpm dev:api
pnpm dev:web
```

访问地址：

- 前端：<http://localhost:5173>
- API 健康检查：<http://localhost:3000/api/v1/health>
- Swagger API 文档：<http://localhost:3000/api/v1/docs>

## Docker 部署

仓库提供生产环境 Compose 文件及 API、Web 镜像。准备 `.env.production`，配置数据库凭据和 JWT 密钥后启动：

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

配置变量可参考 `.env.production.example`。真实密钥和生产环境变量不要提交到仓库。

## 验证

```bash
pnpm format:check
pnpm typecheck
pnpm test
```

## 目录结构

```text
apps/api/               NestJS API、Prisma Schema 与数据库迁移
apps/web/               React 前端
scripts/                数据库备份与通用 k6 脚本
docker-compose.yml      本地 MySQL、Redis
docker-compose.prod.yml 生产环境服务编排
```
