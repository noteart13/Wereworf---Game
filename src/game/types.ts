
export enum GamePhase {
  LOBBY = 'LOBBY',
  NIGHT = 'NIGHT',
  DAY_EXPLORE = 'DAY_EXPLORE',
  DISCUSSION = 'DISCUSSION',
  VOTING = 'VOTING',
  END = 'END'
}

export enum RoleType {
  VILLAGER = 'VILLAGER', // Dân làng
  WEREWOLF = 'WEREWOLF', // Ma sói
  SEER = 'SEER',         // Tiên tri
  DOCTOR = 'DOCTOR',     // Bảo vệ
  HUNTER = 'HUNTER'      // Thợ săn
}

export interface Player {
  id: string;
  name: string;
  role: RoleType;
  isAI: boolean;
  isAlive: boolean;
  suspicion: number; // 0-100 (AI's generalized suspicion of this player)
  trust: number;     // 0-100 (AI's generalized trust of this player)
  memory: GameMemory[];
  position: { x: number; y: number };
}

export interface GameMemory {
  phase: number;
  observedPlayerId: string;
  action: string;
  location: string;
}

export interface GameState {
  currentPhase: GamePhase;
  dayCount: number;
  players: Player[];
  logs: string[];
  lastDeathId: string | null;
  winner: RoleType | 'DRAW' | null;
}
