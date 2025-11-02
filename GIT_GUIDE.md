# Git 仓库管理指南

## 📦 仓库结构

### 分支说明

```
main (主分支)
  └── v1 (v1版本分支)
       └── v1.2.0 (标签)
```

- **main**: 主分支，保留主要发布版本
- **v1**: v1版本的开发分支，包含v1的所有功能
- **v1.2.0**: 版本标签，标记v1.2.0的完整功能

### 当前状态

```bash
当前分支: v1
最新提交: f0aa0be
提交信息: 🎉 Initial commit: 四棋子滑动游戏求解器 v1.2.0
版本标签: v1.2.0
```

## 📝 已提交的文件

### 代码文件 (3个)
- `index.html` - 主程序界面 (17KB)
- `game.js` - 核心算法实现 (28KB)
- `test.html` - 算法测试页面 (13KB)

### 文档文件 (8个)
- `README.md` - 项目说明
- `QUICKSTART.md` - 快速入门指南
- `ALGORITHM.md` - 算法详解
- `UPDATE_LOG.md` - 更新日志
- `PROJECT_SUMMARY.md` - 项目总结
- `IMPORT_EXPORT_GUIDE.md` - 导入导出指南
- `VERSION_1.2.0_NOTES.md` - v1.2.0版本说明
- `DEMO_GUIDE.md` - 演示指南

### 配置文件 (1个)
- `.gitignore` - Git忽略规则

**总计**: 12个文件，4194行代码

## 🎯 版本信息

### v1.2.0 功能清单

✅ **核心算法**
- BFS广度优先搜索
- 状态空间搜索
- 智能剪枝优化
- 毫秒级求解速度

✅ **交互功能**
- 16×16可编辑棋盘
- 6种编辑模式
- 墙壁/棋子/终点设置
- 实时位置显示

✅ **可视化**
- 彩色路径线
- 步骤序号标记
- 动画播放控制
- 速度调节

✅ **导入导出**
- 导出棋盘配置
- 导入棋盘配置
- 导出步骤列表（文本+JSON）
- 文件格式验证

✅ **文档体系**
- 完整的使用文档
- 算法详细说明
- 快速入门指南
- 演示指南

## 🔧 常用Git命令

### 查看状态
```bash
# 查看当前分支和状态
git status

# 查看所有分支
git branch -v

# 查看提交历史
git log --oneline --graph --all

# 查看标签
git tag -l -n3
```

### 分支操作
```bash
# 切换到main分支
git checkout main

# 切换到v1分支
git checkout v1

# 创建新分支（如v2）
git checkout -b v2

# 合并分支
git merge v1
```

### 查看差异
```bash
# 查看工作区修改
git diff

# 查看暂存区修改
git diff --staged

# 查看两个分支的差异
git diff main v1
```

### 标签操作
```bash
# 查看标签详情
git show v1.2.0

# 创建新标签
git tag -a v1.3.0 -m "版本说明"

# 删除标签
git tag -d v1.2.0
```

## 📊 提交规范

### 提交信息格式
```
<emoji> <type>: <subject>

[可选的详细描述]

[可选的功能列表]
```

### 常用Emoji
- 🎉 `:tada:` - 初始提交
- ✨ `:sparkles:` - 新功能
- 🐛 `:bug:` - Bug修复
- 📝 `:memo:` - 文档更新
- 🎨 `:art:` - 代码格式/结构改进
- ⚡️ `:zap:` - 性能优化
- 🔧 `:wrench:` - 配置修改
- ♻️ `:recycle:` - 代码重构
- 🚀 `:rocket:` - 部署/发布

### 提交类型
- **feat**: 新功能
- **fix**: Bug修复
- **docs**: 文档更新
- **style**: 代码格式调整
- **refactor**: 代码重构
- **perf**: 性能优化
- **test**: 测试相关
- **chore**: 构建/工具链相关

### 示例
```bash
# 功能提交
git commit -m "✨ feat: 添加A*算法支持"

# Bug修复
git commit -m "🐛 fix: 修复路径线重叠问题"

# 文档更新
git commit -m "📝 docs: 更新README和使用指南"

# 性能优化
git commit -m "⚡️ perf: 优化BFS搜索算法，减少30%内存占用"
```

## 🚀 开发工作流

### 新功能开发

