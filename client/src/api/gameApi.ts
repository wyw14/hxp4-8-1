import type { Level, LevelValidationResult, GearPlacement, SaveData } from '@shared/types';

const API_BASE = '/api';

export async function getLevels(): Promise<{ id: number; name: string; description: string; inputSpeed: number; targetOutputSpeed: number; tolerance: number; holeCount: number }[]> {
  const response = await fetch(`${API_BASE}/levels`);
  return response.json();
}

export async function getLevel(id: number): Promise<{ level: Level; placements: GearPlacement[] }> {
  const response = await fetch(`${API_BASE}/levels/${id}`);
  return response.json();
}

export async function validateLevel(id: number, placements: GearPlacement[]): Promise<LevelValidationResult> {
  const response = await fetch(`${API_BASE}/levels/${id}/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ placements }),
  });
  return response.json();
}

export async function saveLevelProgress(id: number, placements: GearPlacement[]): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE}/levels/${id}/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ placements }),
  });
  return response.json();
}

export async function getSaveData(): Promise<SaveData> {
  const response = await fetch(`${API_BASE}/save`);
  return response.json();
}

export async function resetSaveData(): Promise<SaveData> {
  const response = await fetch(`${API_BASE}/save/reset`, {
    method: 'POST',
  });
  return response.json();
}

export async function cleanGear(gearId: string): Promise<{ success: boolean; gearId: string; rustLevel: number }> {
  const response = await fetch(`${API_BASE}/gears/clean`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gearId }),
  });
  return response.json();
}
