import { ArrowRight, Trophy, TrendingUp, AlertCircle, Target, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile, ReassessmentResult } from '../types';

interface ReassessmentResultViewProps {
  profile: UserProfile | null;
  result: ReassessmentResult | null;
  onContinue: () => void;
  isLoading: boolean;
}

export function ReassessmentResultView({ profile, result, onContinue, isLoading }: ReassessmentResultViewProps) {
  if (isLoading || !result) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Analyzing your progress...</h2>
        <p className="text-slate-400">Comparing with your previous assessment.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col py-12 px-4">
      <main className="max-w-3xl mx-auto w-full space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-500/20 text-indigo-400 rounded-full mb-4">
            <Trophy className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white">Estimated Learning Progress Check</h1>
          <p className="text-xl text-slate-400 max-w-xl mx-auto">
            You've completed 7 more practice sessions! Here's how you are improving.
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-emerald-950/40 border border-emerald-500/30 p-6 rounded-2xl">
            <h2 className="text-xl font-bold text-emerald-400 flex items-center gap-2 mb-4">
              <TrendingUp className="w-6 h-6" /> What Improved
            </h2>
            <ul className="space-y-3">
              {result.improvedAreas.map((area, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-sm font-bold">{i + 1}</span>
                  </div>
                  <span className="text-slate-200">{area}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-rose-950/40 border border-rose-500/30 p-6 rounded-2xl">
            <h2 className="text-xl font-bold text-rose-400 flex items-center gap-2 mb-4">
              <AlertCircle className="w-6 h-6" /> What Stayed Weak
            </h2>
            <ul className="space-y-3">
              {result.weakAreas.map((area, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-sm font-bold">{i + 1}</span>
                  </div>
                  <span className="text-slate-200">{area}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-950/40 border border-amber-500/30 p-6 rounded-2xl">
            <h2 className="text-xl font-bold text-amber-400 flex items-center gap-2 mb-4">
              <Target className="w-6 h-6" /> Focus For Next Week
            </h2>
            <p className="text-amber-50 text-lg leading-relaxed">{result.focusNextWeek}</p>
          </div>
          
          <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl">
            <h2 className="text-xl font-bold text-indigo-400 mb-4">Teacher's Note</h2>
            <p className="text-slate-300 leading-relaxed italic">"{result.feedback}"</p>
          </div>
        </div>

        <div className="flex justify-center pt-8">
          <button
            onClick={onContinue}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
          >
            Continue Learning
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
}
