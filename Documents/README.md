# 家庭记账本项目

一个前后端分离的记账应用，用于家庭日常收支管理。

## 项目结构

```
FamilyAccounting/
├── Android_Client/          # Android 原生客户端（Java）
├── Nodejs_Server/           # Node.js + Express 后端服务器
└── Documents/
    └── 项目需求文档.md     # 完整的需求分析、技术选型和接口设计文档
```

## 核心功能

1. **用户认证** - 登录/注册功能
2. **记账管理** - 添加、查看、删除收支记录
3. **统计分析** - 月度收支统计和分类占比

## 技术栈

### 后端
- Node.js + Express
- JSON 文件存储（data.json）

### Android 客户端
- Java 原生开发
- OkHttp（网络请求）
- Gson（JSON 解析）
- Material Design 3（UI 组件）

## 快速开始

### 启动后端服务器
```bash
cd Nodejs_Server
npm install
node server.js
```
服务器运行在 `http://localhost:3000`

### 运行 Android 客户端
1. 用 Android Studio 打开 `Android_Client` 目录
2. 修改 `ApiClient.java` 中的 `BASE_URL`
   - 模拟器：`http://10.0.2.2:3000`
   - 真机：`http://[服务器IP]:3000`
3. 构建并运行应用

## 文档

详细的需求分析、技术选型和接口设计说明请查看：
**[Documents/项目需求文档.md](Documents/项目需求文档.md)**

## 注意事项

- 密码明文存储，仅用于演示
- 使用 JSON 文件存储数据，不支持高并发
- 未实现 Token 认证机制
