import { GameState } from './game/GameState';
import { GearRenderer } from './renderer/GearRenderer';
import { getLevel, getLevels, validateLevel, getSaveData } from './api/gameApi';
import type { Gear, LevelValidationResult } from '@shared/types';

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const gameState = new GameState();
const renderer = new GearRenderer(ctx);

let currentLevelId = 1;
let completedLevels: number[] = [];
let draggedGear: Gear | null = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let mouseX = 0;
let mouseY = 0;
let isDraggingInventory = false;
let draggedHoleId: string | null = null;

let lastTime = performance.now();
let outputHandRotation = 0;

function init(): void {
  setupEventListeners();
  loadGameState();
  gameLoop();
}

async function loadGameState(): Promise<void> {
  try {
    const saveData = await getSaveData();
    completedLevels = saveData.completedLevels;
    currentLevelId = saveData.currentLevel || 1;
    await loadLevel(currentLevelId);
    await renderLevelSelect();
  } catch (error) {
    console.error('加载游戏状态失败:', error);
    showMessage('加载失败，请刷新页面重试', 'error');
  }
}

async function loadLevel(levelId: number): Promise<void> {
  try {
    const { level, placements } = await getLevel(levelId);
    currentLevelId = levelId;
    gameState.setLevel(level);
    gameState.loadPlacements(placements);

    document.getElementById('levelName')!.textContent = `第 ${level.id} 关：${level.name}`;
    document.getElementById('levelDescription')!.textContent = level.description;
    document.getElementById('inputSpeed')!.textContent = `${level.inputSpeed} RPM`;
    document.getElementById('targetSpeed')!.textContent = `${level.targetOutputSpeed} RPM`;
    document.getElementById('currentOutput')!.textContent = '-- RPM';

    renderGearInventory();
    renderLevelSelect();

    showMessage(`欢迎来到 ${level.name}`, 'info');
  } catch (error) {
    console.error('加载关卡失败:', error);
    showMessage('加载关卡失败', 'error');
  }
}

function renderGearInventory(): void {
  const container = document.getElementById('gearInventory')!;
  container.innerHTML = '';

  const gears = gameState.getAvailableGears();

  gears.forEach(gear => {
    const item = document.createElement('div');
    item.className = `gear-item${gear.isRusty ? ' rusty' : ''}`;
    item.dataset.gearId = gear.id;
    item.draggable = false;

    const previewCanvas = document.createElement('canvas');
    previewCanvas.width = 36;
    previewCanvas.height = 36;
    previewCanvas.className = 'gear-preview';
    const previewCtx = previewCanvas.getContext('2d')!;
    const previewRenderer = new GearRenderer(previewCtx);
    previewRenderer.drawGear(18, 18, Math.min(gear.radius * 0.3, 14), gear.teeth, 0, gear.color, gear.isRusty, gear.rustLevel);

    const teethLabel = document.createElement('span');
    teethLabel.className = 'gear-teeth-count';
    teethLabel.textContent = `${gear.teeth}齿`;

    item.appendChild(previewCanvas);
    item.appendChild(teethLabel);

    item.addEventListener('mousedown', (e) => {
      e.preventDefault();
      startInventoryDrag(gear, e);
    });

    container.appendChild(item);
  });
}

function startInventoryDrag(gear: Gear, e: MouseEvent): void {
  draggedGear = gear;
  isDraggingInventory = true;
  draggedHoleId = null;

  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
  dragOffsetX = 0;
  dragOffsetY = 0;
}

function startPlacedDrag(holeId: string, e: MouseEvent): void {
  const placedGear = gameState.getGearAt(holeId);
  if (!placedGear) return;

  draggedGear = placedGear.gear;
  isDraggingInventory = false;
  draggedHoleId = holeId;

  gameState.removeGear(holeId);

  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
}

function setupEventListeners(): void {
  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mousedown', handleMouseDown);
  canvas.addEventListener('mouseup', handleMouseUp);
  canvas.addEventListener('mouseleave', handleMouseUp);

  document.getElementById('validateBtn')!.addEventListener('click', handleValidate);
  document.getElementById('clearBtn')!.addEventListener('click', handleClear);
  document.getElementById('resetBtn')!.addEventListener('click', handleReset);

  gameState.onSpeedUpdate = (speed) => {
    const outputEl = document.getElementById('currentOutput')!;
    if (speed !== null) {
      outputEl.textContent = `${speed.toFixed(2)} RPM`;
    } else {
      outputEl.textContent = '-- RPM';
    }
  };

  gameState.onStateChange = () => {
    renderGearInventory();
  };
}

function handleMouseMove(e: MouseEvent): void {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
}

function handleMouseDown(e: MouseEvent): void {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const hole = gameState.findHoleAtPosition(x, y);
  if (hole && gameState.hasGearAt(hole.id)) {
    startPlacedDrag(hole.id, e);
    return;
  }
}

