# 导入/导出功能使用指南

## 📦 功能概述

新增的导入/导出功能让您可以：
1. **保存自定义关卡** - 导出棋盘配置
2. **分享关卡** - 与朋友分享您设计的关卡
3. **备份进度** - 保存当前的棋盘状态
4. **记录解答** - 导出最优解的详细步骤

## 🎯 三大功能

### 1. 📤 导出棋盘

**功能说明**：
- 将当前棋盘配置保存为JSON文件
- 包含所有墙壁、棋子位置和终点信息
- 可以随时重新导入继续编辑

**使用方法**：
1. 设计好您的关卡（放置墙壁、棋子和终点）
2. 点击 **"📤 导出棋盘"** 按钮
3. 文件会自动下载，格式：`robot-puzzle-[时间戳].json`

**导出内容**：
```json
{
  "version": "1.0",
  "timestamp": "2025-11-01T16:00:00.000Z",
  "board": [[格子数据...]],
  "robots": [
    {"x": 0, "y": 0},
    {"x": 15, "y": 0},
    {"x": 0, "y": 15},
    {"x": 15, "y": 15}
  ],
  "target": {"x": 7, "y": 7}
}
```

**使用场景**：
- ✅ 保存精心设计的关卡
- ✅ 备份当前进度
- ✅ 分享给朋友挑战
- ✅ 建立关卡库

### 2. 📥 导入棋盘

**功能说明**：
- 从JSON文件加载棋盘配置
- 自动验证文件格式
- 恢复所有墙壁和位置信息

**使用方法**：
1. 点击 **"📥 导入棋盘"** 按钮
2. 选择之前导出的 `.json` 文件
3. 棋盘会立即恢复到保存时的状态

**注意事项**：
- ⚠️ 导入会覆盖当前棋盘
- ⚠️ 当前的解和动画会被清除
- ⚠️ 只能导入有效的棋盘JSON文件

**错误处理**：
- 文件格式错误会显示错误提示
- 数据不完整会提示无效格式
- 导入成功会显示成功消息

### 3. 📋 导出步骤列表

**功能说明**：
- 导出最优解的详细步骤
- 同时生成两个文件：文本文件 + JSON文件
- 包含完整的解题信息和统计数据

**使用方法**：
1. 先设计或导入一个关卡
2. 点击 **"🔍 求解最优路径"** 获得解答
3. 点击 **"📋 导出步骤列表"** 按钮
4. 两个文件会自动下载

**导出文件**：

#### 文本文件 (`.txt`)
```
四棋子滑动游戏 - 最优解
==================================================

最少步数: 5 步
搜索状态数: 1,234
计算时间: 12.34 ms
导出时间: 2025/11/1 16:00:00

==================================================
详细步骤:
==================================================

步骤 1:
  棋子: 🔴 红色棋子 (棋子1)
  方向: 右
  起点: (0, 0)
  终点: (7, 0)
  距离: 7 格

步骤 2:
  棋子: 🔵 蓝色棋子 (棋子2)
  方向: 下
  起点: (15, 0)
  终点: (15, 7)
  距离: 7 格

...

==================================================
棋盘信息:
  大小: 16×16
  终点: (7, 7)
  初始位置:
    🔴 红色棋子: (0, 0)
    🔵 蓝色棋子: (15, 0)
    🟢 绿色棋子: (0, 15)
    🟡 黄色棋子: (15, 15)
```

#### JSON文件 (`.json`)
```json
{
  "version": "1.0",
  "timestamp": "2025-11-01T16:00:00.000Z",
  "solution": {
    "steps": 5,
    "statesExplored": 1234,
    "time": 12.34,
    "path": [
      {
        "robotIndex": 0,
        "direction": "右",
        "from": {"x": 0, "y": 0},
        "to": {"x": 7, "y": 0}
      },
      ...
    ]
  },
  "board": {
    "size": 16,
    "target": {"x": 7, "y": 7},
    "initialRobots": [...]
  }
}
```

**按钮状态**：
- 🔒 未求解时：按钮禁用（灰色）
- 🔓 求解成功后：按钮启用（绿色）
- ⚠️ 求解失败时：按钮保持禁用

## 📚 使用场景

### 场景1：关卡设计师
```
1. 设计一个有趣的关卡
2. 导出棋盘 → 保存为 "my-puzzle-hard.json"
3. 分享给朋友
4. 朋友导入后挑战
5. 朋友求解后导出步骤，对比解法
```

### 场景2：学习研究
```
1. 加载示例关卡
2. 求解获得最优解
3. 导出步骤列表
4. 分析算法策略
5. 尝试修改关卡，观察步数变化
```

### 场景3：关卡库建设
```
创建文件夹结构：
puzzles/
  ├── easy/
  │   ├── puzzle-01.json
  │   ├── puzzle-02.json
  │   └── ...
  ├── medium/
  │   └── ...
  └── hard/
      └── ...

每个关卡附带解答：
solutions/
  ├── puzzle-01-solution.txt
  ├── puzzle-01-solution.json
  └── ...
```

### 场景4：挑战模式
```
1. 设计一个复杂关卡
2. 导出棋盘
3. 不要立即求解
4. 先手动尝试
5. 记录自己的步数
6. 最后用算法求解
7. 对比最优解
8. 导出步骤学习策略
```

