// 游戏状态
const BOARD_SIZE = 16;
let board = [];
let robots = [
    { x: 0, y: 0 },
    { x: 15, y: 0 },
    { x: 0, y: 15 },
    { x: 15, y: 15 }
];
let target = { x: 7, y: 7 };
let editMode = 'wall';
let solution = null;
let animationState = {
    isPlaying: false,
    currentStep: 0,
    timer: null,
    speed: 1000
};

// 初始化棋盘
function initBoard() {
    board = [];
    for (let y = 0; y < BOARD_SIZE; y++) {
        board[y] = [];
        for (let x = 0; x < BOARD_SIZE; x++) {
            board[y][x] = {
                walls: {
                    top: y === 0,
                    right: x === BOARD_SIZE - 1,
                    bottom: y === BOARD_SIZE - 1,
                    left: x === 0
                }
            };
        }
    }
}

// 渲染棋盘
function renderBoard() {
    clearPathVisualization(); // 在清空之前先清除路径
    const boardElement = document.getElementById('board');
    boardElement.innerHTML = '';
    
    for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.x = x;
            cell.dataset.y = y;
            
            // 添加终点标记
            if (target.x === x && target.y === y) {
                cell.classList.add('target');
            }
            
            // 添加墙壁
            const walls = board[y][x].walls;
            if (walls.top) {
                const wall = document.createElement('div');
                wall.className = 'wall-top';
                cell.appendChild(wall);
            }
            if (walls.right) {
                const wall = document.createElement('div');
                wall.className = 'wall-right';
                cell.appendChild(wall);
            }
            if (walls.bottom) {
                const wall = document.createElement('div');
                wall.className = 'wall-bottom';
                cell.appendChild(wall);
            }
            if (walls.left) {
                const wall = document.createElement('div');
                wall.className = 'wall-left';
                cell.appendChild(wall);
            }
            
            cell.addEventListener('click', handleCellClick);
            boardElement.appendChild(cell);
        }
    }
    
    renderRobots();
}

// 渲染棋子
function renderRobots() {
    // 移除所有现有的棋子
    document.querySelectorAll('.robot').forEach(r => r.remove());
    
    robots.forEach((robot, index) => {
        const cell = document.querySelector(`.cell[data-x="${robot.x}"][data-y="${robot.y}"]`);
        if (cell) {
            const robotElement = document.createElement('div');
            robotElement.className = `robot robot-${index}`;
            robotElement.textContent = index + 1;
            cell.appendChild(robotElement);
        }
        
        // 更新位置显示
        const posElement = document.getElementById(`robot${index}-pos`);
        if (posElement) {
            posElement.textContent = `(${robot.x}, ${robot.y})`;
        }
    });
}

// 处理格子点击
function handleCellClick(e) {
    const cell = e.currentTarget;
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);
    
    // 计算点击位置相对于格子的位置
    const rect = cell.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // 判断点击的是墙壁还是格子中心
    const threshold = 8; // 边缘阈值
    
    if (editMode === 'wall') {
        if (clickY < threshold && y > 0) {
            // 点击顶部 - 切换上墙
            toggleWall(x, y, 'top');
        } else if (clickX > rect.width - threshold && x < BOARD_SIZE - 1) {
            // 点击右侧 - 切换右墙
            toggleWall(x, y, 'right');
        } else if (clickY > rect.height - threshold && y < BOARD_SIZE - 1) {
            // 点击底部 - 切换下墙
            toggleWall(x, y, 'bottom');
        } else if (clickX < threshold && x > 0) {
            // 点击左侧 - 切换左墙
            toggleWall(x, y, 'left');
        }
    } else if (editMode === 'target') {
        target.x = x;
        target.y = y;
        renderBoard();
    } else if (editMode.startsWith('robot')) {
        const robotIndex = parseInt(editMode.replace('robot', ''));
        robots[robotIndex].x = x;
        robots[robotIndex].y = y;
        renderRobots();
    }
}

