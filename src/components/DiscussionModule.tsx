
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Player, RoleType } from '../game/types';
import { MessageSquare, Skull, UserCircle, CheckCircle } from 'lucide-react';

interface DiscussionProps {
  players: Player[];
  onVote: (targetId: string) => void;
  dayCount: number;
}

interface Message {
  senderId: string;
  senderName: string;
  text: string;
}

const DiscussionModule: React.FC<DiscussionProps> = ({ players, onVote, dayCount }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [votingStarted, setVotingStarted] = useState(false);
  const [votedId, setVotedId] = useState<string | null>(null);

  const alivePlayers = players.filter(p => p.isAlive);

  useEffect(() => {
    // Simulate AI Discussion
    let currentMsg = 0;
    const aiMessages = [
      "Tôi nghĩ chúng ta nên cẩn thận.",
      "Hôm qua thật đáng sợ...",
      "Tôi thấy AI_2 hành động rất lạ.",
      "Bạn có chắc không?",
      "Chúng ta cần tìm ra Sói sớm nhất có thể."
    ];

    const generateAIThread = () => {
      const interval = setInterval(() => {
        if (currentMsg >= 5) {
          clearInterval(interval);
          setVotingStarted(true);
          return;
        }

        const randomAI = alivePlayers.filter(p => p.isAI)[Math.floor(Math.random() * alivePlayers.filter(p => p.isAI).length)];
        if (randomAI) {
          setMessages(prev => [...prev.slice(-10), {
            senderId: randomAI.id,
            senderName: randomAI.name,
            text: aiMessages[Math.floor(Math.random() * aiMessages.length)]
          }]);
        }
        currentMsg++;
      }, 2000);
      return interval;
    };

    const thread = generateAIThread();
    return () => clearInterval(thread);
  }, []);

  const handleVote = (id: string) => {
    if (votedId) return;
    setVotedId(id);
    onVote(id);
  };

  return (
    <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 h-[80vh]">
      {/* Sidebar: Status */}
      <div className="bg-zinc-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
        <h3 className="text-white font-bold flex items-center gap-2 text-lg">
          <Skull className="w-5 h-5 text-red-500" />
          Ngày {dayCount}: Thảo luận
        </h3>
        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {players.map(p => (
            <div 
              key={p.id} 
              className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                p.isAlive 
                  ? 'bg-white/5 border-white/10' 
                  : 'bg-red-950/20 border-red-900/30 opacity-60 grayscale'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${p.isAI ? 'bg-zinc-700' : 'bg-blue-600'}`}>
                <UserCircle className="w-5 h-5 text-white/50" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-white">{p.name} {p.id === 'player_1' && '(Bạn)'}</div>
                <div className="text-[10px] uppercase tracking-wider text-white/40">
                  {p.isAlive ? 'Đang sống' : 'Đã chết'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat/Discussion */}
      <div className="md:col-span-2 flex flex-col gap-6">
        <div className="flex-1 bg-zinc-900/30 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
             <AnimatePresence initial={false}>
               {messages.map((m, i) => (
                 <motion.div 
                   key={i}
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   className="flex gap-3"
                 >
                   <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                      <UserCircle className="w-4 h-4 text-white/30" />
                   </div>
                   <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none">
                      <div className="text-[10px] font-bold text-zinc-500 uppercase mb-1">{m.senderName}</div>
                      <div className="text-sm text-white/90">{m.text}</div>
                   </div>
                 </motion.div>
               ))}
             </AnimatePresence>
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 flex gap-2">
             <input 
               type="text" 
               placeholder="Nhập suy luận của bạn..." 
               className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
               disabled={!votingStarted || votedId !== null}
             />
             <button className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50">
                Gửi
             </button>
          </div>
        </div>

        {/* Voting UI */}
        {votingStarted && (
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             className="bg-red-900/20 border border-red-500/20 p-6 rounded-2xl"
           >
             <div className="flex items-center justify-between mb-4">
               <h4 className="text-red-400 font-bold uppercase tracking-widest text-sm underline underline-offset-8">
                 PHA BỎ PHIẾU - CHỌN BẢN ÁN
               </h4>
               {votedId && (
                  <div className="flex items-center gap-2 text-green-400 text-sm font-bold">
                    <CheckCircle className="w-4 h-4" /> Đã bỏ phiếu
                  </div>
               )}
             </div>
             <div className="flex flex-wrap gap-2">
               {alivePlayers.map(p => (
                 <button
                   key={p.id}
                   onClick={() => handleVote(p.id)}
                   disabled={votedId !== null}
                   className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                     votedId === p.id 
                       ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/20' 
                       : 'bg-white/5 border-white/10 text-white/60 hover:border-white/30 hover:text-white'
                   }`}
                 >
                   {p.name}
                 </button>
               ))}
               <button 
                 onClick={() => handleVote('skip')}
                 className="px-4 py-2 rounded-lg text-sm font-medium bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white"
               >
                 Bỏ qua
               </button>
             </div>
           </motion.div>
        )}
      </div>
    </div>
  );
};

export default DiscussionModule;
