const fs = require('fs');

const levels = [
  {
    id: 1,
    name: '初入工坊',
    description: '一只简单的怀表。输入转速60 RPM，目标输出30 RPM。从零件库选择合适的齿轮，放在两个孔位上让它们正确啮合。',
    inputSpeed: 60,
    targetOutputSpeed: 30,
    tolerance: 1,
    inputHoleId: 'h1',
    outputHoleId: 'h2',
    holes: [
      { id: 'h1', x: 180, y: 225 },
      { id: 'h2', x: 360, y: 225 },
    ],
    availableGears: [
      { id: 'g1', teeth: 20, radius: 60, color: '#c9a66b' },
      { id: 'g2', teeth: 30, radius: 90, color: '#a08060' },
      { id: 'g3', teeth: 40, radius: 120, color: '#8b7355' },
      { id: 'g4', teeth: 60, radius: 180, color: '#6b5344' },
    ],
  },
  {
    id: 2,
    name: '三齿轮传动',
    description: '这只老钟需要三个齿轮传动。输入60 RPM，目标输出20 RPM。中间的齿轮是惰轮，只改变方向不改变转速。小心生锈齿轮会增加阻力！',
    inputSpeed: 60,
    targetOutputSpeed: 20,
    tolerance: 2,
    inputHoleId: 'h1',
    outputHoleId: 'h3',
    holes: [
      { id: 'h1', x: 80, y: 225 },
      { id: 'h2', x: 230, y: 225 },
      { id: 'h3', x: 500, y: 225 },
    ],
    availableGears: [
      { id: 'g1', teeth: 15, radius: 45, color: '#d4b896' },
      { id: 'g2', teeth: 20, radius: 60, color: '#c9a66b' },
      { id: 'g3', teeth: 30, radius: 90, color: '#a08060' },
      { id: 'g4', teeth: 40, radius: 120, color: '#8b7355' },
      { id: 'g5', teeth: 60, radius: 180, color: '#6b5344', isRusty: true, rustLevel: 0.3 },
      { id: 'g6', teeth: 80, radius: 240, color: '#4a3728' },
    ],
  },
  {
    id: 3,
    name: '复杂机芯',
    description: '复杂的钟表机芯，有多个孔位可选。输入90 RPM，目标输出15 RPM。找到最佳路径，注意生锈齿轮会降低转速！',
    inputSpeed: 90,
    targetOutputSpeed: 10,
    tolerance: 2,
    inputHoleId: 'h1',
    outputHoleId: 'h5',
    holes: [
      { id: 'h1', x: 60, y: 250 },
      { id: 'h2', x: 210, y: 100 },
      { id: 'h3', x: 350, y: 280 },
      { id: 'h4', x: 490, y: 100 },
      { id: 'h5', x: 640, y: 250 },
    ],
    availableGears: [
      { id: 'g1', teeth: 10, radius: 30, color: '#d4b896' },
      { id: 'g2', teeth: 20, radius: 60, color: '#c9a66b' },
      { id: 'g3', teeth: 30, radius: 90, color: '#a08060' },
      { id: 'g4', teeth: 40, radius: 120, color: '#8b7355' },
      { id: 'g5', teeth: 50, radius: 150, color: '#7b6345' },
      { id: 'g6', teeth: 60, radius: 180, color: '#6b5344', isRusty: true, rustLevel: 0.4 },
      { id: 'g7', teeth: 90, radius: 270, color: '#4a3728', isRusty: true, rustLevel: 0.2 },
    ],
  },
];