// 切换墙壁
function toggleWall(x, y, direction) {
    const cell = board[y][x];
    
    // 边界墙不能删除
    if (direction === 'top' && y === 0) return;
    if (direction === 'right' && x === BOARD_SIZE - 1) return;
    if (direction === 'bottom' && y === BOARD_SIZE - 1) return;
    if (direction === 'left' && x === 0) return;
    
    cell.walls[direction] = !cell.walls[direction];
    
    // 同步相邻格子的墙壁
    if (direction === 'top' && y > 0) {
        board[y - 1][x].walls.bottom = cell.walls.top;
    } else if (direction === 'right' && x < BOARD_SIZE - 1) {
        board[y][x + 1].walls.left = cell.walls.right;
    } else if (direction === 'bottom' && y < BOARD_SIZE - 1) {
        board[y + 1][x].walls.top = cell.walls.bottom;
    } else if (direction === 'left' && x > 0) {
        board[y][x - 1].walls.right = cell.walls.left;
    }
    
    renderBoard();
}

// BFS 求解算法
function solveBFS() {
    const startTime = performance.now();
    
    // 初始状态
    const initialState = {
        robots: robots.map(r => ({ ...r })),
        path: [],
        steps: 0
    };
    
    // 检查初始状态是否已经有棋子在终点
    if (robots.some(r => r.x === target.x && r.y === target.y)) {
        return {
            success: true,
            steps: 0,
            path: [],
            time: performance.now() - startTime,
            statesExplored: 0
        };
    }
    
    const queue = [initialState];
    const visited = new Set();
    visited.add(stateToString(initialState.robots));
    
    let statesExplored = 0;
    const directions = [
        { name: '上', dx: 0, dy: -1 },
        { name: '下', dx: 0, dy: 1 },
        { name: '左', dx: -1, dy: 0 },
        { name: '右', dx: 1, dy: 0 }
    ];
    
    while (queue.length > 0) {
        const current = queue.shift();
        statesExplored++;
        
        // 尝试移动每个棋子
        for (let robotIndex = 0; robotIndex < 4; robotIndex++) {
            for (const dir of directions) {
                const newRobots = current.robots.map(r => ({ ...r }));
                const robot = newRobots[robotIndex];
                
                // 模拟滑动
                const { newX, newY, moved } = slideRobot(robot.x, robot.y, dir.dx, dir.dy, newRobots);
                
                // 如果位置没有变化，跳过
                if (!moved) continue;
                
                robot.x = newX;
                robot.y = newY;
                
                // 检查是否到达终点
                if (newX === target.x && newY === target.y) {
                    const endTime = performance.now();
                    return {
                        success: true,
                        steps: current.steps + 1,
                        path: [...current.path, {
                            robotIndex,
                            direction: dir.name,
                            from: { x: current.robots[robotIndex].x, y: current.robots[robotIndex].y },
                            to: { x: newX, y: newY }
                        }],
                        time: endTime - startTime,
                        statesExplored
                    };
                }
                
                // 检查是否访问过
                const stateStr = stateToString(newRobots);
                if (!visited.has(stateStr)) {
                    visited.add(stateStr);
                    queue.push({
                        robots: newRobots,
                        path: [...current.path, {
                            robotIndex,
                            direction: dir.name,
                            from: { x: current.robots[robotIndex].x, y: current.robots[robotIndex].y },
                            to: { x: newX, y: newY }
                        }],
                        steps: current.steps + 1
                    });
                }
            }
        }
        
        // 防止搜索时间过长
        if (statesExplored > 1000000) {
            return {
                success: false,
                message: '搜索空间过大，超过100万个状态',
                statesExplored,
                time: performance.now() - startTime
            };
        }
    }
    
    return {
        success: false,
        message: '未找到解决方案',
        statesExplored,
        time: performance.now() - startTime
    };
}

// 模拟棋子滑动
function slideRobot(startX, startY, dx, dy, allRobots) {
    let x = startX;
    let y = startY;
    
    while (true) {
        const nextX = x + dx;
        const nextY = y + dy;
        
        // 检查边界
        if (nextX < 0 || nextX >= BOARD_SIZE || nextY < 0 || nextY >= BOARD_SIZE) {
            break;
        }
        
        // 检查墙壁
        if (dx === 1 && board[y][x].walls.right) break; // 向右
        if (dx === -1 && board[y][x].walls.left) break; // 向左
        if (dy === 1 && board[y][x].walls.bottom) break; // 向下
        if (dy === -1 && board[y][x].walls.top) break; // 向上
        
        // 检查是否有其他棋子
        const hasRobot = allRobots.some(r => r.x === nextX && r.y === nextY);
        if (hasRobot) {
            break;
        }
        
        x = nextX;
        y = nextY;
    }
    
    return {
        newX: x,
        newY: y,
        moved: x !== startX || y !== startY
    };
}

