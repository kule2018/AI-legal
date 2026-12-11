# 法律文书自助生成平台

> 基于大语言模型（LLM）的法律文书 AI 生成平台，提供「描述案情 → 确认信息 → 生成文书」三步流程，
> 并配套案例检索、法规查询、历史记录等能力。

## 功能特性

- **文书自助生成**：支持民事起诉状、民事答辩状、合同草稿、律师函、仲裁申请书等文书类型
- **三步生成流程**：事实描述 → 案情确认（AI 提取要素 + 推荐案例法条）→ 结果展示（Markdown 正文 + 风险分析）
- **案例检索**：按关键词、纠纷类型、审理法院检索公开裁判文书，并基于纠纷类型推荐相似案例
- **法规查询**：法律法规条文检索与按类别筛选
- **历史记录**：保存用户每次生成记录，支持查看、下载
- **用户与权限**：JWT 认证 + 角色权限（admin / user），软删除、数据隔离

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vue 3 + Vite + TypeScript + Vue Router + Pinia + Element Plus |
| 后端 | NestJS + TypeScript + TypeORM |
| 数据库 | MySQL + Redis（向量检索在应用层计算） |
| 缓存/队列 | Redis |
| 对象存储 | RustFS（S3 兼容） |
| AI | OpenAI 兼容接口（LLM + Embedding） |

## 目录结构

```
法律文书自助生成平台/
├── apps/
│   ├── api/                 # NestJS 后端服务
│   │   └── src/
│   │       ├── common/      # 公共模块：database（TypeORM）、守卫、拦截器、过滤器、装饰器
│   │       ├── config/      # 配置加载与校验
│   │       ├── modules/     # 业务模块：auth/users/documents/cases/laws/generations/ai/system
│   │       └── main.ts      # 应用入口
│   └── web/                 # Vue3 前端应用
│       └── src/
│           ├── api/         # 接口封装
│           ├── components/  # 公共组件（Header/Footer/Avatar）
│           ├── pages/       # 页面：首页/登录/生成/案例/法规/历史/详情
│           ├── router.ts    # 路由配置
│           └── stores/      # Pinia 状态管理
├── prisma/
│   └── seed.ts              # 种子数据脚本（TypeORM 版本）
├── docker-compose.yml       # 开发环境容器编排
└── package.json             # 工作区根配置

> 数据模型以 `apps/api/src/modules/**/*.entity.ts` 中的 TypeORM 实体为准（开发环境开启 `synchronize` 自动建表）。
```

## 快速开始

### 1. 启动基础设施（MySQL + Redis + RustFS）

```bash
docker-compose up -d
```

### 2. 配置环境变量

```bash
# 复制环境变量模板（开发环境）
cp .env.development.example .env
# 编辑 .env，填写数据库连接与 AI 接口密钥
```

### 3. 安装依赖并初始化数据库

```bash
# 安装所有 workspace 依赖
npm install

# 开发环境：TypeORM 自动根据实体同步表结构（synchronize: true）
# 如需使用迁移，可生成并执行迁移
npm run typeorm:migration:generate -- -n InitSchema
npm run typeorm:migration:run

# 写入种子数据（管理员 admin/admin123）
npm run typeorm:seed
```

### 4. 启动后端服务

```bash
npm run dev:api
# 接口地址：http://localhost:3001/api/v1
# Swagger 文档：http://localhost:3001/api/docs
```

### 5. 启动前端应用

```bash
npm run dev:web
# 访问：http://localhost:5173
```

## 默认账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |

> 由 `npm run typeorm:seed` 初始化。生产环境请务必修改默认密码与 JWT 密钥。

## API 概览

| 模块 | 路径前缀 | 说明 |
|------|----------|------|
| 认证 | `/api/v1/auth` | 注册、登录、获取当前用户 |
| 文书管理 | `/api/v1/documents` | 文书 CRUD |
| 案例检索 | `/api/v1/cases` | 案例搜索、详情、推荐 |
| 法规查询 | `/api/v1/laws` | 法规搜索、详情、推荐 |
| 文书生成 | `/api/v1/generations` | 提取案情、确认、生成、历史 |
| 系统配置 | `/api/v1/system` | 站点配置、功能开关 |

## 说明与免责声明

本平台生成的法律文书由 AI 自动生成，**仅供学习、参考与起草辅助之用，不构成正式法律意见**。
涉及重大权益的法律事务，请务必咨询执业律师。


# 1. 暴力删除 node_modules（Windows下有时需用管理员权限）
rm -rf node_modules

# 2. 清理 pnpm 缓存中损坏的残留
pnpm store prune

# 3. 重新安装（建议加上 --ignore-scripts 保证秒过）
pnpm install --ignore-scripts