function validateLevel(level) {
  console.log(`\n=== 第${level.id}关：${level.name} ===`);
  console.log(`输入: ${level.inputSpeed} RPM, 目标: ${level.targetOutputSpeed} RPM`);
  console.log(`孔位数: ${level.holes.length}, 齿轮数: ${level.availableGears.length}`);
  
  const targetRatio = level.targetOutputSpeed / level.inputSpeed;
  console.log(`目标传动比: ${targetRatio.toFixed(4)}`);
  
  let solutions = [];
  
  function findPath(startId, endId, visited, currentGearId, path) {
    if (startId === endId) {
      const inputGear = level.availableGears.find(g => g.id === path[0].gearId);
      const outputGear = level.availableGears.find(g => g.id === path[path.length - 1].gearId);
      if (inputGear && outputGear) {
        const ratio = inputGear.teeth / outputGear.teeth;
        let outputSpeed = level.inputSpeed * ratio;
        
        let rustPenalty = 0;
        path.forEach(p => {
          const g = level.availableGears.find(ge => ge.id === p.gearId);
          if (g && g.isRusty && g.rustLevel) {
            outputSpeed *= (1 - g.rustLevel * 0.1);
          }
        });
        
        const diff = Math.abs(outputSpeed - level.targetOutputSpeed);
        if (diff <= level.tolerance) {
          solutions.push({
            path: path.map(p => {
              const g = level.availableGears.find(ge => ge.id === p.gearId);
              return `${p.holeId}(${g.teeth}齿${g.isRusty ? '锈' : ''})`;
            }),
            speed: outputSpeed,
            diff: diff
          });
        }
      }
      return;
    }
    
    const startHole = level.holes.find(h => h.id === startId);
    if (!startHole) return;
    
    for (const hole of level.holes) {
      if (visited.has(hole.id)) continue;
      
      const dist = Math.sqrt(
        Math.pow(startHole.x - hole.x, 2) + 
        Math.pow(startHole.y - hole.y, 2)
      );
      
      const currentGear = level.availableGears.find(g => g.id === currentGearId);
      if (!currentGear) continue;
      
      for (const nextGear of level.availableGears) {
        if (path.some(p => p.gearId === nextGear.id)) continue;
        
        const combinedRadius = currentGear.radius + nextGear.radius;
        if (Math.abs(dist - combinedRadius) < 8) {
          visited.add(hole.id);
          path.push({ holeId: hole.id, gearId: nextGear.id });
          findPath(hole.id, endId, visited, nextGear.id, path);
          path.pop();
          visited.delete(hole.id);
        }
      }
    }
  }
  
  for (const startGear of level.availableGears) {
    const visited = new Set([level.inputHoleId]);
    findPath(level.inputHoleId, level.outputHoleId, visited, startGear.id, 
      [{ holeId: level.inputHoleId, gearId: startGear.id }]);
  }
  
  if (solutions.length > 0) {
    console.log(`找到 ${solutions.length} 个解：`);
    solutions.slice(0, 5).forEach((s, i) => {
      console.log(`  解${i+1}: ${s.path.join(' -> ')}`);
      console.log(`       输出: ${s.speed.toFixed(2)} RPM, 偏差: ${s.diff.toFixed(2)}`);
    });
  } else {
    console.log('未找到解！');
    
    console.log('\n所有可能的两齿轮组合：');
    const pairs = [];
    for (let i = 0; i < level.holes.length; i++) {
      for (let j = i + 1; j < level.holes.length; j++) {
        const h1 = level.holes[i];
        const h2 = level.holes[j];
        const dist = Math.sqrt(Math.pow(h1.x - h2.x, 2) + Math.pow(h1.y - h2.y, 2));
        
        for (const g1 of level.availableGears) {
          for (const g2 of level.availableGears) {
            if (g1.id === g2.id) continue;
            const combined = g1.radius + g2.radius;
            if (Math.abs(dist - combined) < 10) {
              const ratio = g1.teeth / g2.teeth;
              const outputSpeed = level.inputSpeed * ratio;
              pairs.push(`${h1.id}(${g1.teeth}t) <-> ${h2.id}(${g2.teeth}t): d=${dist.toFixed(0)}, out=${outputSpeed.toFixed(1)}`);
            }
          }
        }
      }
    }
    pairs.slice(0, 15).forEach(p => console.log('  ' + p));
  }
  
  return solutions.length > 0;
}

let allValid = true;
levels.forEach(level => {
  if (!validateLevel(level)) {
    allValid = false;
  }
});

console.log(`\n=== 总结 ===`);
console.log(`所有关卡都有解: ${allValid ? '是' : '否'}`);

if (allValid) {
  const content = `import type { Level } from '../../../shared/types';

export const levels: Level[] = ${JSON.stringify(levels, null, 2)};
`;
  fs.writeFileSync('server/src/data/levels.ts', content, 'utf8');
  console.log('关卡文件已更新');
} else {
  console.log('关卡文件未更新，因为存在无解的关卡');
}
