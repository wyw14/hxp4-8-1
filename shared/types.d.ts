export interface Gear {
    id: string;
    teeth: number;
    radius: number;
    color: string;
    isRusty?: boolean;
    rustLevel?: number;
}
export interface Hole {
    id: string;
    x: number;
    y: number;
    hasGear?: boolean;
    gearId?: string;
}
export interface GearPlacement {
    holeId: string;
    gearId: string;
}
export interface Level {
    id: number;
    name: string;
    description: string;
    inputSpeed: number;
    targetOutputSpeed: number;
    tolerance: number;
    holes: Hole[];
    availableGears: Gear[];
    inputHoleId: string;
    outputHoleId: string;
}
export interface LevelValidationResult {
    valid: boolean;
    message: string;
    actualOutputSpeed?: number;
    gearRatios?: {
        gearId: string;
        ratio: number;
    }[];
    conflicts?: string[];
}
export interface SaveData {
    currentLevel: number;
    completedLevels: number[];
    placements: {
        [levelId: number]: GearPlacement[];
    };
}
