# Phase 1B 报告

## 1. 本轮目标

在 Phase 1A 骨架基础上，只打通 `words` 垂直切片的最小闭环，包括 Prisma 模型补强、`apps/api` 的 words/lexemes/relations/ai/queue 最小能力、`apps/web` 的 `/words`、`/words/new`、`/words/[wordId]` 数据流，以及统一的仓库汇报规则。

## 2. 本轮实际完成内容

- 新增根目录 `AGENTS.md`，写入后续轮次统一遵守的汇报与开发规则。
- 新增 `docs/codex-reports/phase-1b.md`，作为本轮唯一详细汇报文件。
- 补强 `prisma/schema.prisma`，使 `User`、`Lexeme`、`UserWord`、`WordRelation` 达到第一版可生成 client 的状态。
- 扩展 `packages/shared-types` 的 auth / word 共享类型，覆盖 words 基础请求、响应和数据流形状。
- 补强 `packages/prompts` 的 `enrich-word.prompt.ts`，加入 JSON-only 约束、schema 名称和可直接接入的 prompt builder。
- 在 `apps/api` 中实现了真实的 words 垂直切片：
  - `POST /words`
  - `GET /words`
  - `GET /words/:wordId`
  - `PATCH /words/:wordId/profile`
  - `DELETE /words/:wordId`
- 在 `apps/api` 中补了 `lexemes` 的最小 find-or-create 能力。
- 在 `apps/api` 中补了 `relations` 的最小查询骨架服务。
- 在 `apps/api` 中补了 `ai` / `queue` 的 enrich-word 任务占位，不接真实外部模型。
- 在 `apps/web` 中改为真实 API 方案，新增最小 API client 与 words 页面交互组件。
- 将 `/words`、`/words/new`、`/words/[wordId]` 从纯占位页面升级为最小可开发数据流页面。

## 3. 新增/修改文件清单

新增：

- `AGENTS.md`
- `apps/api/src/auth/mock-current-user.ts`
- `apps/api/src/lexemes/lexemes.repository.ts`
- `apps/api/src/lexemes/lexemes.service.ts`
- `apps/api/src/relations/relations.repository.ts`
- `apps/api/src/relations/relations.service.ts`
- `apps/api/src/ai/ai.types.ts`
- `apps/api/src/ai/ai.service.ts`
- `apps/api/src/queue/queue.service.ts`
- `apps/api/src/words/dto/create-word.dto.ts`
- `apps/api/src/words/dto/list-words-query.dto.ts`
- `apps/api/src/words/dto/update-word-profile.dto.ts`
- `apps/api/src/words/words.types.ts`
- `apps/api/src/words/words.mapper.ts`
- `apps/api/src/words/words.repository.ts`
- `apps/api/src/words/words.service.ts`
- `apps/api/src/words/words.controller.ts`
- `apps/web/lib/api/client.ts`
- `apps/web/lib/api/words.ts`
- `apps/web/components/words/familiarity-badge.tsx`
- `apps/web/components/words/words-list-client.tsx`
- `apps/web/components/words/new-word-form.tsx`
- `apps/web/components/words/word-detail-client.tsx`
- `docs/codex-reports/phase-1b.md`

修改：

- `prisma/schema.prisma`
- `packages/shared-types/src/auth.ts`
- `packages/shared-types/src/word.ts`
- `packages/prompts/src/enrich-word.prompt.ts`
- `apps/api/src/lexemes/lexemes.module.ts`
- `apps/api/src/relations/relations.module.ts`
- `apps/api/src/ai/ai.module.ts`
- `apps/api/src/queue/queue.module.ts`
- `apps/api/src/words/words.module.ts`
- `apps/web/app/words/page.tsx`
- `apps/web/app/words/new/page.tsx`
- `apps/web/app/words/[wordId]/page.tsx`

## 4. Prisma / 数据模型变化

- `User`
  - 保持单人使用前提，但继续保留 `userWords` 关系。
  - 新增 `@@index([createdAt])`，便于后续基础管理和排序。