function handleMouseUp(): void {
  if (!draggedGear) return;

  const hole = gameState.findHoleAtPosition(mouseX, mouseY);

  if (hole && !gameState.hasGearAt(hole.id)) {
    const hasCollision = gameState.checkCollision(draggedGear, hole.id);
    
    if (hasCollision) {
      showMessage('齿轮会与其他齿轮碰撞！', 'error');
      if (draggedHoleId) {
        gameState.placeGear(draggedHoleId, draggedGear.id);
      }
    } else {
      gameState.placeGear(hole.id, draggedGear.id);
    }
  } else if (draggedHoleId) {
    if (isMouseOutsideCanvas()) {
      gameState.placeGear(draggedHoleId, draggedGear.id);
    }
  }

  draggedGear = null;
  isDraggingInventory = false;
  draggedHoleId = null;
}

function isMouseOutsideCanvas(): boolean {
  return mouseX < 0 || mouseX > canvas.width || mouseY < 0 || mouseY > canvas.height;
}

async function handleValidate(): Promise<void> {
  const placements = gameState.getPlacements();
  const result: LevelValidationResult = await validateLevel(currentLevelId, placements);

  if (result.valid) {
    showMessage(result.message, 'success');
    if (!completedLevels.includes(currentLevelId)) {
      completedLevels.push(currentLevelId);
      renderLevelSelect();
    }
  } else {
    showMessage(result.message, 'error');
  }
}

function handleClear(): void {
  gameState.clearAllGears();
  showMessage('已清空所有齿轮', 'info');
}

async function handleReset(): Promise<void> {
  if (confirm('确定要重置当前关卡吗？')) {
    await loadLevel(currentLevelId);
  }
}

async function renderLevelSelect(): Promise<void> {
  const container = document.getElementById('levelSelect')!;
  
  try {
    const levels = await getLevels();
    container.innerHTML = '';

    levels.forEach(level => {
      const btn = document.createElement('button');
      btn.className = `level-btn${level.id === currentLevelId ? ' current' : ''}${completedLevels.includes(level.id) ? ' completed' : ''}`;
      btn.textContent = `${level.id}. ${level.name}`;
      btn.addEventListener('click', () => loadLevel(level.id));
      container.appendChild(btn);
    });
  } catch (error) {
    console.error('加载关卡列表失败:', error);
  }
}

function showMessage(text: string, type: 'success' | 'error' | 'info'): void {
  const box = document.getElementById('messageBox')!;
  box.textContent = text;
  box.className = `message-box ${type}`;

  setTimeout(() => {
    if (box.textContent === text) {
      box.classList.add('hidden');
    }
  }, 3000);
}

function gameLoop(): void {
  const currentTime = performance.now();
  const deltaTime = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  gameState.update(deltaTime);
  render();

  requestAnimationFrame(gameLoop);
}

function render(): void {
  const level = gameState.getLevel();
  if (!level) return;

  renderer.drawBackground(canvas.width, canvas.height);

  level.holes.forEach(hole => {
    const isInput = hole.id === level.inputHoleId;
    const isOutput = hole.id === level.outputHoleId;
    const hasGear = gameState.hasGearAt(hole.id);

    if (!hasGear) {
      const canPlace = draggedGear !== null && !gameState.checkCollision(draggedGear!, hole.id);
      if (draggedGear) {
        ctx.save();
        ctx.globalAlpha = canPlace ? 0.5 : 0.2;
        renderer.drawGear(
          hole.x, hole.y,
          draggedGear.radius, draggedGear.teeth,
          0, draggedGear.color,
          draggedGear.isRusty, draggedGear.rustLevel
        );
        ctx.restore();
      }
    }
  });

  const placedGears = gameState.getPlacedGears();
  placedGears.forEach(pg => {
    renderer.drawGear(
      pg.hole.x, pg.hole.y,
      pg.gear.radius, pg.gear.teeth,
      pg.rotation, pg.gear.color,
      pg.gear.isRusty, pg.gear.rustLevel
    );
  });

  level.holes.forEach(hole => {
    const isInput = hole.id === level.inputHoleId;
    const isOutput = hole.id === level.outputHoleId;
    const hasGear = gameState.hasGearAt(hole.id);

    renderer.drawHole(hole.x, hole.y, isInput, isOutput, hasGear);
  });

  const outputHole = level.holes.find(h => h.id === level.outputHoleId);
  const outputGear = gameState.getGearAt(level.outputHoleId);
  if (outputHole && outputGear) {
    outputHandRotation = outputGear.rotation * outputGear.direction;
  }

  if (outputHole) {
    renderer.drawClockHand(outputHole.x, outputHole.y, 30, outputHandRotation - Math.PI / 2);
  }

  if (draggedGear) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    renderer.drawGear(
      mouseX, mouseY,
      draggedGear.radius, draggedGear.teeth,
      0, draggedGear.color,
      draggedGear.isRusty, draggedGear.rustLevel
    );
    ctx.restore();
  }
}

init();
