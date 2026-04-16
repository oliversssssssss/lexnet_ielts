# Phase 1C 报告

## 1. 本轮目标

在不越界到新业务模块的前提下，把现有 `words` 垂直切片从“能开发”补强到“更稳、更清晰、更容易继续扩展”，重点覆盖 Prisma 本地链路、API DTO 校验和错误结构、shared-types 契约接入、前端最小可用交互，以及 enrich placeholder 的结构化升级。

## 2. 本轮实际完成内容

- 补强了 `prisma/schema.prisma`，让当前模型关系更一致，并为 enrich placeholder 增加了持久字段。
- 新增首版正式 migration 文件：
  - `prisma/migrations/20260416000100_phase_1c_words_baseline/migration.sql`
  - `prisma/migrations/migration_lock.toml`
- 新增最小 `prisma/seed.mjs`，用于本地 upsert 固定 mock owner 用户。
- 根目录补充 Prisma 开发脚本：
  - `prisma:migrate:dev`
  - `prisma:db:push`
  - `prisma:seed`
- `packages/shared-types` 升级为真实 contract：
  - words 查询参数、分页、排序、过滤
  - enrich placeholder 状态结构
  - API 错误结构
- `apps/api` 增加了 `class-validator` / `class-transformer` 校验链。
- `apps/api` 为 `POST /words`、`GET /words`、`PATCH /words/:wordId/profile` 落地 DTO 校验。
- `apps/api` 增加 `words` 控制器级统一错误过滤器，统一参数错误、冲突、找不到、非法 familiarity 的返回格式。
- `GET /words` 现已支持真实分页、排序和过滤：
  - `page`
  - `pageSize`
  - `sort`
  - `q`
  - `familiarity`
- `apps/api` 的 `words.types.ts` 改为直接复用 `shared-types` 的响应契约，减少重复定义。
- `apps/api` 的 enrich placeholder 进一步结构化，明确：
  - 对外 public state
  - prompt 模板构建点
  - JSON schema 校验接入点
  - future worker 接入点
- `apps/web` 的 `/words` 页面增加搜索、分页、排序、familiarity 过滤。
- `apps/web` 的 `/words/new` 增加前端基础校验、错误提示、成功后跳转反馈。
- `apps/web` 的 `/words/[wordId]` 增加更新成功反馈、删除确认、详情错误态保留。
- 实际完成依赖安装、Prisma generate、全 workspace typecheck、API build、Web build。

## 3. 新增/修改文件清单

新增：

- `docs/codex-reports/phase-1c.md`
- `prisma/seed.mjs`
- `prisma/migrations/migration_lock.toml`
- `prisma/migrations/20260416000100_phase_1c_words_baseline/migration.sql`
- `packages/shared-types/src/api.ts`
- `apps/api/src/words/words.http-exception.filter.ts`
- `package-lock.json`

修改：

- `package.json`
- `prisma/schema.prisma`
- `packages/shared-types/src/index.ts`
- `packages/shared-types/src/word.ts`
- `packages/prompts/src/enrich-word.prompt.ts`
- `apps/api/package.json`
- `apps/api/tsconfig.json`
- `apps/api/src/main.ts`
- `apps/api/src/prisma/prisma.service.ts`
- `apps/api/src/ai/ai.types.ts`
- `apps/api/src/ai/ai.service.ts`
- `apps/api/src/queue/queue.service.ts`
- `apps/api/src/words/dto/create-word.dto.ts`
- `apps/api/src/words/dto/list-words-query.dto.ts`
- `apps/api/src/words/dto/update-word-profile.dto.ts`
- `apps/api/src/words/words.controller.ts`
- `apps/api/src/words/words.mapper.ts`
- `apps/api/src/words/words.repository.ts`
- `apps/api/src/words/words.service.ts`
- `apps/api/src/words/words.types.ts`
- `apps/web/package.json`
- `apps/web/lib/api/client.ts`
- `apps/web/lib/api/words.ts`
- `apps/web/components/words/words-list-client.tsx`
- `apps/web/components/words/new-word-form.tsx`
- `apps/web/components/words/word-detail-client.tsx`

## 4. Prisma / migration / 本地数据库链路变化

本轮 Prisma 变化：