- `Lexeme`
  - 新增 `normalizedLemma`，用于去重和后续检索。
  - 新增 `exampleSentence` 预留字段。
  - 唯一约束改为 `@@unique([normalizedLemma, language])`，避免大小写或空格差异导致重复词条。
  - 增加 `lemma` 和 `normalizedLemma` 索引。
- `UserWord`
  - 保持 `familiarity`、`statusNote`、`lastReviewedAt` 结构。
  - 增加 `@@index([userId, updatedAt])` 和 `@@index([lexemeId])`，便于 owner 列表和 lexeme 关联查询。
- `WordRelation`
  - 保持 source / target 双向关系模型。
  - 增加 `sourceLexemeId`、`targetLexemeId` 索引，便于 detail 页面关系查询。

当前 schema 目标是“client 可生成、关系合理、最小可用”，没有在本轮越界扩展完整业务表。

## 5. API 变化

新增并接通的接口：

- `POST /words`
  - 创建用户词条记录。
  - 内部会先 `findOrCreate` 对应 `Lexeme`。
  - 可选 `requestEnrichment`，为 true 时仅入一个 enrich placeholder job，不做真实 AI 调用。
- `GET /words`
  - 返回 owner 用户的词条列表。
  - 支持最小查询参数 `q`。
- `GET /words/:wordId`
  - 返回单个词条详情。
  - 包含最小 relations 只读数据和 enrich 占位状态。
- `PATCH /words/:wordId/profile`
  - 仅更新 `familiarity` 与 `statusNote`。
- `DELETE /words/:wordId`
  - 删除当前 owner 下的 `UserWord` 记录。

内部补齐的模块：

- `prisma`
  - 继续作为全局可复用数据接入层。
- `lexemes`
  - 支持 `findOrCreate`，会对 lemma 做最小规范化。
- `relations`
  - 仅提供 detail 页面所需的最小读取能力。
  - 本轮未开放 relations controller。
- `ai`
  - 提供 `enrich-word` 任务 draft 结构。
  - 标明未来 JSON-only 和 schema validation 预留位置。
- `queue`
  - 提供 `enqueueEnrichWord` 入口占位。
  - 当前只返回 `queued-placeholder` 结果，不接 Redis / BullMQ 真实消费。

当前 owner 处理方式：

- 本轮采用固定 mock current user。
- 固定用户信息位于 `apps/api/src/auth/mock-current-user.ts`。
- `WordsService` 在读写前会自动 `upsert` 这个 owner 用户。
- 这是为了在不实现完整 auth 的前提下，把 words 垂直切片真正打通。

## 6. 前端页面变化

- `/words`
  - 从静态占位升级为真实 API 列表页。
  - 支持最小搜索。
  - 支持跳转到新建页与详情页。
- `/words/new`
  - 从占位升级为最小可提交表单。
  - 支持 lemma、language、partOfSpeech、cefrLevel、notes、familiarity、statusNote、requestEnrichment。
  - 创建成功后跳转到详情页。
- `/words/[wordId]`
  - 从占位升级为详情页。
  - 支持读取详情、查看 relations、查看 enrich 占位状态。
  - 支持更新 profile 和删除词条。
- `/login`
  - 继续保持轻量占位，没有进入真实登录。
- `/`
  - 保持简版 dashboard，没有扩展为真实统计页。

## 7. 当前 words 数据流说明

当前数据流是：

1. 用户在 `/words/new` 填写表单。
2. 前端通过 `apps/web/lib/api/client.ts` 和 `apps/web/lib/api/words.ts` 调用 `POST /words`。
3. `WordsService` 先确保固定 owner 用户存在。
4. `WordsService` 调用 `LexemesService.findOrCreate()`，按 `normalizedLemma + language` 查找或创建 `Lexeme`。
5. 若 owner 下该 lexeme 已存在 `UserWord`，则返回冲突错误；否则创建新的 `UserWord`。
6. 若 `requestEnrichment = true`，则调用 `QueueService.enqueueEnrichWord()` 返回一个占位 job 结果。
7. 前端跳转到 `/words/[wordId]`，通过 `GET /words/:wordId` 读取详情。
8. `/words` 页面通过 `GET /words` 获取 owner 下的词条列表。
9. `/words/[wordId]` 页面通过 `PATCH /words/:wordId/profile` 更新熟悉度和状态备注。
10. `/words/[wordId]` 页面通过 `DELETE /words/:wordId` 删除 `UserWord` 记录并返回列表。