## 💡 高级技巧

### 技巧1：批量处理
```javascript
// 可以编写脚本批量处理JSON文件
const puzzles = [
  require('./puzzle-01.json'),
  require('./puzzle-02.json'),
  // ...
];

puzzles.forEach(puzzle => {
  // 分析难度
  // 自动求解
  // 生成报告
});
```

### 技巧2：验证解答
```javascript
// 读取解答JSON，验证是否正确
function verifySolution(puzzleFile, solutionFile) {
  const puzzle = JSON.parse(puzzleFile);
  const solution = JSON.parse(solutionFile);
  
  // 模拟执行每一步
  // 验证是否到达终点
  // 检查步数是否匹配
}
```

### 技巧3：关卡分析
```python
import json

def analyze_puzzle(puzzle_file):
    with open(puzzle_file) as f:
        data = json.load(f)
    
    # 统计墙壁数量
    wall_count = count_walls(data['board'])
    
    # 计算开放度
    openness = calculate_openness(data['board'])
    
    # 估计难度
    difficulty = estimate_difficulty(data)
    
    return {
        'walls': wall_count,
        'openness': openness,
        'difficulty': difficulty
    }
```

## 🔄 文件格式规范

### 棋盘文件格式 (Board JSON)
```typescript
interface BoardData {
  version: string;           // 格式版本 "1.0"
  timestamp: string;         // ISO 8601时间戳
  board: Cell[][];          // 16x16格子数组
  robots: Position[];       // 4个棋子位置
  target: Position;         // 终点位置
}

interface Cell {
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
}

interface Position {
  x: number;  // 0-15
  y: number;  // 0-15
}
```

### 解答文件格式 (Solution JSON)
```typescript
interface SolutionData {
  version: string;
  timestamp: string;
  solution: {
    steps: number;
    statesExplored: number;
    time: number;
    path: Step[];
  };
  board: {
    size: number;
    target: Position;
    initialRobots: Position[];
  };
}

interface Step {
  robotIndex: number;      // 0-3
  direction: string;       // "上" | "下" | "左" | "右"
  from: Position;
  to: Position;
}
```

## ⚙️ 技术实现

### 导出实现
```javascript
// 使用Blob API创建文件
const blob = new Blob([data], { type: 'application/json' });
const url = URL.createObjectURL(blob);

// 创建下载链接
const link = document.createElement('a');
link.href = url;
link.download = filename;
link.click();

// 清理
URL.revokeObjectURL(url);
```

### 导入实现
```javascript
// 使用FileReader API读取文件
const reader = new FileReader();
reader.onload = (e) => {
  const data = JSON.parse(e.target.result);
  // 处理数据...
};
reader.readAsText(file);
```

## ❓ 常见问题

### Q1: 导出的文件在哪里？
**A**: 默认下载到浏览器的下载文件夹，可以在浏览器设置中更改。

### Q2: 可以导入其他格式的文件吗？
**A**: 目前只支持JSON格式。确保文件是通过"导出棋盘"功能生成的。

### Q3: 导入后之前的数据会丢失吗？
**A**: 是的，导入会覆盖当前棋盘。建议先导出备份。

### Q4: 导出的步骤列表可以重新导入吗？
**A**: 步骤列表仅用于查看和分析，不能导入。如需重现，请导入对应的棋盘JSON。

### Q5: JSON文件可以手动编辑吗？
**A**: 可以，但要确保格式正确，建议在程序中编辑后导出。

### Q6: 导出步骤按钮为什么是灰色的？
**A**: 需要先求解出最优路径，按钮才会启用。

### Q7: 可以分享给使用其他浏览器的人吗？
**A**: 可以，JSON文件是通用格式，在任何浏览器中都能导入。

### Q8: 文件大小有限制吗？
**A**: 默认的16×16棋盘JSON文件约5-10KB，非常小，没有限制。

## 🎓 最佳实践

### ✅ 推荐做法
1. **命名规范**: 使用有意义的文件名，如 `puzzle-maze-5steps.json`
2. **分类管理**: 按难度或主题建立文件夹
3. **版本控制**: 可以使用Git管理关卡库
4. **文档说明**: 为每个关卡添加README说明
5. **测试验证**: 导出后重新导入测试

### ❌ 避免事项
1. 不要手动编辑JSON时破坏格式
2. 不要导入来历不明的JSON文件
3. 不要依赖浏览器临时下载文件夹
4. 导入前不要忘记备份当前关卡

## 📊 数据统计

**文件大小参考**：
- 空白棋盘: ~3KB
- 简单关卡: ~5KB
- 复杂关卡: ~8KB
- 解答文本: ~2KB
- 解答JSON: ~3KB

**性能指标**：
- 导出时间: < 10ms
- 导入时间: < 50ms
- 解析速度: 即时

## 🔮 未来扩展

计划中的功能：
- [ ] 导出为图片格式
- [ ] 导出为分享链接
- [ ] 云端保存/加载
- [ ] 关卡评分系统
- [ ] 社区关卡库
- [ ] 批量导入/导出
- [ ] 导出为视频
- [ ] 二维码分享

---

**版本**: 1.2.0  
**更新日期**: 2025-11-01  
**作者**: AI Assistant

祝您使用愉快！🎮✨


