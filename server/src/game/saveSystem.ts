import * as fs from 'fs';
import * as path from 'path';
import type { SaveData, GearPlacement } from '../../../shared/types';

const SAVE_FILE_PATH = path.join(__dirname, '../../data/save.json');

const defaultSaveData: SaveData = {
  currentLevel: 1,
  completedLevels: [],
  placements: {},
};

export function loadSaveData(): SaveData {
  try {
    if (fs.existsSync(SAVE_FILE_PATH)) {
      const data = fs.readFileSync(SAVE_FILE_PATH, 'utf-8');
      return JSON.parse(data) as SaveData;
    }
  } catch (error) {
    console.error('加载存档失败:', error);
  }
  return { ...defaultSaveData };
}

export function saveSaveData(data: SaveData): void {
  try {
    const dir = path.dirname(SAVE_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(SAVE_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('保存存档失败:', error);
  }
}

export function updateCurrentLevel(levelId: number): SaveData {
  const data = loadSaveData();
  data.currentLevel = levelId;
  saveSaveData(data);
  return data;
}

export function completeLevel(levelId: number): SaveData {
  const data = loadSaveData();
  if (!data.completedLevels.includes(levelId)) {
    data.completedLevels.push(levelId);
  }
  saveSaveData(data);
  return data;
}

export function savePlacements(levelId: number, placements: GearPlacement[]): SaveData {
  const data = loadSaveData();
  data.placements[levelId] = placements;
  saveSaveData(data);
  return data;
}

export function getPlacements(levelId: number): GearPlacement[] {
  const data = loadSaveData();
  return data.placements[levelId] || [];
}

export function resetSaveData(): SaveData {
  const data = { ...defaultSaveData };
  saveSaveData(data);
  return data;
}