## 8. 当前是 mock 还是真实 API，对应原因

本轮采用的是 **真实 API**，不是 mock。

原因：

- Phase 1B 的目标本身就是“基础数据流打通”。
- words 垂直切片的接口数量有限，适合在本阶段就直接接通。
- 用真实 API 可以更早校准 Prisma 字段、前后端命名和最小边界。
- 这样 Phase 1C 就能在同一条链路上继续扩展，而不是先写一遍 mock 再重写。

同时，为了不越界到完整认证与 AI 基础设施，本轮保留了两处明确占位：

- current user 使用固定 mock owner
- enrich-word 任务只排占位 job，不接真实模型与真实队列消费

## 9. 启动命令

根目录执行：

```bash
npm install
```

```bash
npm run prisma:generate
```

启动 API：

```bash
npm run dev:api
```

启动 Web：

```bash
npm run dev:web
```

默认地址：

- Web: `http://localhost:3000`
- API: `http://localhost:3001/api`

## 10. 测试步骤

建议按以下顺序验证：

1. 准备本地 PostgreSQL，并把 `.env` 中 `DATABASE_URL` 指向本地库。
2. 执行 `npm install`。
3. 执行 `npm run prisma:generate`。
4. 启动 API：`npm run dev:api`。
5. 启动 Web：`npm run dev:web`。
6. 打开 `/words`，应能看到空列表或已有数据。
7. 打开 `/words/new`，创建一个新单词：
   - lemma 填如 `abandon`
   - familiarity 选任一等级
   - 勾选 enrich placeholder
8. 创建成功后会跳转到 `/words/[wordId]`。
9. 在详情页修改 `familiarity` 和 `statusNote`，点击保存，验证接口返回更新结果。
10. 在详情页点击删除，验证回到 `/words` 列表。
11. 可直接访问以下接口做 API 验证：

```bash
curl http://localhost:3001/api/words
```

```bash
curl http://localhost:3001/api/words/<wordId>
```

```bash
curl -X POST http://localhost:3001/api/words ^
  -H "Content-Type: application/json" ^
  -d "{\"lemma\":\"abandon\",\"familiarity\":2,\"requestEnrichment\":true}"
```

## 11. 已知限制 / 暂未完成

- 本轮没有实现完整 auth，仍使用固定 mock owner 用户。
- 本轮没有执行真实 migration，仅把 schema 提升到可生成 client、可继续开发的状态。
- `relations` 目前只有读取骨架，没有独立 controller 和编辑流程。
- `queue` 没有接真实 Redis / BullMQ。
- `ai` 没有接真实外部模型。
- enrich 返回的 JSON schema 目前只在 prompt / draft 层预留，没有进入真实 runtime 校验执行。
- 页面当前没有做更完整的表单校验、toast、分页或复杂筛选。
- `/` 与 `/login` 仍保持轻量占位，没有越界扩展。
- 本轮未实现 readings / writings / speakings / review。

## 12. 下一步最合理建议（Phase 1C）

最合理的 Phase 1C 建议是继续围绕 `words` 做“可持续扩展而不过界”的增强：

- 给 Prisma 增加正式 migration，并补最小 seed / local bootstrap 说明。
- 为 words API 增加更稳妥的输入校验与错误结构。
- 将共享类型更系统地用于 API response contract。
- 为 `/words` 增加分页、排序和更清晰的过滤参数。
- 为 `/words/[wordId]` 增加最小 relation 录入能力，但仍不进入完整图谱功能。
- 将 enrich-word placeholder 从内存返回结果推进到真实 BullMQ job 结构，但仍不接外部 AI。
