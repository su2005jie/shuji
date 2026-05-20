# 书寄 - 一封古风手书

一个浪漫的古风表白网页项目。

## 项目结构

```
.
├── index.html          # 主页面
├── css/
│   ├── base.css       # 基础样式
│   ├── gate.css       # 入口页样式
│   ├── bg-ink.css     # 背景样式
│   └── chapters.css   # 章节样式
├── js/
│   ├── config.js      # 配置文件
│   ├── effects.js     # 特效模块
│   ├── auth.js        # 鉴权模块
│   ├── gate.js        # 入口模块
│   └── chapters.js    # 章节模块
└── README.md
```

## 部署到 GitHub Pages

### 方法一：使用 Git 命令行（推荐）

1. 确保你已经有 GitHub 账号
2. 创建仓库（如果还没有）：https://github.com/new
3. 按照下面的步骤操作：

```bash
# 进入项目目录
cd c:\Users\34455\Desktop\word\mine

# 添加所有文件
git add .

# 提交
git commit -m "部署书寄网站"

# 推送到 GitHub
git push origin main
```

4. 启用 GitHub Pages：
   - 进入仓库的 `Settings`
   - 找到 `Pages` 部分
   - 在 `Branch` 下拉菜单中选择 `main`
   - 点击 `Save`
   - 等待几分钟，网站就会部署成功！

### 方法二：手动上传文件

1. 访问 https://github.com/su2005jie/shuji
2. 点击 `Add file` -> `Upload files`
3. 将所有文件拖拽上传
4. 提交更改
5. 按照方法一的步骤启用 GitHub Pages

## 访问地址

部署成功后，你的网站地址将是：
`https://su2005jie.github.io/shuji/`

## 自定义配置

在 [js/config.js](file:///c:/Users/34455/Desktop/word/mine/js/config.js) 中可以修改：
- 目标姓名和别名
- 背景音乐路径
- 背景图片
- 运势签文
- 书信内容