- `UserWord` 新增 enrich placeholder 持久字段：
  - `enrichmentStatus`
  - `enrichmentJobId`
  - `enrichmentTaskName`
  - `enrichmentSchemaName`
  - `enrichmentRequestedAt`
- 增加 `UserWord.enrichmentStatus` 索引，便于后续最小队列状态查询。
- 保留 Phase 1B 已建立的 `User` / `Lexeme` / `UserWord` / `WordRelation` 基础结构，不越界到其他业务表。

首版正式 migration：

- 已生成并落盘：
  - `prisma/migrations/20260416000100_phase_1c_words_baseline/migration.sql`
  - `prisma/migrations/migration_lock.toml`
- 这份 migration 是基于当前 schema 从空库 diff 出来的首版基线 SQL。

最小 seed：

- 新增 `prisma/seed.mjs`
- 作用是 upsert 固定 mock owner 用户：`local-owner@lexnet.local`
- 不引入复杂初始化系统，也不越界到业务数据灌库

当前本地数据库如何启动或准备：

1. 先把 `.env.example` 复制为 `.env`
2. 在 `.env` 中填写真实 `DATABASE_URL`
3. 启动本地 PostgreSQL

如果本机未安装 PostgreSQL，可用一个最小 Docker 命令准备本地数据库：

```bash
docker run --name lexnet-postgres ^
  -e POSTGRES_USER=postgres ^
  -e POSTGRES_PASSWORD=postgres ^
  -e POSTGRES_DB=lexnet_ielts ^
  -p 5432:5432 ^
  -d postgres:16
```

