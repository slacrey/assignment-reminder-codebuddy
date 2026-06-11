# 📚 作业提醒小助手

帮孩子养成按时写作业的好习惯！家长通过浏览器管理孩子和作业，系统在设定时间段内按间隔自动发送邮件提醒。

## 功能

- 👶 添加/编辑/删除孩子（绑定姓名、QQ号、邮箱）
- 📝 创建/完成/重开/删除作业
- ⏰ 设置提醒时间段和间隔（如 19:00-21:00 每30分钟提醒）
- 📧 自动发送邮件提醒（后续可扩展 QQ 推送）
- 📋 查看提醒发送历史记录

## 技术栈

- **前端**：React 18 + TypeScript + Vite
- **后端**：Node.js + Express + TypeScript
- **数据库**：SQLite (better-sqlite3)
- **定时任务**：node-cron
- **邮件发送**：nodemailer

## 快速开始

### 1. 安装依赖

```bash
# 后端
cd server
npm install

# 前端
cd ../client
npm install
```

### 2. 配置邮件发送（可选，不配则提醒不会实际发送）

```bash
cd server
cp .env.example .env
# 编辑 .env 文件，填入你的 SMTP 信息
```

QQ邮箱 SMTP 获取方式：QQ邮箱 → 设置 → 账户 → POP3/SMTP服务 → 开启并获取授权码。

### 3. 启动

```bash
# 终端1 - 启动后端 (端口 3001)
cd server
npm run dev

# 终端2 - 启动前端 (端口 5173)
cd client
npm run dev
```

### 4. 使用

1. 打开 http://localhost:5173
2. 添加孩子（填写姓名和邮箱）
3. 为孩子添加作业
4. 设置提醒规则（时间段 + 间隔）
5. 系统会在设定时间段内自动发送提醒邮件

## 项目结构

```
assignment-reminder-codebuddy/
├── client/                 # React 前端
│   └── src/
│       ├── api/            # API 调用封装
│       ├── components/     # UI 组件
│       ├── types/          # TypeScript 类型定义
│       └── App.tsx         # 主页面
├── server/                 # Express 后端
│   └── src/
│       ├── models/         # 数据库模型
│       ├── routes/         # API 路由
│       ├── services/       # 定时调度服务
│       ├── notifiers/      # 通知渠道（邮件/预留QQ）
│       └── index.ts        # 入口文件
└── README.md
```

## 后续扩展方向

- QQ Bot 推送渠道接入
- 多家长账号系统
- 孩子端确认回复
- 数据统计看板
- Docker 部署方案
