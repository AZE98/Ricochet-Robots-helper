/**
 * Board 大棋盘类
 * 组合4个8×8小棋盘成16×16大棋盘
 */

import { Cell } from './Cell.js';
import { SmallBoard } from './SmallBoard.js';
import { Encoder } from '../utils/Encoder.js';
import CONSTANTS from '../utils/Constants.js';

export class Board {
  /**
   * @param {string|Object} config - 棋盘配置（编码字符串或配置对象）
   * @param {Array<SmallBoard>} smallBoards - 已加载的小棋盘数组
   */
  constructor(config, smallBoards) {
    this.size = CONSTANTS.LARGE_BOARD_SIZE;
    this.cells = [];
    this.smallBoards = smallBoards;
    
    // 解析配置
    if (typeof config === 'string') {
      this.config = Encoder.decodeBoardConfig(config);
      this.code = config;
    } else if (Array.isArray(config)) {
      this.config = config;
      this.code = this.generateCode(config);
    } else {
      throw new Error('Invalid config format');
    }
    
    // 初始化棋盘
    this.init();
  }
  
  /**
   * 从配置生成编码
   * @param {Array} config
   * @returns {string}
   */
  generateCode(config) {
    const boards = config.map(c => ({
      boardId: c.boardId,
      faceId: c.faceId
    }));
    return Encoder.encodeBoardConfig(boards);
  }
  
  /**
   * 初始化大棋盘
   */
  init() {
    console.log('[Board] 开始初始化16×16大棋盘');
    console.log('[Board] 配置:', this.config);
    console.log('[Board] 可用小棋盘数量:', this.smallBoards.length);
    
    // 1. 创建16×16空棋盘
    this.createEmptyCells();
    console.log('[Board] 空格子创建完成');
    
    // 2. 验证配置（4种不同颜色）
    this.validateConfig();
    console.log('[Board] 配置验证通过');
    
    // 3. 加载并放置4个小棋盘
    this.placeSmallBoards();
    console.log('[Board] 小棋盘放置完成');
    
    // 3.5 设置小地图拼接处的墙壁
    this.setInternalBoundaryWalls();
    console.log('[Board] 内部边界墙壁设置完成');
    
    // 4. 设置中央2×2不可达区域
    this.setCentralBlockedArea();
    console.log('[Board] 中央区域设置完成');
    
    // 5. 收集所有终点
    this.collectTargets();
    console.log('[Board] 终点收集完成，共', this.targets?.length || 0, '个终点');
  }
  
  /**
   * 创建空格子
   */
  createEmptyCells() {
    for (let y = 0; y < this.size; y++) {
      this.cells[y] = [];
      for (let x = 0; x < this.size; x++) {
        this.cells[y][x] = new Cell(x, y);
      }
    }
    
    // 设置外边界墙壁
    for (let i = 0; i < this.size; i++) {
      this.cells[0][i].setWall('top', true);
      this.cells[this.size - 1][i].setWall('bottom', true);
      this.cells[i][0].setWall('left', true);
      this.cells[i][this.size - 1].setWall('right', true);
    }
  }
  
  /**
   * 验证配置（必须是4种不同颜色）
   */
  validateConfig() {
    const colors = new Set();
    
    this.config.forEach(boardConfig => {
      const smallBoard = this.smallBoards[boardConfig.boardId];
      if (!smallBoard) {
        throw new Error(`Small board ${boardConfig.boardId} not found`);
      }
      
      if (colors.has(smallBoard.color)) {
        throw new Error(`Duplicate color: ${smallBoard.color}`);
      }
      
      colors.add(smallBoard.color);
    });
    
    if (colors.size !== 4) {
      throw new Error('Board must have 4 different colors');
    }
  }
  
