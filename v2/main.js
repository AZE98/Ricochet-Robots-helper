/**
 * V2 主应用程序
 * 集成Game, PathFinder, BoardRenderer
 */

import { SmallBoard } from './src/core/SmallBoard.js';
import { Board } from './src/core/Board.js';
import { Robot } from './src/core/Robot.js';
import { Game } from './src/core/Game.js';
import { PathFinder } from './src/algorithm/PathFinder.js';
import { BoardRenderer } from './src/ui/BoardRenderer.js';
import { Encoder } from './src/utils/Encoder.js';

class RicochetRobotsApp {
  constructor() {
    this.game = null;
    this.boardRenderer = null;
    this.pathFinder = null;
    this.smallBoards = [];
    this.selectedTarget = null;
    this.currentSolution = null;
    
    this.init();
  }
  
  async init() {
    console.log('[App] 初始化应用...');
    
    // 加载内置小棋盘
    await this.loadSmallBoards();
    
    // 初始化UI元素
    this.initUI();
    
    // 绑定事件
    this.bindEvents();
    
    console.log('[App] 应用初始化完成');
  }
  
  async loadSmallBoards() {
    console.log('[App] 加载内置小棋盘...');
    
    try {
      // 加载所有4个棋盘数据文件
      const boardFiles = [
        './data/board-0.json',
        './data/board-1.json',
        './data/board-2.json',
        './data/board-3.json'
      ];
      
      console.log('[App] 准备加载', boardFiles.length, '个棋盘文件');
      
      for (let i = 0; i < boardFiles.length; i++) {
        try {
          console.log(`[App] 加载 ${boardFiles[i]}...`);
          const response = await fetch(boardFiles[i]);
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          const data = await response.json();
          console.log(`[App] 文件 ${i} 数据:`, {
            id: data.id,
            color: data.color,
            faces: data.faces?.length,
            faceAWalls: data.faces?.[0]?.walls?.length,
            faceAPrisms: data.faces?.[0]?.prisms?.length,
            faceATargets: data.faces?.[0]?.targets?.length
          });
          
          const smallBoard = new SmallBoard(data);
          this.smallBoards.push(smallBoard);
          console.log(`[App] 小棋盘 ${i} (ID=${data.id}, color=${data.color}) 创建成功`);
        } catch (error) {
          console.error(`[App] 加载 ${boardFiles[i]} 失败:`, error);
          throw error;
        }
      }
      
      console.log('[App] 成功加载', this.smallBoards.length, '个小棋盘');
      console.log('[App] 小棋盘列表:', this.smallBoards.map(sb => ({
        id: sb.id,
        color: sb.color,
        faces: sb.faces.length
      })));
      
    } catch (error) {
      console.error('[App] 加载小棋盘失败:', error);
      this.showMessage('加载棋盘数据失败: ' + error.message, 'error');
    }
  }
  
  initUI() {
    // 获取UI元素
    this.elements = {
      gameCode: document.getElementById('gameCode'),
      loadGameBtn: document.getElementById('loadGameBtn'),
      randomGameBtn: document.getElementById('randomGameBtn'),
      robotList: document.getElementById('robotList'),
      targetList: document.getElementById('targetList'),
      statsGrid: document.getElementById('statsGrid'),
      historyList: document.getElementById('historyList'),
      solveBtn: document.getElementById('solveBtn'),
      resetBtn: document.getElementById('resetBtn'),
      statusMessage: document.getElementById('statusMessage'),
      canvas: document.getElementById('gameBoard'),
      solutionPanel: document.getElementById('solutionPanel'),
      simpleSolution: document.getElementById('simpleSolution'),
      detailedSolution: document.getElementById('detailedSolution')
    };
    
    // 初始化canvas
    this.initCanvas();
    
    // 绑定标签页切换
    this.bindSolutionTabs();
  }
  
  initCanvas() {
    this.boardRenderer = new BoardRenderer(this.elements.canvas);
    // 初始化默认大小的canvas
    this.boardRenderer.initCanvas();
    console.log('[App] Canvas初始化完成');
  }
  
  bindEvents() {
    this.elements.loadGameBtn.addEventListener('click', () => this.loadGame());
    this.elements.randomGameBtn.addEventListener('click', () => this.loadRandomGame());
    this.elements.solveBtn.addEventListener('click', () => this.solveForTarget());
    this.elements.resetBtn.addEventListener('click', () => this.resetGame());
  }
  
  bindSolutionTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        // 更新按钮状态
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // 更新内容显示
        document.querySelectorAll('.solution-tab-content').forEach(content => {
          content.classList.remove('active');
        });
        document.getElementById(tab === 'simple' ? 'simpleSolution' : 'detailedSolution')
          .classList.add('active');
      });
    });
  }
  
  loadGame() {
    const code = this.elements.gameCode.value.trim();
    
    if (!code) {
      this.showMessage('请输入游戏编码', 'error');
      return;
    }
    
    if (code.length !== 12) {
      this.showMessage('游戏编码必须是12位十六进制数', 'error');
      return;
    }
    
    try {
      console.log('[App] 加载游戏:', code);
      
      // 解码游戏
      const decoded = Encoder.decodeGame(code);
      console.log('[App] 解码结果:', decoded);
      
      // 创建游戏
      this.game = new Game(code, this.smallBoards);
      this.game.start();
      
      // 创建PathFinder
      this.pathFinder = new PathFinder(this.game.board, this.game.robots);
      
      // 更新BoardRenderer
      this.boardRenderer.setBoard(this.game.board);
      
      // 渲染
      this.render();
      
      // 更新UI
      this.updateGameState();
      
      this.showMessage('游戏加载成功！', 'success');
      
      // 启用按钮
      this.elements.resetBtn.disabled = false;
      
    } catch (error) {
      console.error('[App] 加载游戏失败:', error);
      this.showMessage(`加载失败: ${error.message}`, 'error');
    }
  }
  
  loadRandomGame() {
    try {
      console.log('[App] 生成随机游戏...');
      
      // 生成随机游戏编码
      const randomCode = Encoder.generateRandomGame();
      console.log('[App] 随机编码:', randomCode);
      
      // 设置到输入框
      this.elements.gameCode.value = randomCode;
      
      // 加载游戏
      this.loadGame();
      
    } catch (error) {
      console.error('[App] 生成随机游戏失败:', error);
      this.showMessage(`生成失败: ${error.message}`, 'error');
    }
  }
  
  render() {
    if (!this.game) return;
    
    this.boardRenderer.render(this.game.robots, {
      showCoordinates: false
    });
  }
  
  updateGameState() {
    if (!this.game) return;
    
    const state = this.game.getState();
    
    // 更新机器人列表
    this.updateRobotList();
    
    // 更新终点列表
    this.updateTargetList();
    
    // 更新统计
    this.updateStats(state);
    
    // 更新历史
    this.updateHistory(state);
  }
  
  updateRobotList() {
    const html = this.game.robots.map(robot => `
      <div class="robot-item">
        <div class="robot-icon ${robot.color}">${robot.color[0].toUpperCase()}</div>
        <div>
          <div>${robot.color}</div>
          <div class="robot-pos">(${robot.x}, ${robot.y})</div>
        </div>
      </div>
    `).join('');
    
    this.elements.robotList.innerHTML = html;
  }
  
  updateTargetList() {
    const targets = this.game.getAvailableTargets();
    
    if (targets.length === 0) {
      this.elements.targetList.innerHTML = '<div class="loading">没有可用终点</div>';
      return;
    }
    
    const html = targets.map(({target, eligibleColors, displayName, position}) => `
      <div class="target-item" data-target-id="${target.id}">
        <div class="target-header">
          <span class="target-shape">${target.getEmoji()}</span>
          <strong>${displayName}</strong>
        </div>
        <div class="target-info">
          位置: (${position.x}, ${position.y})<br>
          可达: ${eligibleColors.join(', ')}
        </div>
      </div>
    `).join('');
    
    this.elements.targetList.innerHTML = html;
    
    // 绑定点击事件
    this.elements.targetList.querySelectorAll('.target-item').forEach(item => {
      item.addEventListener('click', () => this.selectTarget(item.dataset.targetId));
    });
  }
  
  selectTarget(targetId) {
    // 更新选中状态
    this.elements.targetList.querySelectorAll('.target-item').forEach(item => {
      item.classList.toggle('selected', item.dataset.targetId === targetId);
    });
    
    this.selectedTarget = this.game.board.getTargetById(targetId);
    console.log('[App] 选中终点:', this.selectedTarget);
    
    // 启用解题按钮
    this.elements.solveBtn.disabled = false;
    
    this.showMessage(`已选择终点: ${this.selectedTarget.getDisplayName()}`, 'info');
  }
  
  async solveForTarget() {
    if (!this.selectedTarget) {
      this.showMessage('请先选择一个终点', 'error');
      return;
    }
    
    this.showMessage('正在搜索路径...', 'info');
    this.elements.solveBtn.disabled = true;
    
    // 找到可以到达此终点的棋子
    const eligibleRobots = this.game.robots.filter(r => 
      this.selectedTarget.canAccept(r.color)
    );
    
    if (eligibleRobots.length === 0) {
      this.showMessage('没有棋子可以到达此终点', 'error');
      this.elements.solveBtn.disabled = false;
      return;
    }
    
    // 尝试为每个合格的棋子寻找路径
    let bestSolution = null;
    let bestSteps = Infinity;
    
    for (const robot of eligibleRobots) {
      console.log(`[App] 尝试 ${robot.color} 棋子...`);
      
      const result = this.pathFinder.findPath(
        robot.color,
        { x: this.selectedTarget.x, y: this.selectedTarget.y },
        true // 启用调试
      );
      
      if (result.success && result.steps < bestSteps) {
        bestSolution = {
          robot: robot,
          result: result
        };
        bestSteps = result.steps;
      }
    }
    
    if (bestSolution) {
      this.currentSolution = bestSolution;
      this.showMessage(
        `找到解决方案！${bestSolution.robot.color}棋子 ${bestSteps}步 (探索${bestSolution.result.statesExplored}个状态)`,
        'success'
      );
      
      // 显示解决方案
      this.displaySolution(bestSolution);
      
      // 执行轮次
      this.game.executeRound(
        this.selectedTarget.id,
        bestSolution.robot.color,
        bestSolution.result.path,
        bestSteps
      );
      
      // 重新渲染
      this.render();
      
      // 更新状态
      this.updateGameState();
      
      // 清除选择
      this.selectedTarget = null;
      this.elements.solveBtn.disabled = true;
      
    } else {
      this.showMessage('未找到路径，请尝试其他终点', 'error');
    }
    
    this.elements.solveBtn.disabled = false;
  }
  
  
  displaySolution(solution) {
    const { robot, result } = solution;
    const path = result.path;
    
    // 显示解决方案面板
    this.elements.solutionPanel.style.display = 'block';
    
    // 生成简洁版（箭头列表）
    this.displaySimpleSolution(robot, path);
    
    // 生成完整版（详细步骤）
    this.displayDetailedSolution(robot, path);
  }
  
  displaySimpleSolution(robot, path) {
    const directionArrows = {
      'up': '↑',
      'down': '↓',
      'left': '←',
      'right': '→'
    };
    
    const html = `
      <div class="solution-summary">
        <strong>${robot.color}棋子</strong> - 共 ${path.length} 步
      </div>
      <div class="solution-simple">
        ${path.map((move) => `
          <div class="arrow-step ${move.robotColor}">
            ${directionArrows[move.direction] || '?'}
          </div>
        `).join('')}
      </div>
    `;
    
    this.elements.simpleSolution.innerHTML = html;
  }
  
  displayDetailedSolution(robot, path) {
    const directionNames = {
      'up': '向上',
      'down': '向下',
      'left': '向左',
      'right': '向右'
    };
    
    const directionArrows = {
      'up': '↑',
      'down': '↓',
      'left': '←',
      'right': '→'
    };
    
    const colorNames = {
      'red': '红色',
      'yellow': '黄色',
      'blue': '蓝色',
      'green': '绿色'
    };
    
    const html = `
      <div class="solution-summary">
        完整移动路径
      </div>
      <div class="solution-detailed">
        ${path.map((move, index) => {
          const segments = move.segments || [];
          const segmentsInfo = segments.length > 0 
            ? segments.map(seg => 
                `(${seg.from.x},${seg.from.y}) → (${seg.to.x},${seg.to.y})`
              ).join(' → ')
            : `(${move.from.x},${move.from.y}) → (${move.to.x},${move.to.y})`;
          
          return `
            <div class="step-item">
              <div class="step-header">
                步骤 ${index + 1}: <strong>${colorNames[move.robotColor]}棋子</strong> ${directionNames[move.direction]} ${directionArrows[move.direction]}
              </div>
              <div class="step-info">
                起点: (${move.from.x}, ${move.from.y})<br>
                终点: (${move.to.x}, ${move.to.y})
                ${segments.length > 1 ? `<br>路径: ${segmentsInfo}` : ''}
                ${segments.length > 1 ? '<br><em>（遇到分光镜折射）</em>' : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    
    this.elements.detailedSolution.innerHTML = html;
  }
  
  updateStats(state) {
    document.getElementById('statRound').textContent = state.currentRound;
    document.getElementById('statSteps').textContent = state.totalSteps;
    document.getElementById('statTargets').textContent = state.availableTargets.length;
    
    if (this.currentSolution) {
      document.getElementById('statExplored').textContent = 
        this.currentSolution.result.statesExplored;
    }
  }
  
  updateHistory(state) {
    if (state.rounds.length === 0) {
      this.elements.historyList.innerHTML = '<div class="loading">暂无历史记录</div>';
      return;
    }
    
    const html = state.rounds.map(round => `
      <div class="history-item">
        <div class="history-round">
          第${round.roundNumber}轮 - ${round.steps}步
        </div>
        <div class="history-detail">
          ${round.robotColor}棋子: (${round.startPosition.x},${round.startPosition.y}) → (${round.endPosition.x},${round.endPosition.y})<br>
          终点: ${round.targetInfo.shape} ${round.targetInfo.color}
        </div>
      </div>
    `).join('');
    
    this.elements.historyList.innerHTML = html;
  }
  
  resetGame() {
    if (!this.game) return;
    
    this.game.reset();
    this.selectedTarget = null;
    this.currentSolution = null;
    
    this.render();
    this.updateGameState();
    
    this.elements.solveBtn.disabled = true;
    
    this.showMessage('游戏已重置', 'info');
  }
  
  showMessage(message, type = 'info') {
    const html = `<div class="status-message ${type}">${message}</div>`;
    this.elements.statusMessage.innerHTML = html;
    
    // 3秒后自动清除（success和info消息）
    if (type !== 'error') {
      setTimeout(() => {
        this.elements.statusMessage.innerHTML = '';
      }, 3000);
    }
  }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
  new RicochetRobotsApp();
});

