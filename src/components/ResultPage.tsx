import { RefreshCcw, ArrowRight, Sparkles, CheckCircle2, MessageCircle, AlertTriangle, BookOpen, Target, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';

interface ResultPageProps {
  profile: UserProfile | null;
  onRestart: () => void;
  onViewPlan: () => void;
}

export function ResultPage({ profile, onRestart, onViewPlan }: ResultPageProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full border-b border-white/10 sticky top-0 bg-slate-950/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="font-bold tracking-tight text-xl">FluentCity AI</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-8 max-w-4xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full space-y-8"
        >
          <div className="text-center space-y-3">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Your plan is ready. 🌟
            </h1>
            <p className="text-slate-400 text-lg font-medium">
              Let's look at your results.
            </p>
          </div>

          <div className="bg-slate-900 border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" />
              Your Skill Levels
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {profile?.levels?.speaking && (
                <div className="bg-slate-950/50 p-4 rounded-2xl border border-white/5 text-center">
                  <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Speaking</div>
                  <div className="text-4xl font-extrabold text-teal-400">{profile.levels.speaking}</div>
                </div>
              )}
              {profile?.levels?.listening && (
                <div className="bg-slate-950/50 p-4 rounded-2xl border border-white/5 text-center">
                  <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Listening</div>
                  <div className="text-4xl font-extrabold text-indigo-400">{profile.levels.listening}</div>
                </div>
              )}
              {profile?.levels?.reading && (
                <div className="bg-slate-950/50 p-4 rounded-2xl border border-white/5 text-center">
                  <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Reading</div>
                  <div className="text-4xl font-extrabold text-emerald-400">{profile.levels.reading}</div>
                </div>
              )}
              {profile?.levels?.writing && (
                <div className="bg-slate-950/50 p-4 rounded-2xl border border-white/5 text-center">
                  <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Writing</div>
                  <div className="text-4xl font-extrabold text-rose-400">{profile.levels.writing}</div>
                </div>
              )}
            </div>
            {profile?.level && (
              <div className="mt-6 text-center">
                <span className="text-slate-400 text-sm uppercase tracking-wider font-bold">Overall Level: </span>
                <span className="text-xl font-bold text-white">{profile.level}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-emerald-950/30 border border-emerald-500/20 p-6 md:p-8 rounded-[2rem] shadow-inner flex flex-col">
              <div className="flex items-center gap-3 text-emerald-400 font-bold mb-4 text-lg">
                <CheckCircle2 className="w-6 h-6" /> Your Strengths
              </div>
              <ul className="text-emerald-50 font-medium text-lg leading-relaxed flex-1 list-disc pl-5">
                {profile?.strengths?.map((str, i) => <li key={i} className="mb-2">{str}</li>) || <li>Good effort!</li>}
              </ul>
            </div>

            <div className="bg-rose-950/30 border border-rose-500/20 p-6 md:p-8 rounded-[2rem] shadow-inner flex flex-col">
              <div className="flex items-center gap-3 text-rose-400 font-bold mb-4 text-lg">
                <AlertTriangle className="w-6 h-6" /> Areas to Improve
              </div>
              <ul className="text-rose-50 font-medium text-lg leading-relaxed flex-1 list-disc pl-5">
                {profile?.weaknesses?.map((weak, i) => <li key={i} className="mb-2">{weak}</li>) || <li>Keep practicing!</li>}
              </ul>
            </div>
          </div>

          <div className="bg-amber-950/30 border border-amber-500/20 p-6 md:p-8 rounded-[2rem] shadow-xl">
            <div className="flex items-center gap-3 text-amber-400 font-bold mb-4 text-lg">
              <BookOpen className="w-6 h-6" /> Common Mistakes Noticed
            </div>
            <ul className="text-amber-50 font-medium text-lg leading-relaxed flex-1 list-disc pl-5">
               {profile?.commonMistakes?.map((mistake, i) => <li key={i} className="mb-2">{mistake}</li>) || <li>Minor errors.</li>}
            </ul>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={onViewPlan}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-teal-500 hover:bg-teal-400 text-slate-950 px-10 py-5 rounded-2xl text-xl font-bold transition-all focus:outline-none focus:ring-4 focus:ring-teal-500/30 shadow-lg shadow-teal-500/20"
            >
              See My Plan
              <ArrowRight className="w-6 h-6" />
            </button>
            <button 
              onClick={onRestart}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 border border-white/10 text-white px-8 py-5 rounded-2xl text-lg font-bold transition-all focus:outline-none focus:ring-4 focus:ring-slate-700"
            >
              <RefreshCcw className="w-5 h-5" />
              Retake Check
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