  /**
   * 放置小棋盘
   */
  placeSmallBoards() {
    const positions = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'];
    const offsets = {
      topLeft: { x: 0, y: 0 },
      topRight: { x: 8, y: 0 },
      bottomLeft: { x: 0, y: 8 },
      bottomRight: { x: 8, y: 8 }
    };
    
    console.log('[Board] 开始放置4个小棋盘');
    
    positions.forEach((position, index) => {
      const boardConfig = this.config[index];
      console.log(`[Board] 位置 ${index} (${position}):`, {
        boardId: boardConfig.boardId,
        faceId: boardConfig.faceId,
        rotation: boardConfig.rotation
      });
      
      const smallBoard = this.smallBoards[boardConfig.boardId];
      
      if (!smallBoard) {
        console.error(`[Board] 找不到小棋盘 ID=${boardConfig.boardId}`);
        throw new Error(`Small board ${boardConfig.boardId} not found`);
      }
      
      console.log(`[Board] 找到小棋盘:`, {
        id: smallBoard.id,
        color: smallBoard.color,
        faces: smallBoard.faces.length
      });
      
      const offset = offsets[position];
      
      // 计算旋转角度
      const angle = smallBoard.calculateRotationForPosition(position);
      console.log(`[Board] 旋转角度: ${angle}°`);
      
      // 获取旋转后的小棋盘格子
      const rotatedCells = smallBoard.rotateCells(boardConfig.faceId, angle);
      console.log(`[Board] 旋转后的格子数组大小: ${rotatedCells.length}×${rotatedCells[0]?.length}`);
      
      // 复制到大棋盘
      let wallCount = 0;
      let prismCount = 0;
      let targetCount = 0;
      
      for (let y = 0; y < CONSTANTS.SMALL_BOARD_SIZE; y++) {
        for (let x = 0; x < CONSTANTS.SMALL_BOARD_SIZE; x++) {
          const sourceCell = rotatedCells[y][x];
          const targetCell = this.cells[offset.y + y][offset.x + x];
          
          // 复制墙壁（合并，不覆盖外边界墙）
          Object.keys(sourceCell.walls).forEach(side => {
            if (sourceCell.hasWall(side)) {
              // 只有在不是外边界的情况下才设置墙壁
              if (!this.isOuterBoundary(offset.x + x, offset.y + y, side)) {
                targetCell.setWall(side, true);
                wallCount++;
              }
            }
          });
          
          // 复制分光镜和终点
          if (sourceCell.prism) {
            const prism = sourceCell.prism.clone();
            prism.x = offset.x + x;
            prism.y = offset.y + y;
            targetCell.setPrism(prism);
            prismCount++;
          }
          
          if (sourceCell.target) {
            const target = sourceCell.target.clone();
            target.x = offset.x + x;
            target.y = offset.y + y;
            targetCell.setTarget(target);
            targetCount++;
          }
        }
      }
      
      console.log(`[Board] 位置 ${position} 完成:`, {
        walls: wallCount,
        prisms: prismCount,
        targets: targetCount
      });
    });
  }
  
  /**
   * 设置小地图拼接处的墙壁
   * 确保4个8×8小地图之间有墙壁分隔（除了中央缺口）
   */
  setInternalBoundaryWalls() {
    console.log('[Board] 设置内部边界墙壁...');
    
    // 垂直分界线：x=7和x=8之间（列7的右边 = 列8的左边）
    // 从 y=0 到 y=15，跳过中央区域 y=7,8
    for (let y = 0; y < this.size; y++) {
      // 跳过中央缺口区域
      if (y >= 7 && y <= 8) continue;
      
      // 左侧小地图的右边界（列7）
      this.cells[y][7].setWall('right', true);
      // 右侧小地图的左边界（列8）
      this.cells[y][8].setWall('left', true);
    }
    
    // 水平分界线：y=7和y=8之间（行7的下边 = 行8的上边）
    // 从 x=0 到 x=15，跳过中央区域 x=7,8
    for (let x = 0; x < this.size; x++) {
      // 跳过中央缺口区域
      if (x >= 7 && x <= 8) continue;
      
      // 上侧小地图的下边界（行7）
      this.cells[7][x].setWall('bottom', true);
      // 下侧小地图的上边界（行8）
      this.cells[8][x].setWall('top', true);
    }
    
    console.log('[Board] 内部边界墙壁设置：垂直12段 + 水平12段 = 24段');
    
    // 验证墙壁是否正确设置
    let verticalCount = 0;
    let horizontalCount = 0;
    
    for (let y = 0; y < this.size; y++) {
      if (y >= 7 && y <= 8) continue;
      if (this.cells[y][7].hasWall('right')) verticalCount++;
    }
    
    for (let x = 0; x < this.size; x++) {
      if (x >= 7 && x <= 8) continue;
      if (this.cells[7][x].hasWall('bottom')) horizontalCount++;
    }
    
    console.log(`[Board] 验证：垂直墙壁 ${verticalCount}/12, 水平墙壁 ${horizontalCount}/12`);
  }
  
