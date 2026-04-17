# Phase 1D 报告

## 1. 本轮目标

本轮目标是把现有 `words` 垂直切片从“结构正确、可继续开发”推进到“本地真实可运行链路更清晰、数据库初始化路径更明确、能够进行最小 smoke test 验真”的状态。

本轮严格只围绕以下范围工作：

- 本地 PostgreSQL 准备方案
- Prisma generate / migrate / seed 真实链路
- `apps/api` 与 `apps/web` 的最小启动体验补强
- `words` 最小闭环的本地验证路径
- `README.md` 与本轮报告固化

## 2. 本轮实际完成内容

- 把根目录 `.env.example` 补成了可直接复制使用的本地开发模板，明确了 PostgreSQL、API、Web 所需最小环境变量。
- 新增了最小化的 [`docker-compose.yml`](/abs/path/C:/NewFiles/lexnet-ielts/docker-compose.yml)，只负责本地 PostgreSQL 16，不额外引入 Redis 等当前阶段无关服务。
- 整理了根目录 `package.json` 脚本，统一了本地数据库启动、Prisma 命令、Web/API 启动命令。
- 补强了 API 启动体验：
  - 根路径 `/api` 返回当前 phase、可用模块和 smoke test 接口映射。
  - 新增 `/api/health` 健康检查接口。
- 补强了 Web 端 API client 的报错信息，在 `.env` 缺失或 API 不可达时能给出更明确的 base URL 提示。
- 修正了 API 构建产物启动路径，保证 `npm --workspace @lexnet/api run start` 指向真实的 Nest 构建输出。
- 继续收口 `enrich-word` placeholder，使 API 运行时不再直接依赖 workspace 包里的 TypeScript 源文件路径，而是通过本地常量和 preview builder 保持当前阶段可启动。
- 将 `words` 相关 DTO 的运行时校验常量改为本地常量，避免 Nest 运行时错误地去加载 `shared-types` 的源码路径。
- 实际执行了 `npm install`、`npm run prisma:generate`、`npm run prisma:migrate:dev`、`npm run prisma:seed`、`npm run build:api`、`npm run build:web`、API 启动等命令，并根据结果修正了阻断本地运行链路的问题。
- 更新了 [`README.md`](/abs/path/C:/NewFiles/lexnet-ielts/README.md)，把从 0 到本地启动的步骤、Prisma 命令用途、words smoke test 路径和常见报错原因固化进仓库。

## 3. 新增/修改文件清单

本轮新增文件：

