import { ArrowLeft, Target, BookOpen, Flame, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
import { StreakTestConsole } from './StreakTestConsole';
import { getLocalDateString } from '../lib/dateUtils';

interface ProgressScreenProps {
  profile: UserProfile | null;
  onBack: () => void;
}

export function ProgressScreen({ profile, onBack }: ProgressScreenProps) {
  const level = profile?.level || 'B1';
  
  // Calculate active streak based on last practice date
  let streak = 0;
  if (profile && profile.streak !== undefined && profile.streak !== null && profile.lastPracticeDate) {
    const tz = profile.userTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const todayStr = getLocalDateString(tz, new Date());

    const dateToday = new Date(todayStr);
    const dateLast = new Date(profile.lastPracticeDate);
    const diffTime = dateToday.getTime() - dateLast.getTime();
    const diffDays = Math.round(diffTime / 86400000);

    if (diffDays <= 1) {
      streak = profile.streak;
    }
  }

  const completedMissions = profile?.completedMissions || 4;
  const phrasesMastered = profile?.reviews?.filter(r => r.type === 'phrase' && r.reviewStage >= 4).length || 12;
  const mistakesImproved = profile?.reviews?.filter(r => r.type === 'mistake' && r.reviewStage >= 4).length || 8;

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <header className="px-6 py-4 flex items-center max-w-3xl mx-auto w-full sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-white/10">
        <button 
          onClick={onBack}
          className="text-sm font-bold text-slate-400 hover:text-white transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
      </header>

      <main className="flex-1 px-4 py-8 max-w-3xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Progress</h1>
            <p className="text-slate-400 font-medium">Keep it up. Here is how you are doing.</p>
          </div>
          
          <div className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-[2rem] shadow-xl flex items-center justify-between">
            <div>
              <h3 className="text-indigo-300 font-bold mb-1 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" /> Overall Level
              </h3>
            </div>
            <div className="text-indigo-400 font-extrabold text-5xl">{level}</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-white/10 p-6 rounded-[2rem] shadow-xl flex flex-col items-center text-center">
              <div className="p-3 bg-amber-500/20 text-amber-500 rounded-2xl mb-4 shadow-inner">
                <Flame className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Daily Streak</span>
              <span className="text-3xl font-extrabold text-white">{streak}</span>
            </div>
            
            <div className="bg-slate-900 border border-white/10 p-6 rounded-[2rem] shadow-xl flex flex-col items-center text-center">
              <div className="p-3 bg-teal-500/20 text-teal-400 rounded-2xl mb-4 shadow-inner">
                <Target className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Missions</span>
              <span className="text-3xl font-extrabold text-white">{completedMissions}</span>
            </div>

            <div className="bg-slate-900 border border-white/10 p-6 rounded-[2rem] shadow-xl flex flex-col items-center text-center">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl mb-4 shadow-inner">
                <BookOpen className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Phrases Learned</span>
              <span className="text-3xl font-extrabold text-white">{phrasesMastered}</span>
            </div>

            <div className="bg-slate-900 border border-white/10 p-6 rounded-[2rem] shadow-xl flex flex-col items-center text-center">
              <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl mb-4 shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Mistakes Fixed</span>
              <span className="text-3xl font-extrabold text-white">{mistakesImproved}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-white/10 p-6 rounded-[2rem] shadow-xl">
             <div className="flex items-center gap-3 mb-6">
                <AlertCircle className="w-6 h-6 text-orange-400" />
                <h3 className="font-bold text-xl text-white">Top Areas to Practice</h3>
             </div>
             
             {!profile?.mistakeMemory || profile.mistakeMemory.length === 0 ? (
               <p className="text-slate-400 font-medium">Keep practicing! We will track your mistakes here to help you improve.</p>
             ) : (
               <ul className="space-y-3">
                 {[...profile.mistakeMemory]
                   .sort((a, b) => b.count - a.count)
                   .slice(0, 3)
                   .map((mistake, i) => (
                     <li key={i} className="bg-slate-950/50 p-4 rounded-xl border border-white/5">
                        <span className="font-bold text-orange-300 block mb-1">{mistake.type}</span>
                        <span className="text-slate-400 text-sm italic">e.g., "{mistake.examples[0]}"</span>
                     </li>
                   ))}
               </ul>
             )}
          </div>
          <StreakTestConsole />
        </motion.div>
      </main>
    </div>
  );
}