`.env` 中可使用：

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lexnet_ielts?schema=public
```

migration 如何执行：

1. 安装依赖：`npm install`
2. 生成 Prisma Client：`npm run prisma:generate`
3. 准备 `.env` 和 PostgreSQL
4. 执行开发迁移：`npm run prisma:migrate:dev`
5. 如需要 mock owner 用户：`npm run prisma:seed`

`prisma generate / migrate dev / db push` 建议用途：

- `npm run prisma:generate`
  - 只生成 Prisma Client
  - 适合 schema 改动后同步 client 类型
  - 不会改数据库结构
- `npm run prisma:migrate:dev`
  - 本地开发的正式迁移主流程
  - 会读取已有 migration，并在 schema 变化时生成/应用新 migration
  - 适合团队日常开发和可追踪 schema 演进
- `npm run prisma:db:push`
  - 直接把 schema 推到数据库
  - 适合一次性原型验证或临时同步
  - 不适合替代正式迁移历史

## 5. API 与 DTO / 错误结构变化

DTO 校验：

- `POST /words`
  - `CreateWordDto` 已加入 class-validator 校验
  - 覆盖 `lemma`、`language`、`partOfSpeech`、`cefrLevel`、`notes`、`familiarity`、`statusNote`、`requestEnrichment`
- `GET /words`
  - `ListWordsQueryDto` 已加入 class-validator 校验
  - 覆盖 `q`、`familiarity`、`page`、`pageSize`、`sort`
- `PATCH /words/:wordId/profile`
  - `UpdateWordProfileDto` 已加入 class-validator 校验
  - 覆盖 `familiarity`、`statusNote`

统一错误返回：

- 新增 `apps/api/src/words/words.http-exception.filter.ts`
- 当前 words 接口统一返回最小错误结构：
  - `statusCode`
  - `errorCode`
  - `message`
  - `details`
  - `path`
  - `timestamp`

当前已明确覆盖的错误类型：

- 参数非法
  - `VALIDATION_ERROR`
- 词条不存在
  - `WORD_NOT_FOUND`
- 重复创建冲突
  - `WORD_DUPLICATE`
- 非法 familiarity 值
  - `INVALID_FAMILIARITY`
- 空 profile 更新请求
  - `WORD_PROFILE_EMPTY`
- lemma 缺失
  - `WORD_LEMMA_REQUIRED`

`GET /words` 查询能力增强：

- 分页：
  - `page`
  - `pageSize`
- 排序：
  - `latest`
  - `alphabetical`
- 过滤：
  - `q`
  - `familiarity`

后端实现说明：

- 分页是真实分页，不是前端伪分页
- repository 使用 `count + findMany` 的事务式查询返回总数和当前页数据
- 排序在数据库层完成
- familiarity 过滤在数据库层完成
- `lexeme._count` 用于计算 relationCount，避免列表接口逐条额外查关系数

## 6. shared-types 接入情况

本轮 `packages/shared-types` 已从“占位包”升级为真实 contract 来源。

当前已接入的核心内容：

- words 请求类型
  - `CreateWordInput`
  - `UpdateWordProfileInput`
  - `ListWordsQuery`
- words 响应类型
  - `WordListItem`
  - `WordDetail`
  - `WordsListResponse`
  - `DeleteWordResponse`
- 查询常量
  - `WORD_FAMILIARITY_LEVELS`
  - `WORDS_SORT_OPTIONS`
- enrich placeholder 状态类型
  - `IdleWordEnrichmentState`
  - `QueuedPlaceholderWordEnrichmentState`
- 通用 API 错误类型
  - `ApiErrorResponse`
  - `ApiErrorDetail`

`apps/web` 接入情况：

- `apps/web/lib/api/words.ts` 已使用 shared-types 作为请求/响应 contract
- 前端组件直接消费 shared-types 的 query、sort、familiarity、detail 等类型

`apps/api` 接入情况：

- DTO 类实现 shared-types 的基础请求接口
- `apps/api/src/words/words.types.ts` 改为直接 re-export shared-types 响应契约
- service / mapper / filter 也引用了 shared-types 的部分基础类型

边界说明：

- `apps/api` 没有强行把 repository 或 Prisma 内部实体完全耦合到 shared-types
- shared-types 只承载接口 contract 和跨端共享形状
- 数据库访问细节、Prisma payload 类型、Nest 内部异常对象仍留在后端内部

## 7. 前端页面变化

`/words`：

- 增加搜索输入
- 增加排序切换
- 增加 familiarity 过滤
- 增加 pageSize 选择
- 增加上一页 / 下一页最小分页交互
- 增加当前页、总页数、刷新中状态展示
- 列表错误信息统一走 API 错误 message

`/words/new`：

- 增加基础表单校验：
  - lemma 必填
  - lemma 长度限制
  - notes 长度限制
  - statusNote 长度限制
- 增加前端本地校验错误展示
- 增加 API 返回校验 details 展示
- 增加“创建成功，正在跳转”提示
- 保持成功后自动跳转到详情页

`/words/[wordId]`：

- 保留详情加载错误态
- 更新 profile 成功后显示成功反馈
- 更新 profile 失败后显示 API 错误信息
- 删除前增加 `window.confirm` 最小确认交互
- enrich 卡片现在会显示更完整的 queued-placeholder 信息：
  - `taskName`
  - `schemaName`
  - `queueName`
  - `requestedAt`

## 8. enrich placeholder 当前结构

本轮 enrich placeholder 比 Phase 1B 更接近真实系统，但仍未接入真实外部 AI 或真实队列消费。

当前触发方式：

- `POST /words` 传入 `requestEnrichment: true`
- `WordsService` 会调用 `QueueService.enqueueEnrichWord()`

当前返回结构：

- API 会返回 `WordDetail.enrichment`
- 若已触发 enrich，则结构为 `queued-placeholder`

当前 `queued-placeholder` 对外 public state 形状：

- `status`
- `jobId`
- `queueName`
- `taskName`
- `promptVersion`
- `schemaName`
- `responseMode`
- `validationStatus`
- `requestedAt`

当前内部 draft 已预留的接入点：

- prompt 模板调用点
  - `apps/api/src/ai/ai.service.ts`
  - 使用 `@lexnet/prompts` 的 `buildEnrichWordPrompt()`
- JSON schema 校验接入点
  - `draft.validation`
  - 当前状态为 `reserved`
- future processor / worker 接入点
  - `draft.processor`
  - 当前模式为 `future-worker`
  - 当前状态为 `reserved`

当前持久化情况：

- `UserWord` 已持久化最小 enrich 占位字段
- 因此创建后再次 `GET /words/:wordId` 仍能看到 queued-placeholder 状态

仍然明确未做的事：

- 未接任何外部模型
- 未接 Redis / BullMQ 消费进程
- 未做 reading / writing / speaking 任务

## 9. 实际运行检查结果

本轮实际执行情况如下：

- `npm install`
  - 已执行成功
- `npm run prisma:format`
  - 已执行成功
- `npm run prisma:generate`
  - 已执行成功
- `npm run typecheck`
  - 已执行成功
- `npm run build:api`
  - 已执行成功
- `npm run build:web`
  - 已执行成功

额外数据库链路尝试：

- `npm run prisma:migrate:dev -- --name phase_1c_words_baseline --create-only`
  - 已实际执行
  - 失败原因明确：当前仓库没有配置 `.env` 中的 `DATABASE_URL`
  - 错误为 Prisma `P1012`

这说明：

- 代码、类型、Next/Nest 构建链路已通过
- 当前唯一未真正跑通的是“连接到本地 PostgreSQL 的 migrate dev 应用步骤”
- 卡点不是 schema 本身，而是当前工作区没有本地数据库连接配置

## 10. 启动命令

依赖安装：

```bash
npm install
```

准备 Prisma Client：

```bash
npm run prisma:generate
```

开发迁移：

```bash
npm run prisma:migrate:dev
```

快速同步数据库结构：

```bash
npm run prisma:db:push
```

最小 seed：

```bash
npm run prisma:seed
```

启动 API：

```bash
npm run dev:api
```

启动 Web：

```bash
npm run dev:web
```

## 11. 测试步骤

1. 复制 `.env.example` 为 `.env`
2. 准备本地 PostgreSQL，并确保 `DATABASE_URL` 可连接
3. 执行 `npm install`
4. 执行 `npm run prisma:generate`
5. 执行 `npm run prisma:migrate:dev`
6. 如需要固定 owner 用户，执行 `npm run prisma:seed`
7. 启动 API：`npm run dev:api`
8. 启动 Web：`npm run dev:web`
9. 打开 `/words`
10. 在 `/words/new` 创建一个单词，例如：
    - lemma: `abandon`
    - familiarity: `2`
    - requestEnrichment: `true`
11. 创建成功后跳转到 `/words/[wordId]`
12. 在 `/words` 页面验证：
    - 搜索是否生效
    - familiarity 过滤是否生效
    - 排序切换是否生效
    - 分页是否生效
13. 在 `/words/[wordId]` 页面验证：
    - 更新 profile 是否显示成功反馈
    - 删除前是否出现确认
    - enrich 卡片是否显示 queued-placeholder 信息
14. 用接口验证错误结构：

```bash
curl "http://localhost:3001/api/words?page=1&pageSize=5&sort=latest"
```

```bash
curl "http://localhost:3001/api/words?page=1&pageSize=5&sort=alphabetical&familiarity=2"
```

```bash
curl -X POST http://localhost:3001/api/words ^
  -H "Content-Type: application/json" ^
  -d "{\"lemma\":\"\",\"familiarity\":9}"