// 状态转字符串（用于去重）
function stateToString(robots) {
    return robots.map(r => `${r.x},${r.y}`).join('|');
}

// 显示结果
function displayResult(result) {
    const resultBox = document.getElementById('resultBox');
    resultBox.innerHTML = '';
    
    if (result.success) {
        const successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.innerHTML = `
            ✅ 找到最优解！<br>
            最少步数：${result.steps} 步<br>
            搜索状态数：${result.statesExplored.toLocaleString()}<br>
            计算时间：${result.time.toFixed(2)} ms
        `;
        resultBox.appendChild(successMsg);
        
        if (result.steps > 0) {
            result.path.forEach((step, index) => {
                const stepItem = document.createElement('div');
                stepItem.className = 'step-item';
                stepItem.innerHTML = `
                    <span class="step-number">步骤 ${index + 1}:</span> 
                    <span class="step-robot-indicator step-robot-${step.robotIndex}">${step.robotIndex + 1}</span>
                    向${step.direction}移动 
                    (${step.from.x},${step.from.y}) → (${step.to.x},${step.to.y})
                `;
                resultBox.appendChild(stepItem);
            });
            
            // 显示动画控制面板
            document.getElementById('animationCard').style.display = 'block';
        }
    } else {
        const errorMsg = document.createElement('div');
        errorMsg.className = 'error-message';
        errorMsg.innerHTML = `
            ❌ ${result.message}<br>
            搜索状态数：${result.statesExplored.toLocaleString()}<br>
            计算时间：${result.time.toFixed(2)} ms
        `;
        resultBox.appendChild(errorMsg);
    }
}

// 清除路径线和步骤标记
function clearPathVisualization() {
    document.querySelectorAll('.path-line, .step-marker').forEach(el => el.remove());
}

// 绘制路径线
function drawPathLine(fromX, fromY, toX, toY, robotIndex) {
    const fromCell = document.querySelector(`.cell[data-x="${fromX}"][data-y="${fromY}"]`);
    const toCell = document.querySelector(`.cell[data-x="${toX}"][data-y="${toY}"]`);
    
    if (!fromCell || !toCell) return;
    
    const isHorizontal = fromY === toY;
    const isVertical = fromX === toX;
    
    if (isHorizontal) {
        // 水平线
        const minX = Math.min(fromX, toX);
        const maxX = Math.max(fromX, toX);
        
        for (let x = minX; x <= maxX; x++) {
            const cell = document.querySelector(`.cell[data-x="${x}"][data-y="${fromY}"]`);
            if (cell) {
                const line = document.createElement('div');
                line.className = `path-line horizontal path-line-${robotIndex}`;
                
                // 设置线的宽度
                if (x === minX && x === maxX) {
                    // 单个格子，不画线
                    continue;
                } else if (x === minX) {
                    // 起始格子
                    line.style.left = '50%';
                    line.style.right = '0';
                } else if (x === maxX) {
                    // 结束格子
                    line.style.left = '0';
                    line.style.right = '50%';
                } else {
                    // 中间格子
                    line.style.left = '0';
                    line.style.right = '0';
                }
                
                cell.appendChild(line);
            }
        }
    } else if (isVertical) {
        // 垂直线
        const minY = Math.min(fromY, toY);
        const maxY = Math.max(fromY, toY);
        
        for (let y = minY; y <= maxY; y++) {
            const cell = document.querySelector(`.cell[data-x="${fromX}"][data-y="${y}"]`);
            if (cell) {
                const line = document.createElement('div');
                line.className = `path-line vertical path-line-${robotIndex}`;
                
                // 设置线的高度
                if (y === minY && y === maxY) {
                    // 单个格子，不画线
                    continue;
                } else if (y === minY) {
                    // 起始格子
                    line.style.top = '50%';
                    line.style.bottom = '0';
                } else if (y === maxY) {
                    // 结束格子
                    line.style.top = '0';
                    line.style.bottom = '50%';
                } else {
                    // 中间格子
                    line.style.top = '0';
                    line.style.bottom = '0';
                }
                
                cell.appendChild(line);
            }
        }
    }
}

