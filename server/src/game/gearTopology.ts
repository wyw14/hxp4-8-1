import type { Level, GearPlacement, LevelValidationResult, Gear, Hole } from '../../../shared/types';

interface GearNode {
  holeId: string;
  gear: Gear;
  speed: number;
  direction: number;
  visited: boolean;
}

export function validateGearArrangement(
  level: Level,
  placements: GearPlacement[]
): LevelValidationResult {
  const holeMap = new Map<string, Hole>();
  level.holes.forEach(h => holeMap.set(h.id, h));

  const gearMap = new Map<string, Gear>();
  level.availableGears.forEach(g => gearMap.set(g.id, g));

  const placementMap = new Map<string, string>();
  placements.forEach(p => placementMap.set(p.holeId, p.gearId));

  if (!placementMap.has(level.inputHoleId)) {
    return { valid: false, message: '输入孔位必须放置齿轮' };
  }
  if (!placementMap.has(level.outputHoleId)) {
    return { valid: false, message: '输出孔位必须放置齿轮' };
  }

  const nodes = new Map<string, GearNode>();
  for (const [holeId, gearId] of placementMap.entries()) {
    const gear = gearMap.get(gearId);
    const hole = holeMap.get(holeId);
    if (!gear || !hole) continue;
    nodes.set(holeId, {
      holeId,
      gear,
      speed: 0,
      direction: 1,
      visited: false,
    });
  }

  const conflicts: string[] = [];
  const holeList = level.holes;

  for (let i = 0; i < holeList.length; i++) {
    for (let j = i + 1; j < holeList.length; j++) {
      const h1 = holeList[i];
      const h2 = holeList[j];
      const g1 = nodes.get(h1.id);
      const g2 = nodes.get(h2.id);

      if (!g1 || !g2) continue;

      const dist = Math.sqrt(Math.pow(h1.x - h2.x, 2) + Math.pow(h1.y - h2.y, 2));
      const minDist = g1.gear.radius + g2.gear.radius;

      if (dist < minDist - 1) {
        conflicts.push(`齿轮 ${g1.gear.teeth}齿 与 齿轮 ${g2.gear.teeth}齿 发生碰撞`);
      }
    }
  }

  if (conflicts.length > 0) {
    return { valid: false, message: '齿轮存在碰撞', conflicts };
  }

  const adjacency = buildAdjacencyGraph(level, nodes);

  const inputNode = nodes.get(level.inputHoleId)!;
  inputNode.speed = level.inputSpeed;
  inputNode.direction = 1;
  inputNode.visited = true;

  const queue: string[] = [level.inputHoleId];
  const gearRatios: { gearId: string; ratio: number }[] = [];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const current = nodes.get(currentId)!;
    const neighbors = adjacency.get(currentId) || [];

    for (const neighborId of neighbors) {
      const neighbor = nodes.get(neighborId)!;
      if (neighbor.visited) {
        const expectedDirection = -current.direction;
        const expectedSpeed = current.speed * (current.gear.teeth / neighbor.gear.teeth);

        if (Math.abs(neighbor.speed - expectedSpeed) > 0.001 ||
            neighbor.direction !== expectedDirection) {
          return {
            valid: false,
            message: '齿轮传动存在矛盾：多个路径导致不同转速',
            conflicts: [...conflicts, '传动矛盾'],
          };
        }
        continue;
      }

      neighbor.visited = true;
      neighbor.direction = -current.direction;
      neighbor.speed = current.speed * (current.gear.teeth / neighbor.gear.teeth);

      if (neighbor.gear.isRusty && neighbor.gear.rustLevel) {
        neighbor.speed *= (1 - neighbor.gear.rustLevel * 0.1);
      }

      const ratio = neighbor.speed / level.inputSpeed;
      gearRatios.push({ gearId: neighbor.gear.id, ratio });

      queue.push(neighborId);
    }
  }

  const outputNode = nodes.get(level.outputHoleId);
  if (!outputNode || !outputNode.visited) {
    return { valid: false, message: '输出齿轮未与输入齿轮连接' };
  }

  const actualSpeed = Math.abs(outputNode.speed);
  const diff = Math.abs(actualSpeed - level.targetOutputSpeed);
  const isWithinTolerance = diff <= level.tolerance;

  return {
    valid: isWithinTolerance,
    message: isWithinTolerance
      ? `完美！实际转速: ${actualSpeed.toFixed(2)} RPM`
      : `转速不匹配。目标: ${level.targetOutputSpeed} RPM，实际: ${actualSpeed.toFixed(2)} RPM，偏差: ${diff.toFixed(2)}`,
    actualOutputSpeed: actualSpeed,
    gearRatios,
    conflicts: conflicts.length > 0 ? conflicts : undefined,
  };
}

function buildAdjacencyGraph(
  level: Level,
  nodes: Map<string, GearNode>
): Map<string, string[]> {
  const adjacency = new Map<string, string[]>();
  const holeList = level.holes;

  for (let i = 0; i < holeList.length; i++) {
    for (let j = i + 1; j < holeList.length; j++) {
      const h1 = holeList[i];
      const h2 = holeList[j];
      const g1 = nodes.get(h1.id);
      const g2 = nodes.get(h2.id);

      if (!g1 || !g2) continue;

      const dist = Math.sqrt(Math.pow(h1.x - h2.x, 2) + Math.pow(h1.y - h2.y, 2));
      const combinedRadius = g1.gear.radius + g2.gear.radius;

      if (Math.abs(dist - combinedRadius) < 8) {
        if (!adjacency.has(h1.id)) adjacency.set(h1.id, []);
        if (!adjacency.has(h2.id)) adjacency.set(h2.id, []);
        adjacency.get(h1.id)!.push(h2.id);
        adjacency.get(h2.id)!.push(h1.id);
      }
    }
  }

  return adjacency;
}

export function findMeshingGears(
  level: Level,
  placements: GearPlacement[],
  targetHoleId: string
): string[] {
  const holeMap = new Map<string, Hole>();
  level.holes.forEach(h => holeMap.set(h.id, h));

  const gearMap = new Map<string, Gear>();
  level.availableGears.forEach(g => gearMap.set(g.id, g));

  const placementMap = new Map<string, string>();
  placements.forEach(p => placementMap.set(p.holeId, p.gearId));

  const targetHole = holeMap.get(targetHoleId);
  const targetGearId = placementMap.get(targetHoleId);
  if (!targetHole || !targetGearId) return [];

  const targetGear = gearMap.get(targetGearId);
  if (!targetGear) return [];

  const meshing: string[] = [];

  for (const [holeId, gearId] of placementMap.entries()) {
    if (holeId === targetHoleId) continue;

    const hole = holeMap.get(holeId);
    const gear = gearMap.get(gearId);
    if (!hole || !gear) continue;

    const dist = Math.sqrt(
      Math.pow(targetHole.x - hole.x, 2) +
      Math.pow(targetHole.y - hole.y, 2)
    );
    const combinedRadius = targetGear.radius + gear.radius;

    if (Math.abs(dist - combinedRadius) < 8) {
      meshing.push(holeId);
    }
  }

  return meshing;
}