```

预期最后一个请求返回统一错误结构，而不是松散文本错误。

## 12. 已知限制 / 暂未完成

- 当前仍未实现完整登录，owner 用户仍是固定 mock user。
- 当前 migration 文件已生成，但尚未在真实本地数据库上成功应用，因为工作区当前没有配置 `DATABASE_URL`。
- 当前没有新增 relations 的写入接口，只保留读取骨架。
- 当前 enrich placeholder 仍然没有真实 worker 消费。
- 当前没有接真实外部 AI，也没有做 runtime JSON schema 校验执行。
- 当前没有接真实 Redis / BullMQ。
- 当前前端仍是“稳定的最小可用页”，没有进入更复杂的批量操作、复合筛选、乐观更新或表格化视图。
- 当前没有进入 readings / writings / speakings / review / dashboard 新业务开发。

## 13. 下一步最合理建议（Phase 2A）

最合理的 Phase 2A 建议仍然应从 `words` 线继续往前走，但进入更明确的“可持续 feature 增长”阶段：

- 先把本地 PostgreSQL + `.env` + `migrate dev` 真正跑通并固化为团队标准开发起步流程
- 为 relations 增加最小写入能力，让单词详情页可以维护基础关系
- 为 words detail 增加最小 enrich 结果落库结构，但仍保持外部 AI 为 placeholder 或人工导入
- 为 words 列表增加更稳定的 URL query 同步，方便刷新和分享当前筛选状态
- 为 API 增加更系统的 response DTO / presenter 层，继续降低 controller 直接耦合
- 在不做完整 auth 的前提下，开始规划 owner context 从固定 mock 过渡到更正式的 session boundary