// 添加步骤标记
function addStepMarker(x, y, stepNumber, robotIndex) {
    const cell = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cell) {
        const marker = document.createElement('div');
        marker.className = `step-marker step-marker-${robotIndex}`;
        marker.textContent = stepNumber;
        cell.appendChild(marker);
    }
}

// 播放动画
function playAnimation() {
    if (!solution || !solution.success || solution.steps === 0) return;
    
    if (animationState.isPlaying) {
        pauseAnimation();
        return;
    }
    
    animationState.isPlaying = true;
    document.getElementById('playBtn').textContent = '⏸ 暂停';
    
    function nextStep() {
        if (!animationState.isPlaying || animationState.currentStep >= solution.path.length) {
            animationState.isPlaying = false;
            document.getElementById('playBtn').textContent = '▶ 播放';
            if (animationState.currentStep >= solution.path.length) {
                animationState.currentStep = 0;
            }
            return;
        }
        
        const step = solution.path[animationState.currentStep];
        
        // 绘制路径线
        drawPathLine(step.from.x, step.from.y, step.to.x, step.to.y, step.robotIndex);
        
        // 添加步骤标记到终点
        addStepMarker(step.to.x, step.to.y, animationState.currentStep + 1, step.robotIndex);
        
        // 更新棋子位置
        robots[step.robotIndex] = { ...step.to };
        
        // 高亮当前棋子
        document.querySelectorAll('.robot').forEach((r, i) => {
            r.classList.toggle('active', i === step.robotIndex);
        });
        
        // 高亮当前步骤
        document.querySelectorAll('.step-item').forEach((item, i) => {
            item.style.background = i === animationState.currentStep ? '#e3f2fd' : '#f8f9fa';
        });
        
        renderRobots();
        animationState.currentStep++;
        
        animationState.timer = setTimeout(nextStep, animationState.speed);
    }
    
    nextStep();
}

// 暂停动画
function pauseAnimation() {
    animationState.isPlaying = false;
    document.getElementById('playBtn').textContent = '▶ 播放';
    if (animationState.timer) {
        clearTimeout(animationState.timer);
        animationState.timer = null;
    }
}

// 重置动画
function resetAnimation() {
    pauseAnimation();
    animationState.currentStep = 0;
    
    // 清除路径线和步骤标记
    clearPathVisualization();
    
    // 重置棋子位置到初始状态
    if (solution && solution.success && solution.path.length > 0) {
        // 从路径的第一步推断初始位置
        robots = [
            { x: 0, y: 0 },
            { x: 15, y: 0 },
            { x: 0, y: 15 },
            { x: 15, y: 15 }
        ];
        
        // 实际上我们需要保存初始状态，这里简化处理
        solution.path.forEach((step, index) => {
            if (index === 0) {
                robots[step.robotIndex] = { ...step.from };
            }
        });
    }
    
    document.querySelectorAll('.robot').forEach(r => r.classList.remove('active'));
    document.querySelectorAll('.step-item').forEach(item => {
        item.style.background = '#f8f9fa';
    });
    
    renderRobots();
}

// 清空棋盘
function clearBoard() {
    initBoard();
    robots = [
        { x: 0, y: 0 },
        { x: 15, y: 0 },
        { x: 0, y: 15 },
        { x: 15, y: 15 }
    ];
    target = { x: 7, y: 7 };
    solution = null;
    animationState.currentStep = 0;
    clearPathVisualization();
    document.getElementById('resultBox').innerHTML = '';
    document.getElementById('animationCard').style.display = 'none';
    renderBoard();
}

