
import { RoleType, Player, GamePhase, GameState } from './types';

const AI_NAMES = [
  'Hùng', 'Lan', 'Minh', 'Trang', 'Dũng', 
  'Hoa', 'Sơn', 'Tuyết', 'Long', 'Phương'
];

export function createInitialState(playerName: string): GameState {
  const players: Player[] = [
    {
      id: 'player_1',
      name: playerName || 'Người chơi',
      role: RoleType.VILLAGER, // Will be assigned randomly
      isAI: false,
      isAlive: true,
      suspicion: 0,
      trust: 100,
      memory: [],
      position: { x: 400, y: 300 }
    }
  ];

  for (let i = 0; i < 9; i++) {
    players.push({
      id: `ai_${i}`,
      name: AI_NAMES[i],
      role: RoleType.VILLAGER,
      isAI: true,
      isAlive: true,
      suspicion: 0,
      trust: 50,
      memory: [],
      position: { x: Math.random() * 800, y: Math.random() * 600 }
    });
  }

  // Shuffle and assign roles
  const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);
  // Simple distribution for 10 players: 2 Werewolves, 1 Seer, 1 Doctor, 6 Villagers
  shuffledPlayers[0].role = RoleType.WEREWOLF;
  shuffledPlayers[1].role = RoleType.WEREWOLF;
  shuffledPlayers[2].role = RoleType.SEER;
  shuffledPlayers[3].role = RoleType.DOCTOR;
  // Rest stay Villager (already default)

  return {
    currentPhase: GamePhase.LOBBY,
    dayCount: 1,
    players: shuffledPlayers,
    logs: ['Chào mừng bạn đến với Ma Sói: Cursed Pact.'],
    lastDeathId: null,
    winner: null
  };
}

export function processNightPhase(state: GameState, playerTargetId?: string): GameState {
  // AI Logic for Seer/Werewolf/Doctor
  let killedId: string | null = null;
  let protectedId: string | null = null;
  let seenId: string | null = null;
  
  const newState = { ...state, dayCount: state.dayCount };

  // 1. Doctor protects
  const doctor = newState.players.find(p => p.role === RoleType.DOCTOR && p.isAlive);
  if (doctor) {
    if (doctor.isAI) {
      // AI Doctor protects most trusted person or self
      const alivePlayers = newState.players.filter(p => p.isAlive);
      protectedId = alivePlayers.sort((a,b) => b.trust - a.trust)[0].id;
    } else if (playerTargetId && doctor.id === 'player_1') {
      protectedId = playerTargetId;
    }
  }

  // 2. Werewolves kill
  const werewolves = newState.players.filter(p => p.role === RoleType.WEREWOLF && p.isAlive);
  if (werewolves.length > 0) {
    // If player is wolf, they choose
    if (werewolves.find(w => !w.isAI) && playerTargetId) {
       killedId = playerTargetId;
    } else {
      // AI Wolves target low trust villagers
      const targets = newState.players.filter(p => p.role !== RoleType.WEREWOLF && p.isAlive);
      killedId = targets.sort((a,b) => a.trust - b.trust)[Math.floor(Math.random() * Math.min(3, targets.length))]?.id;
    }
  }

  // 3. Apply results
  if (killedId && killedId !== protectedId) {
    newState.players = newState.players.map(p => p.id === killedId ? { ...p, isAlive: false } : p);
    newState.lastDeathId = killedId;
    newState.logs.push(`Hôm qua một người đã bị giết.`);
  } else {
    newState.lastDeathId = null;
    newState.logs.push(`Một đêm lặng lẽ trôi qua...`);
  }

  newState.currentPhase = GamePhase.DAY_EXPLORE;
  return newState;
}
