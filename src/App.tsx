
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Users, User, Shield, Eye, Flame, AlertTriangle, Play, RefreshCcw } from 'lucide-react';
import { GamePhase, RoleType, GameState } from './game/types';
import { createInitialState, processNightPhase } from './game/GameManager';
import ExplorationModule from './components/ExplorationModule';
import DiscussionModule from './components/DiscussionModule';

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  const startGame = () => {
    setGameState(createInitialState(playerName));
  };

  const nextPhase = () => {
    if (!gameState) return;

    if (gameState.currentPhase === GamePhase.LOBBY) {
      setGameState({ ...gameState, currentPhase: GamePhase.NIGHT });
    } else if (gameState.currentPhase === GamePhase.NIGHT) {
      const stateAfterNight = processNightPhase(gameState, selectedTarget || undefined);
      setSelectedTarget(null);
      setGameState(stateAfterNight);
    } else if (gameState.currentPhase === GamePhase.DAY_EXPLORE) {
      setGameState({ ...gameState, currentPhase: GamePhase.DISCUSSION });
    } else if (gameState.currentPhase === GamePhase.DISCUSSION) {
      setGameState({ ...gameState, currentPhase: GamePhase.VOTING });
    }
  };

  const handleVote = (id: string) => {
    if (!gameState) return;
    
    let updatedPlayers = [...gameState.players];
    let logs = [...gameState.logs];
    
    if (id !== 'skip') {
      updatedPlayers = updatedPlayers.map(p => p.id === id ? { ...p, isAlive: false } : p);
      const killed = gameState.players.find(p => p.id === id);
      logs.push(`Làng đã quyết định treo cổ ${killed?.name}. Họ là ${killed?.role === RoleType.WEREWOLF ? 'Ma Sói!' : 'Dân làng vô tội.'}`);
    } else {
      logs.push(`Mọi người không thể thống nhất, không ai bị treo cổ.`);
    }

    // Check Win Condition
    const aliveWolves = updatedPlayers.filter(p => p.role === RoleType.WEREWOLF && p.isAlive).length;
    const aliveVillagers = updatedPlayers.filter(p => p.role !== RoleType.WEREWOLF && p.isAlive).length;

    let winner: RoleType | 'DRAW' | null = null;
    if (aliveWolves === 0) winner = RoleType.VILLAGER;
    else if (aliveWolves >= aliveVillagers) winner = RoleType.WEREWOLF;

    setGameState({
      ...gameState,
      players: updatedPlayers,
      logs,
      currentPhase: winner ? GamePhase.END : GamePhase.NIGHT,
      winner,
      dayCount: winner ? gameState.dayCount : gameState.dayCount + 1
    });
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 selection:bg-red-500/30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#3d1a1a,transparent_60%)] pointer-events-none" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/40 backdrop-blur-2xl border border-white/10 p-12 rounded-[2.5rem] w-full max-w-xl shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          
          <div className="text-center space-y-4 mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/30 text-red-500 text-[10px] font-bold tracking-[0.2em] uppercase border border-red-500/20 rounded-full mb-2">
              <Flame className="w-3 h-3" /> Werewolf Chronicles
            </div>
            <h1 className="text-6xl font-black text-white tracking-tighter italic">CURSED PACT</h1>
            <p className="text-zinc-500 text-sm max-w-xs mx-auto font-medium">
              Bạn có đủ can đảm để sống sót trong ngôi làng bị nguyền rủa?
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Tên của bạn</label>
              <input 
                type="text" 
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Nhập tên..." 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-lg text-white placeholder:text-zinc-700 focus:outline-none focus:ring-4 focus:ring-red-500/10 focus:border-red-500/50 transition-all"
              />
            </div>
            
            <button 
              onClick={startGame}
              className="w-full bg-white text-black hover:bg-zinc-200 py-5 rounded-2xl font-black text-lg tracking-tight transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl hover:shadow-white/10"
            >
              <Play className="w-5 h-5 fill-black" /> BẮT ĐẦU TRẬN
            </button>
          </div>
          
          <div className="mt-12 pt-8 border-t border-white/5 grid grid-cols-2 gap-4 text-[10px] text-zinc-600 font-bold uppercase tracking-widest text-center">
            <div>SINGLE PLAYER AI</div>
            <div>STORY DRIVEN RPG</div>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentPlayer = gameState.players.find(p => p.id === 'player_1')!;
  const players = gameState.players;

  return (
    <div className="min-h-screen bg-black flex flex-col items-center selection:bg-red-500/30 text-white font-sans">
      {/* Top HUD */}
      <header className="w-full h-20 border-b border-white/5 bg-zinc-950/50 backdrop-blur-md px-8 flex items-center justify-between z-50">
        <div className="flex items-center gap-8">
          <div className="text-xl font-black tracking-tighter italic text-red-600">CP</div>
          <div className="h-6 w-px bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Giai đoạn</span>
            <span className="text-sm font-black text-white uppercase flex items-center gap-2">
              {gameState.currentPhase === GamePhase.NIGHT ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
              {gameState.currentPhase}
            </span>
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 bg-white/5 px-6 py-2 rounded-full border border-white/10 flex items-center gap-6">
           <div className="flex items-center gap-2">
             <Users className="w-4 h-4 text-zinc-500" />
             <span className="text-sm font-bold">{players.filter(p => p.isAlive).length} Sống</span>
           </div>
           <div className="h-4 w-px bg-white/10" />
           <div className="flex items-center gap-2">
              <RoleIcon role={currentPlayer.role} />
              <span className="text-sm font-bold uppercase">{currentPlayer.role}</span>
           </div>
        </div>

        <div className="flex items-center gap-4">
           {gameState.currentPhase !== GamePhase.DAY_EXPLORE && gameState.currentPhase !== GamePhase.DISCUSSION && gameState.currentPhase !== GamePhase.END && (
             <button 
               onClick={nextPhase}
               className="bg-red-600 hover:bg-red-500 px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
             >
                Xác nhận
             </button>
           )}
        </div>
      </header>

      {/* Game Content */}
      <main className="flex-1 w-full max-w-7xl p-8 flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {gameState.currentPhase === GamePhase.NIGHT && (
            <motion.div 
              key="night"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full flex flex-col items-center gap-8"
            >
              <div className="text-center space-y-2">
                 <h2 className="text-4xl font-black italic tracking-tight">BAN ĐÊM</h2>
                 <p className="text-zinc-500 text-sm max-w-md">Ngôi làng chìm vào bóng tối. Hãy thực hiện hành động của vai trò của bạn một cách thầm lặng.</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {players.filter(p => p.isAlive && p.id !== 'player_1').map(p => (
                  <button 
                    key={p.id}
                    onClick={() => setSelectedTarget(p.id)}
                    className={`p-6 rounded-3xl border transition-all flex flex-col items-center gap-3 relative group ${
                      selectedTarget === p.id 
                        ? 'bg-blue-900/30 border-blue-500 shadow-lg shadow-blue-500/20' 
                        : 'bg-zinc-900/50 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <User className="w-8 h-8 text-zinc-600 group-hover:text-white transition-colors" />
                    <span className="text-xs font-bold uppercase tracking-wider">{p.name}</span>
                    {selectedTarget === p.id && (
                       <div className="absolute -top-2 -right-2 bg-blue-500 text-white rounded-full p-1 shadow-lg">
                         <Shield className="w-3 h-3" />
                       </div>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {gameState.currentPhase === GamePhase.DAY_EXPLORE && (
            <motion.div 
              key="explore"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full h-full flex items-center justify-center"
            >
              <ExplorationModule 
                players={players} 
                onPlayerAction={() => {}} 
                onPhaseEnd={nextPhase} 
              />
            </motion.div>
          )}

          {gameState.currentPhase === GamePhase.DISCUSSION && (
            <motion.div 
              key="discuss"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full h-full"
            >
              <DiscussionModule 
                players={players} 
                dayCount={gameState.dayCount} 
                onVote={handleVote}
              />
            </motion.div>
          )}

          {gameState.currentPhase === GamePhase.END && (
            <motion.div 
              key="end"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-12"
            >
              <div className="space-y-4">
                <h1 className="text-8xl font-black italic tracking-tighter text-red-600 underline decoration-white/10 underline-offset-32">
                  TRẬN ĐẤU KẾT THÚC
                </h1>
                <div className="text-4xl font-black uppercase tracking-[0.3em] flex items-center justify-center gap-6">
                  {gameState.winner === RoleType.WEREWOLF ? (
                    <span className="text-red-500">MA SÓI THẮNG</span>
                  ) : (
                    <span className="text-zinc-500">DÂN LÀNG THẮNG</span>
                  )}
                </div>
              </div>

              <div className="bg-zinc-900/30 border border-white/10 p-12 rounded-[3rem] max-w-2xl mx-auto space-y-8">
                 <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-600">Kết quả của bạn</h4>
                    <div className="text-2xl font-bold">
                       {currentPlayer.isAlive ? (
                          <span className="text-green-500">Bạn đã sống sót (Huy hoàng)</span>
                       ) : (
                          <span className="text-red-500">Bạn đã hy sinh</span>
                       )}
                    </div>
                 </div>

                 <button 
                  onClick={() => setGameState(null)}
                  className="bg-white text-black px-12 py-5 rounded-2xl font-black text-lg hover:scale-105 transition-transform flex items-center gap-4 mx-auto"
                 >
                   <RefreshCcw className="w-5 h-5" /> CHƠI LẠI
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Logs Overlay */}
      <footer className="w-full max-w-7xl p-8 pt-0">
        <div className="bg-zinc-950 border border-white/5 rounded-2xl p-4 flex gap-4 items-start h-24 overflow-y-auto">
          <div className="p-2 bg-zinc-900 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="flex-1 space-y-1">
             {gameState.logs.slice(-3).map((log, i) => (
                <div key={i} className="text-xs font-medium text-zinc-300 opacity-80 last:opacity-100 last:text-white transition-opacity">
                  {log}
                </div>
             ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function RoleIcon({ role }: { role: RoleType }) {
  switch (role) {
    case RoleType.WEREWOLF: return <Flame className="w-4 h-4 text-red-500" />;
    case RoleType.SEER: return <Eye className="w-4 h-4 text-purple-400" />;
    case RoleType.DOCTOR: return <Shield className="w-4 h-4 text-blue-400" />;
    default: return <User className="w-4 h-4 text-zinc-500" />;
  }
}