// 加载示例
function loadExample() {
    clearBoard();
    
    // 创建一个有趣的迷宫布局
    // 添加一些墙壁形成障碍
    const walls = [
        // 中心区域的墙壁
        { x: 7, y: 3, dir: 'bottom' },
        { x: 8, y: 3, dir: 'bottom' },
        { x: 7, y: 12, dir: 'top' },
        { x: 8, y: 12, dir: 'top' },
        { x: 3, y: 7, dir: 'right' },
        { x: 3, y: 8, dir: 'right' },
        { x: 12, y: 7, dir: 'left' },
        { x: 12, y: 8, dir: 'left' },
        
        // 增加一些复杂度
        { x: 5, y: 5, dir: 'right' },
        { x: 5, y: 5, dir: 'bottom' },
        { x: 10, y: 10, dir: 'left' },
        { x: 10, y: 10, dir: 'top' },
        { x: 5, y: 10, dir: 'right' },
        { x: 10, y: 5, dir: 'bottom' }
    ];
    
    walls.forEach(({ x, y, dir }) => {
        if (board[y] && board[y][x]) {
            board[y][x].walls[dir] = true;
            
            // 同步相邻格子
            if (dir === 'top' && y > 0) {
                board[y - 1][x].walls.bottom = true;
            } else if (dir === 'right' && x < BOARD_SIZE - 1) {
                board[y][x + 1].walls.left = true;
            } else if (dir === 'bottom' && y < BOARD_SIZE - 1) {
                board[y + 1][x].walls.top = true;
            } else if (dir === 'left' && x > 0) {
                board[y][x - 1].walls.right = true;
            }
        }
    });
    
    // 设置棋子和终点
    robots = [
        { x: 2, y: 2 },
        { x: 13, y: 2 },
        { x: 2, y: 13 },
        { x: 13, y: 13 }
    ];
    target = { x: 7, y: 7 };
    
    renderBoard();
}

// 导出棋盘配置
function exportBoard() {
    const boardData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        board: board.map(row => row.map(cell => ({ ...cell }))),
        robots: robots.map(r => ({ ...r })),
        target: { ...target }
    };
    
    const dataStr = JSON.stringify(boardData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `robot-puzzle-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// 导入棋盘配置
function importBoard(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const boardData = JSON.parse(e.target.result);
            
            // 验证数据格式
            if (!boardData.board || !boardData.robots || !boardData.target) {
                throw new Error('无效的棋盘文件格式');
            }
            
            // 恢复棋盘数据
            board = boardData.board.map(row => row.map(cell => ({
                walls: { ...cell.walls }
            })));
            robots = boardData.robots.map(r => ({ ...r }));
            target = { ...boardData.target };
            
            // 清除当前解和动画
            solution = null;
            animationState.currentStep = 0;
            clearPathVisualization();
            document.getElementById('resultBox').innerHTML = '';
            document.getElementById('animationCard').style.display = 'none';
            document.getElementById('exportStepsBtn').disabled = true;
            
            // 重新渲染
            renderBoard();
            
            // 显示成功消息
            const resultBox = document.getElementById('resultBox');
            const msg = document.createElement('div');
            msg.className = 'success-message';
            msg.textContent = '✅ 棋盘导入成功！';
            resultBox.appendChild(msg);
            setTimeout(() => msg.remove(), 3000);
            
        } catch (error) {
            alert('导入失败: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// 导出步骤列表
function exportSteps() {
    if (!solution || !solution.success || solution.steps === 0) {
        alert('请先求解出最优路径！');
        return;
    }
    
    const robotNames = ['红色棋子', '蓝色棋子', '绿色棋子', '黄色棋子'];
    const robotColors = ['🔴', '🔵', '🟢', '🟡'];
    
    let content = '四棋子滑动游戏 - 最优解\n';
    content += '=' .repeat(50) + '\n\n';
    content += `最少步数: ${solution.steps} 步\n`;
    content += `搜索状态数: ${solution.statesExplored.toLocaleString()}\n`;
    content += `计算时间: ${solution.time.toFixed(2)} ms\n`;
    content += `导出时间: ${new Date().toLocaleString('zh-CN')}\n\n`;
    content += '=' .repeat(50) + '\n';
    content += '详细步骤:\n';
    content += '=' .repeat(50) + '\n\n';
    
    solution.path.forEach((step, index) => {
        content += `步骤 ${index + 1}:\n`;
        content += `  棋子: ${robotColors[step.robotIndex]} ${robotNames[step.robotIndex]} (棋子${step.robotIndex + 1})\n`;
        content += `  方向: ${step.direction}\n`;
        content += `  起点: (${step.from.x}, ${step.from.y})\n`;
        content += `  终点: (${step.to.x}, ${step.to.y})\n`;
        
        const distance = Math.abs(step.to.x - step.from.x) + Math.abs(step.to.y - step.from.y);
        content += `  距离: ${distance} 格\n`;
        content += '\n';
    });
    
    content += '=' .repeat(50) + '\n';
    content += '棋盘信息:\n';
    content += `  大小: ${BOARD_SIZE}×${BOARD_SIZE}\n`;
    content += `  终点: (${target.x}, ${target.y})\n`;
    content += `  初始位置:\n`;
    if (solution.initialRobots) {
        solution.initialRobots.forEach((robot, index) => {
            content += `    ${robotColors[index]} ${robotNames[index]}: (${robot.x}, ${robot.y})\n`;
        });
    }
    
    // 下载为文本文件
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `robot-solution-${solution.steps}steps-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // 同时导出JSON格式
    const jsonData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        solution: {
            steps: solution.steps,
            statesExplored: solution.statesExplored,
            time: solution.time,
            path: solution.path
        },
        board: {
            size: BOARD_SIZE,
            target: target,
            initialRobots: solution.initialRobots || robots
        }
    };
    
    const jsonBlob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = `robot-solution-${solution.steps}steps-${Date.now()}.json`;
    document.body.appendChild(jsonLink);
    jsonLink.click();
    document.body.removeChild(jsonLink);
    URL.revokeObjectURL(jsonUrl);
}

