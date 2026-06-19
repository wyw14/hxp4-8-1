import express from 'express';
import cors from 'cors';
import * as path from 'path';
import { levels } from './data/levels';
import { validateGearArrangement } from './game/gearTopology';
import {
  loadSaveData,
  completeLevel,
  savePlacements,
  getPlacements,
  resetSaveData,
  updateCurrentLevel,
} from './game/saveSystem';
import type { GearPlacement } from '../../shared/types';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/client', express.static(path.join(__dirname, '../../client/dist')));

app.get('/api/levels', (req, res) => {
  res.json(levels.map(l => ({
    id: l.id,
    name: l.name,
    description: l.description,
    inputSpeed: l.inputSpeed,
    targetOutputSpeed: l.targetOutputSpeed,
    tolerance: l.tolerance,
    holeCount: l.holes.length,
  })));
});

app.get('/api/levels/:id', (req, res) => {
  const levelId = parseInt(req.params.id);
  const level = levels.find(l => l.id === levelId);

  if (!level) {
    res.status(404).json({ error: '关卡不存在' });
    return;
  }

  const placements = getPlacements(levelId);

  res.json({
    level,
    placements,
  });
});

app.post('/api/levels/:id/validate', (req, res) => {
  const levelId = parseInt(req.params.id);
  const level = levels.find(l => l.id === levelId);

  if (!level) {
    res.status(404).json({ error: '关卡不存在' });
    return;
  }

  const placements: GearPlacement[] = req.body.placements || [];

  const result = validateGearArrangement(level, placements);

  if (result.valid) {
    completeLevel(levelId);
  }

  savePlacements(levelId, placements);

  res.json(result);
});

app.post('/api/levels/:id/save', (req, res) => {
  const levelId = parseInt(req.params.id);
  const placements: GearPlacement[] = req.body.placements || [];

  savePlacements(levelId, placements);

  res.json({ success: true });
});

app.get('/api/save', (req, res) => {
  const data = loadSaveData();
  res.json(data);
});

app.post('/api/save/reset', (req, res) => {
  const data = resetSaveData();
  res.json(data);
});

app.post('/api/save/current-level', (req, res) => {
  const levelId = req.body.levelId;
  if (typeof levelId !== 'number') {
    res.status(400).json({ error: '无效的关卡ID' });
    return;
  }
  const data = updateCurrentLevel(levelId);
  res.json(data);
});

app.post('/api/gears/clean', (req, res) => {
  const { gearId } = req.body;
  res.json({ success: true, gearId, rustLevel: 0 });
});

app.listen(PORT, () => {
  console.log(`古董钟表维修游戏服务器运行在 http://localhost:${PORT}`);
  console.log(`前端静态文件: http://localhost:${PORT}/client/`);
});
