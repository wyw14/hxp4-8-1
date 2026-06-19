import type { Gear, Hole, Level, GearPlacement } from '@shared/types';

interface PlacedGear {
  gear: Gear;
  hole: Hole;
  rotation: number;
  speed: number;
  direction: number;
  connected: boolean;
}

export class GameState {
  private level: Level | null = null;
  private placedGears: Map<string, PlacedGear> = new Map();
  private availableGears: Gear[] = [];
  private animationFrameId: number | null = null;
  private lastTime: number = 0;

  onSpeedUpdate?: (outputSpeed: number | null) => void;
  onStateChange?: () => void;

  setLevel(level: Level): void {
    this.level = level;
    this.placedGears.clear();
    this.availableGears = [...level.availableGears];
    this.notifyChange();
  }

  getLevel(): Level | null {
    return this.level;
  }

  getAvailableGears(): Gear[] {
    return this.availableGears;
  }

  getPlacedGears(): PlacedGear[] {
    return Array.from(this.placedGears.values());
  }

  getPlacements(): GearPlacement[] {
    const placements: GearPlacement[] = [];
    this.placedGears.forEach((pg, holeId) => {
      placements.push({ holeId, gearId: pg.gear.id });
    });
    return placements;
  }

  loadPlacements(placements: GearPlacement[]): void {
    if (!this.level) return;

    this.placedGears.clear();
    this.availableGears = [...this.level.availableGears];

    for (const placement of placements) {
      const hole = this.level.holes.find(h => h.id === placement.holeId);
      const gearIndex = this.availableGears.findIndex(g => g.id === placement.gearId);

      if (hole && gearIndex !== -1) {
        const gear = this.availableGears.splice(gearIndex, 1)[0];
        this.placedGears.set(hole.id, {
          gear,
          hole,
          rotation: 0,
          speed: 0,
          direction: 1,
          connected: false,
        });
      }
    }

    this.updateConnections();
    this.notifyChange();
  }

  placeGear(holeId: string, gearId: string): boolean {
    if (!this.level) return false;

    const hole = this.level.holes.find(h => h.id === holeId);
    const gearIndex = this.availableGears.findIndex(g => g.id === gearId);

    if (!hole || gearIndex === -1) return false;
    if (this.placedGears.has(holeId)) return false;

    const gear = this.availableGears.splice(gearIndex, 1)[0];
    this.placedGears.set(holeId, {
      gear,
      hole,
      rotation: Math.random() * Math.PI * 2,
      speed: 0,
      direction: 1,
      connected: false,
    });

    this.updateConnections();
    this.notifyChange();
    return true;
  }

  removeGear(holeId: string): Gear | null {
    const placed = this.placedGears.get(holeId);
    if (!placed) return null;

    this.placedGears.delete(holeId);
    this.availableGears.push(placed.gear);

    this.updateConnections();
    this.notifyChange();
    return placed.gear;
  }

  clearAllGears(): void {
    if (!this.level) return;

    this.placedGears.forEach(pg => {
      this.availableGears.push(pg.gear);
    });
    this.placedGears.clear();

    this.updateConnections();
    this.notifyChange();
  }

  findHoleAtPosition(x: number, y: number): Hole | null {
    if (!this.level) return null;

    for (const hole of this.level.holes) {
      const dist = Math.sqrt(Math.pow(x - hole.x, 2) + Math.pow(y - hole.y, 2));
      if (dist < 20) {
        return hole;
      }
    }
    return null;
  }

  hasGearAt(holeId: string): boolean {
    return this.placedGears.has(holeId);
  }

  getGearAt(holeId: string): PlacedGear | undefined {
    return this.placedGears.get(holeId);
  }

  private updateConnections(): void {
    if (!this.level) return;

    this.placedGears.forEach(pg => {
      pg.connected = false;
      pg.speed = 0;
    });

    const inputGear = this.placedGears.get(this.level.inputHoleId);
    if (!inputGear) {
      if (this.onSpeedUpdate) this.onSpeedUpdate(null);
      return;
    }

    const adjacency = this.buildAdjacencyGraph();
    const visited = new Set<string>();
    const queue: string[] = [this.level.inputHoleId];

    inputGear.connected = true;
    inputGear.speed = this.level.inputSpeed;
    inputGear.direction = 1;
    visited.add(this.level.inputHoleId);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const current = this.placedGears.get(currentId)!;
      const neighbors = adjacency.get(currentId) || [];

      for (const neighborId of neighbors) {
        if (visited.has(neighborId)) continue;

        const neighbor = this.placedGears.get(neighborId);
        if (!neighbor) continue;

        visited.add(neighborId);
        neighbor.connected = true;
        neighbor.direction = -current.direction;
        neighbor.speed = current.speed * (current.gear.teeth / neighbor.gear.teeth);

        if (neighbor.gear.isRusty && neighbor.gear.rustLevel) {
          neighbor.speed *= (1 - neighbor.gear.rustLevel * 0.1);
        }

        queue.push(neighborId);
      }
    }

    const outputGear = this.placedGears.get(this.level.outputHoleId);
    if (outputGear && outputGear.connected) {
      if (this.onSpeedUpdate) {
        this.onSpeedUpdate(Math.abs(outputGear.speed));
      }
    } else {
      if (this.onSpeedUpdate) this.onSpeedUpdate(null);
    }
  }

  private buildAdjacencyGraph(): Map<string, string[]> {
    const adjacency = new Map<string, string[]>();
    const holes = this.level?.holes || [];

    for (let i = 0; i < holes.length; i++) {
      for (let j = i + 1; j < holes.length; j++) {
        const h1 = holes[i];
        const h2 = holes[j];
        const g1 = this.placedGears.get(h1.id);
        const g2 = this.placedGears.get(h2.id);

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

  update(deltaTime: number): void {
    this.placedGears.forEach(pg => {
      if (pg.connected && pg.speed !== 0) {
        const rpmToRads = (Math.PI * 2) / 60;
        pg.rotation += pg.speed * pg.direction * rpmToRads * deltaTime;
      }
    });
  }

  private notifyChange(): void {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }

  cleanGear(gearId: string): void {
    const gear = this.availableGears.find(g => g.id === gearId);
    if (gear && gear.isRusty) {
      gear.isRusty = false;
      gear.rustLevel = 0;
      this.notifyChange();
    }

    this.placedGears.forEach(pg => {
      if (pg.gear.id === gearId && pg.gear.isRusty) {
        pg.gear.isRusty = false;
        pg.gear.rustLevel = 0;
        this.updateConnections();
        this.notifyChange();
      }
    });
  }

  checkCollision(gear: Gear, targetHoleId: string): boolean {
    if (!this.level) return false;

    const targetHole = this.level.holes.find(h => h.id === targetHoleId);
    if (!targetHole) return true;

    for (const [holeId, placedGear] of this.placedGears) {
      if (holeId === targetHoleId) continue;

      const hole = this.level.holes.find(h => h.id === holeId);
      if (!hole) continue;

      const dist = Math.sqrt(
        Math.pow(targetHole.x - hole.x, 2) +
        Math.pow(targetHole.y - hole.y, 2)
      );
      const minDist = gear.radius + placedGear.gear.radius;

      if (dist < minDist - 1) {
        return true;
      }
    }

    return false;
  }
}