// 事件监听
document.addEventListener('DOMContentLoaded', () => {
    initBoard();
    renderBoard();
    
    // 模式切换
    document.querySelectorAll('.btn-mode').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-mode').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            editMode = btn.dataset.mode;
        });
    });
    
    // 求解按钮
    document.getElementById('solveBtn').addEventListener('click', () => {
        const btn = document.getElementById('solveBtn');
        btn.disabled = true;
        btn.innerHTML = '<div class="loading"></div> 求解中...';
        
        // 保存初始状态
        const initialRobots = robots.map(r => ({ ...r }));
        
        setTimeout(() => {
            solution = solveBFS();
            displayResult(solution);
            
            // 如果找到解，保存初始状态以便动画重置
            if (solution.success) {
                solution.initialRobots = initialRobots;
                // 启用导出步骤按钮
                document.getElementById('exportStepsBtn').disabled = false;
            } else {
                // 禁用导出步骤按钮
                document.getElementById('exportStepsBtn').disabled = true;
            }
            
            btn.disabled = false;
            btn.innerHTML = '🔍 求解最优路径';
        }, 100);
    });
    
    // 清空按钮
    document.getElementById('clearBtn').addEventListener('click', clearBoard);
    
    // 加载示例按钮
    document.getElementById('loadExampleBtn').addEventListener('click', loadExample);
    
    // 导出棋盘按钮
    document.getElementById('exportBoardBtn').addEventListener('click', exportBoard);
    
    // 导入棋盘按钮
    document.getElementById('importBoardBtn').addEventListener('click', () => {
        document.getElementById('importFileInput').click();
    });
    
    // 文件选择事件
    document.getElementById('importFileInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            importBoard(file);
        }
        // 清空input，允许重复选择同一文件
        e.target.value = '';
    });
    
    // 导出步骤按钮
    document.getElementById('exportStepsBtn').addEventListener('click', exportSteps);
    
    // 动画控制
    document.getElementById('playBtn').addEventListener('click', playAnimation);
    document.getElementById('pauseBtn').addEventListener('click', pauseAnimation);
    document.getElementById('resetBtn').addEventListener('click', () => {
        resetAnimation();
        if (solution && solution.initialRobots) {
            robots = solution.initialRobots.map(r => ({ ...r }));
            renderRobots();
        }
    });
    
    // 速度控制
    document.getElementById('speedSlider').addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        animationState.speed = 2100 - value; // 反转：滑块越大，速度越快
        const speedMultiplier = (1000 / animationState.speed).toFixed(1);
        document.getElementById('speedValue').textContent = speedMultiplier + 'x';
    });
});