```bash
# 1. 从v1创建功能分支
git checkout v1
git checkout -b feature/new-algorithm

# 2. 开发和提交
git add .
git commit -m "✨ feat: 实现A*算法"

# 3. 合并到v1
git checkout v1
git merge feature/new-algorithm

# 4. 删除功能分支
git branch -d feature/new-algorithm
```

### 版本发布

```bash
# 1. 确保在v1分支
git checkout v1

# 2. 更新版本号和文档
# 编辑文件...

# 3. 提交
git add .
git commit -m "🚀 release: v1.3.0"

# 4. 创建标签
git tag -a v1.3.0 -m "Version 1.3.0 - 功能说明"

# 5. 合并到main（如果需要）
git checkout main
git merge v1
```

### Bug修复

```bash
# 1. 创建修复分支
git checkout v1
git checkout -b hotfix/path-render

# 2. 修复和提交
git add .
git commit -m "🐛 fix: 修复路径渲染bug"

# 3. 合并回v1
git checkout v1
git merge hotfix/path-render

# 4. 删除修复分支
git branch -d hotfix/path-render
```

## 🔄 与远程仓库协作

### 首次推送

```bash
# 添加远程仓库
git remote add origin <repository-url>

# 推送main分支
git push -u origin main

# 推送v1分支
git push -u origin v1

# 推送标签
git push origin v1.2.0
# 或推送所有标签
git push origin --tags
```

### 日常同步

```bash
# 拉取更新
git pull origin v1

# 推送提交
git push origin v1

# 推送新标签
git push origin v1.3.0
```

## 📋 维护建议

### 定期清理

```bash
# 查看已合并的分支
git branch --merged

# 删除已合并的分支
git branch -d old-feature-branch

# 清理无用的标签（谨慎操作）
git tag -d old-tag
```

### 保持整洁

1. **及时提交**: 完成一个功能或修复后立即提交
2. **清晰信息**: 使用规范的提交信息
3. **分支管理**: 完成后及时删除临时分支
4. **标签规范**: 重要版本都打标签

### 备份策略

1. **推送到远程**: 定期推送到GitHub/GitLab等
2. **多地备份**: 考虑多个远程仓库
3. **导出归档**: 重要节点导出为压缩包

## 🎓 进阶技巧

### 查看文件历史

```bash
# 查看文件的提交历史
git log --follow game.js

# 查看文件的修改内容
git log -p game.js

# 查看特定提交的文件
git show f0aa0be:game.js
```

### 撤销操作

```bash
# 撤销工作区修改
git restore game.js

# 撤销暂存
git restore --staged game.js

# 修改最后一次提交
git commit --amend

# 回退到指定提交（保留修改）
git reset --soft f0aa0be

# 完全回退（丢弃修改，危险！）
git reset --hard f0aa0be
```

### 查找和调试

```bash
# 查找引入bug的提交
git bisect start
git bisect bad
git bisect good f0aa0be

# 查看某行代码的最后修改
git blame game.js

# 查找包含特定文本的提交
git log --all --grep="BFS算法"
```

## 📌 .gitignore 说明

当前忽略的文件类型：
```
# 导出的关卡文件
*.json (除了package*.json)

# 系统文件
.DS_Store, Thumbs.db

# 编辑器配置
.vscode/, .idea/, *.swp

# 临时文件
*.tmp, *.log

# 依赖包
node_modules/
```

## 🔮 未来计划

### v2 可能的功能
- [ ] 更多算法选项（A*、IDA*）
- [ ] 云端保存功能
- [ ] 社区关卡库
- [ ] 多语言支持
- [ ] 移动端适配

### 分支规划
```
main
  ├── v1 (当前版本)
  ├── v2 (计划中)
  └── experimental (实验性功能)
```

## 📞 帮助

### 常见问题

**Q: 如何恢复到初始版本？**
```bash
git checkout v1.2.0
```

**Q: 如何创建新的开发分支？**
```bash
git checkout v1
git checkout -b feature/my-feature
```

**Q: 如何查看所有版本？**
```bash
git tag -l
```

**Q: 如何对比两个版本？**
```bash
git diff v1.2.0 HEAD
```

---

**Git仓库配置**: ✅ 完成  
**当前版本**: v1.2.0  
**最后更新**: 2025-11-02