  /**
   * 检查是否是外边界
   * @param {number} x
   * @param {number} y
   * @param {string} side
   * @returns {boolean}
   */
  isOuterBoundary(x, y, side) {
    if (side === 'top' && y === 0) return true;
    if (side === 'bottom' && y === this.size - 1) return true;
    if (side === 'left' && x === 0) return true;
    if (side === 'right' && x === this.size - 1) return true;
    return false;
  }
  
  /**
   * 设置中央2×2不可达区域
   */
  setCentralBlockedArea() {
    const blocked = CONSTANTS.CENTRAL_BLOCKED;
    
    // 在中央区域周围设置墙壁
    for (let y = blocked.y[0]; y <= blocked.y[1]; y++) {
      for (let x = blocked.x[0]; x <= blocked.x[1]; x++) {
        const cell = this.cells[y][x];
        
        // 设置所有四面墙壁
        cell.setWall('top', true);
        cell.setWall('right', true);
        cell.setWall('bottom', true);
        cell.setWall('left', true);
        
        // 清空内容
        cell.clear();
      }
    }
    
    // 同步相邻格子的墙壁
    // 左边
    for (let y = blocked.y[0]; y <= blocked.y[1]; y++) {
      if (blocked.x[0] > 0) {
        this.cells[y][blocked.x[0] - 1].setWall('right', true);
      }
    }
    
    // 右边
    for (let y = blocked.y[0]; y <= blocked.y[1]; y++) {
      if (blocked.x[1] < this.size - 1) {
        this.cells[y][blocked.x[1] + 1].setWall('left', true);
      }
    }
    
    // 上边
    for (let x = blocked.x[0]; x <= blocked.x[1]; x++) {
      if (blocked.y[0] > 0) {
        this.cells[blocked.y[0] - 1][x].setWall('bottom', true);
      }
    }
    
    // 下边
    for (let x = blocked.x[0]; x <= blocked.x[1]; x++) {
      if (blocked.y[1] < this.size - 1) {
        this.cells[blocked.y[1] + 1][x].setWall('top', true);
      }
    }
  }
  
  /**
   * 收集所有终点
   */
  collectTargets() {
    this.targets = [];
    
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const cell = this.cells[y][x];
        if (cell.hasTarget()) {
          this.targets.push(cell.target);
        }
      }
    }
  }
  
  /**
   * 获取格子
   * @param {number} x
   * @param {number} y
   * @returns {Cell|null}
   */
  getCell(x, y) {
    if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
      return null;
    }
    return this.cells[y][x];
  }
  
  /**
   * 检查位置是否有效（不在中央区域，不越界）
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  isValidPosition(x, y) {
    if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
      return false;
    }
    
    return !this.isInCentralArea(x, y);
  }
  
  /**
   * 检查是否在中央不可达区域
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  isInCentralArea(x, y) {
    const blocked = CONSTANTS.CENTRAL_BLOCKED;
    return blocked.x.includes(x) && blocked.y.includes(y);
  }
  
  /**
   * 获取所有终点
   * @returns {Array<Target>}
   */
  getAllTargets() {
    return [...this.targets];
  }
  
  /**
   * 根据ID获取终点
   * @param {string} targetId
   * @returns {Target|null}
   */
  getTargetById(targetId) {
    return this.targets.find(t => t.id === targetId) || null;
  }
  
  /**
   * 获取指定颜色可以到达的终点
   * @param {string} color
   * @returns {Array<Target>}
   */
  getTargetsForColor(color) {
    return this.targets.filter(t => t.canAccept(color));
  }
  
  /**
   * 转换为JSON
   * @returns {Object}
   */
  toJSON() {
    return {
      code: this.code,
      config: this.config,
      targets: this.targets.map(t => t.toJSON())
    };
  }
  
  /**
   * 获取棋盘统计信息
   * @returns {Object}
   */
  getStats() {
    let wallCount = 0;
    let prismCount = 0;
    let targetCount = this.targets.length;
    
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const cell = this.cells[y][x];
        
        Object.values(cell.walls).forEach(hasWall => {
          if (hasWall) wallCount++;
        });
        
        if (cell.hasPrism()) prismCount++;
      }
    }
    
    return {
      size: this.size,
      wallCount: wallCount / 2, // 每堵墙计算了两次
      prismCount,
      targetCount,
      colors: this.config.map(c => this.smallBoards[c.boardId].color)
    };
  }
}

export default Board;