- [`docker-compose.yml`](/abs/path/C:/NewFiles/lexnet-ielts/docker-compose.yml)
- [`apps/api/src/ai/enrich-word.constants.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/ai/enrich-word.constants.ts)
- [`docs/codex-reports/phase-1d.md`](/abs/path/C:/NewFiles/lexnet-ielts/docs/codex-reports/phase-1d.md)

本轮修改文件：

- [`.env.example`](/abs/path/C:/NewFiles/lexnet-ielts/.env.example)
- [`README.md`](/abs/path/C:/NewFiles/lexnet-ielts/README.md)
- [`package.json`](/abs/path/C:/NewFiles/lexnet-ielts/package.json)
- [`apps/api/package.json`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/package.json)
- [`apps/api/src/app.controller.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/app.controller.ts)
- [`apps/api/src/app.service.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/app.service.ts)
- [`apps/api/src/ai/ai.service.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/ai/ai.service.ts)
- [`apps/api/src/ai/ai.types.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/ai/ai.types.ts)
- [`apps/api/src/queue/queue.service.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/queue/queue.service.ts)
- [`apps/api/src/words/dto/create-word.dto.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/words/dto/create-word.dto.ts)
- [`apps/api/src/words/dto/list-words-query.dto.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/words/dto/list-words-query.dto.ts)
- [`apps/api/src/words/dto/update-word-profile.dto.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/api/src/words/dto/update-word-profile.dto.ts)
- [`apps/web/lib/api/client.ts`](/abs/path/C:/NewFiles/lexnet-ielts/apps/web/lib/api/client.ts)

## 4. 本地数据库与环境变量方案

当前推荐的本地数据库方案是：

- 使用根目录 `docker-compose.yml`
- 只启动一个 PostgreSQL 16 容器
- 通过 `.env` 中的 `POSTGRES_*` 与 `DATABASE_URL` 驱动 Prisma 与 API

当前 `.env.example` 已补齐以下关键变量：

- `NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api`
- `PORT=3001`
- `WEB_APP_URL=http://localhost:3000`
- `POSTGRES_USER=postgres`
- `POSTGRES_PASSWORD=postgres`
- `POSTGRES_DB=lexnet_ielts`
- `POSTGRES_PORT=5432`
- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lexnet_ielts?schema=public`

建议的本地准备流程：

1. 复制 `.env.example` 为 `.env`
2. 执行 `npm run db:up`
3. 执行 `npm run prisma:generate`
4. 执行 `npm run prisma:migrate`
5. 执行 `npm run prisma:seed`

补充说明：

- 当前 Codex 运行环境里没有可用的 `docker` / `docker compose` 命令，因此无法在本轮由代理直接拉起容器；但仓库文件已经补齐到开发者复制 `.env` 后可按 README 直接执行的程度。
- 本轮通过 `Test-NetConnection localhost -Port 5432` 验证到本机 `5432` 端口已有服务在监听，但该实例不接受 `.env.example` 中的默认凭据，因此当前更像是“宿主机上已有一个真实 PostgreSQL 实例”，而不是仓库自己新拉起的容器。

## 5. Prisma 真实链路情况

本轮针对 Prisma 链路做了真实执行与记录。

### 5.1 `prisma generate`

执行命令：

```bash
npm run prisma:generate
```

结果：

- 成功
- Prisma 正常读取了 `.env`
- Prisma Client 已可生成

### 5.2 `prisma migrate dev`

执行命令：

```bash
npm run prisma:migrate:dev -- --name phase_1d_local_check
```

结果分两次：

- 首次在沙箱内执行时失败，报错为 Prisma schema engine 进程启动 `EPERM`
- 之后使用提权方式再次执行，进入 Prisma 阶段后仍失败，返回的是 `Schema engine error`

当前结论：

- `schema.prisma` 本身没有阻断 generate
- 当前仓库已具备 migration 文件与 migrate 命令入口
- 但在本次 Codex 环境中，`migrate dev` 没有完整输出数据库连接层的细节错误，未能完成真正落库验真

### 5.3 `prisma seed`

执行命令：

```bash
npm run prisma:seed
```

结果：

- 失败
- 错误为 `PrismaClientInitializationError`
- 具体原因是：
  - `Authentication failed against database server at localhost`
  - 当前 `DATABASE_URL` 中的用户名/密码与实际监听在 `localhost:5432` 的 PostgreSQL 实例不匹配

### 5.4 当前建议用途

- `npm run prisma:generate`
  用于 schema 改动后的 Prisma Client 刷新，当前仓库已实际通过。
- `npm run prisma:migrate`
  用于本地正式开发迁移链路，推荐在确认 `.env` 与本地 PostgreSQL 凭据一致后执行。
- `npm run prisma:db:push`
  仅适合临时原型或快速校验，不替代正式 migration。
- `npm run prisma:seed`
  用于初始化固定的单人 owner 用户；当前 seed 脚本已存在，等待数据库凭据正确后即可执行。

## 6. 启动命令整理结果

当前统一后的根目录常用命令如下：

- 安装依赖：

```bash
npm install
```

- 启动本地 PostgreSQL：

```bash
npm run db:up
```

- 停止本地 PostgreSQL：

```bash
npm run db:down
```

- 查看 PostgreSQL 日志：

```bash
npm run db:logs
```

- 生成 Prisma Client：

```bash
npm run prisma:generate
```

- 执行本地 migration：

```bash
npm run prisma:migrate
```

- 原型式同步 schema：

```bash
npm run prisma:db:push
```

- 执行 seed：

```bash
npm run prisma:seed
```

- 启动 API 开发服务：

```bash
npm run dev:api
```

- 启动 Web 开发服务：

```bash
npm run dev:web
```

- 构建 API：

```bash
npm run build:api
```

- 构建 Web：

```bash
npm run build:web
```

说明：

- 本轮未额外引入 `concurrently` 等工具做“一键双端启动”，因为当前阶段重点是先把本地数据库和单端可验证链路固化清楚，保持工具栈最小化更合适。

## 7. words 最小 smoke test 路径

当前已整理出 `words` 垂直切片的最小手工验真路径。

前提：

1. `.env` 已正确配置
2. PostgreSQL 已启动且 `DATABASE_URL` 可连接
3. 已执行 `npm run prisma:generate`
4. 已执行 `npm run prisma:migrate`
5. 已执行 `npm run prisma:seed`
6. API 与 Web 已启动

手工验证步骤：

1. 打开 `http://localhost:3000/words`
2. 进入 `http://localhost:3000/words/new`
3. 创建一个单词，例如：
   - lemma: `abandon`
   - familiarity: `2`
   - request enrichment: `true`
4. 创建成功后跳转到 `/words/[wordId]`
5. 在详情页修改 familiarity 或 profile note
6. 返回 `/words`，确认列表可看到更新后的词条
7. 使用搜索、熟悉度过滤、排序、分页进行验证
8. 在详情页执行删除
9. 返回列表确认词条消失

API 级别最小路径：

1. `GET /api/health`
2. `POST /api/words`
3. `GET /api/words?page=1&pageSize=5&sort=latest`
4. `GET /api/words/:wordId`
5. `PATCH /api/words/:wordId/profile`
6. `DELETE /api/words/:wordId`

当前状态说明：

- Web 与 API 代码路径已经支持这条 smoke test
- 目前真实阻断点只剩本地数据库凭据未匹配，导致 Prisma 无法成功连库

## 8. API / Web 启动体验补强

本轮对启动体验做了最小但真实有用的补强。

API 侧：

- 根路径 `/api` 现在会返回：
  - 当前 phase
  - API base path
  - health path
  - 当前已挂载的模块名
  - `words` smoke test 接口清单
- 新增 `/api/health`，用于快速判断服务是否启动成功
- 修正了 API 构建产物的启动路径，从而让 `npm --workspace @lexnet/api run start` 能真正启动到 Nest 应用阶段
- 进一步消除了运行时对 workspace TypeScript 源文件路径的直接依赖，避免编译后 Node 在启动时因为 `*.ts` 路径引用而报错

Web 侧：

- `apps/web/lib/api/client.ts` 现在明确以 `NEXT_PUBLIC_API_BASE_URL` 为首选
- 若未设置该变量，则回退到 `http://localhost:3001/api`
- 若请求失败，会明确提示当前使用的 API base URL，以及是来自环境变量还是默认回退值，减少“服务没起 / 地址配错但报错难懂”的情况

## 9. README 更新内容

本轮已更新 [`README.md`](/abs/path/C:/NewFiles/lexnet-ielts/README.md)，新增或固化了以下内容：

- 当前仓库状态已推进到 Phase 1D
- 当前支持范围只覆盖 `words` 垂直切片
- 本地 PostgreSQL 推荐通过 `docker-compose.yml` 准备
- 从 `npm install` 到 `db:up`、Prisma 命令、API/Web 启动的完整顺序
- `prisma:generate`、`prisma:migrate`、`prisma:db:push`、`prisma:seed` 的用途说明
- `words` 最小 smoke test 步骤
- API 健康检查地址与常见本地报错原因

## 10. 实际运行检查结果

本轮尽量按要求执行了真实命令，结果如下。

### 10.1 `npm install`

执行命令：

```bash
npm install
```

结果：

- 成功

### 10.2 `npm run prisma:generate`

执行命令：

```bash
npm run prisma:generate
```

结果：

- 成功

### 10.3 `npm run prisma:migrate:dev`

执行命令：

```bash
npm run prisma:migrate:dev -- --name phase_1d_local_check
```

结果：

- 失败

具体情况：

- 第一次失败原因为 Prisma schema engine 启动 `EPERM`
- 第二次在提权执行后，仍返回 `Schema engine error`
- 本轮未能在当前 Codex 环境中拿到更细的数据库层报错文本

本轮对应修正：

- 没有继续修改 schema 本身，因为 `prisma generate` 已证明 schema 可生成 client
- 重点改为确保本地 `.env`、Docker Compose、README、seed、API 启动链路都已固化，方便开发者在真实本机环境直接继续排查数据库连接问题

### 10.4 `npm run prisma:seed`

执行命令：

```bash
npm run prisma:seed
```

结果：

- 失败

具体报错原因：

- `PrismaClientInitializationError`
- 数据库身份认证失败
- 当前 `DATABASE_URL` 默认凭据与实际 `localhost:5432` 上的 PostgreSQL 不一致

本轮对应修正：

- 补强 `.env.example` 注释，明确提醒如果本机已有 PostgreSQL，需要先同步真实凭据或改端口
- 在 README 与本报告中明确写出该失败原因，避免后续误以为是 schema、seed 脚本或 API 代码问题

### 10.5 `npm run build:api`

执行命令：

```bash
npm run build:api
```

结果：

- 成功

### 10.6 `npm run build:web`

执行命令：

```bash
npm run build:web
```

结果：

- 成功

### 10.7 API 构建产物启动验证

执行命令：

```bash
npm --workspace @lexnet/api run start
```

结果：

- 应用已经可以启动到 Nest 路由注册阶段
- `/api`、`/api/health`、`/api/words` 等路由已成功映射
- 最终仍在 Prisma 初始化阶段因数据库认证失败而退出

说明：

- 这表明本轮修正已经把启动阻断点从“构建产物路径错误 / workspace 源码路径依赖错误”前移到了“真实数据库凭据不匹配”这一更可操作的层面

### 10.8 当前环境额外限制

- `docker` / `docker compose` 在本次 Codex 环境中不可用，无法由代理实际拉起 `docker-compose.yml`
- 但仓库内本地启动文件已经补齐，可由开发者在具备 Docker 的真实本机环境直接执行

## 11. 已知限制 / 暂未完成

- 当前尚未在本轮环境里完整跑通 `prisma migrate dev`
- 当前尚未在本轮环境里成功执行 `prisma seed`
- 原因不是 `words` 业务代码阻断，而是本地 PostgreSQL 认证信息未与 `.env` 对齐
- 当前未新增 Redis / BullMQ 真实消费者，仍保持 Phase 1D 允许的 placeholder 边界
- 当前未进入新的业务模块，也未实现完整 auth
- 当前未补自动化 e2e 测试；本轮只固化了真实可手工执行的 smoke test 路径

## 12. 下一步最合理建议（是否进入 Phase 2A）

建议暂时**不要直接进入 Phase 2A 新业务扩展**，而是先做一个很轻的“Phase 1D 收尾检查”或直接在本机完成最后一小步验真：

1. 在具备 Docker 的本机执行 `npm run db:up`
2. 确认 `.env` 中 `DATABASE_URL` 与容器凭据一致
3. 重新执行：
   - `npm run prisma:migrate`
   - `npm run prisma:seed`
   - `npm run dev:api`
   - `npm run dev:web`
4. 按本报告第 7 节完成一次完整 words smoke test

如果以上四步在真实本机全部通过，再进入 Phase 2A 会更稳，因为那时本地开发底座、数据库初始化、words 最小闭环都已经完成真实落地验证。
