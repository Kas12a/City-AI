import {
  Play,
  Calendar,
  Target as TargetIcon,
  ArrowRight,
  Settings,
  Home,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { UserProfile, Scenario, ReviewItem } from "../types";
import { User } from "firebase/auth";
import { AuthUpgrade } from "./AuthUpgrade";

interface LearningPlanProps {
  profile: UserProfile | null;
  user: User | null;
  onBack: () => void;
  onStartPractice: (scenario: Scenario) => void;
  onViewProgress: () => void;
  onUpdateReview?: (reviewedItem: ReviewItem) => void;
}

import { getTeacherBrainDecisions } from "../lib/teacherBrain";
import { getLocalDateString } from "../lib/dateUtils";

export function LearningPlan({
  profile,
  user,
  onBack,
  onStartPractice,
  onViewProgress,
}: LearningPlanProps) {
  const completedMissions = profile?.completedMissions || 0;
  
  // Use Teacher Brain to get the next personalized mission
  const teacherBrain = getTeacherBrainDecisions(profile);
  const currentScenario = teacherBrain.nextMission;

  const tz = profile?.userTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const todayStr = getLocalDateString(tz, new Date());
  const hasPracticedToday = profile?.lastPracticeDate === todayStr;

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      {/* App Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/10 sticky top-0 bg-slate-950/80 backdrop-blur-md z-10 w-full">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold tracking-tight text-lg">FluentCity AI</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs bg-teal-500/10 text-teal-400 font-bold px-3 py-1.5 rounded-lg border border-teal-500/20 flex items-center gap-1">
            <Home className="w-3.5 h-3.5" /> Home
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center w-full max-w-md mx-auto space-y-8 p-6 text-center">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">
            {hasPracticedToday ? "Done for today!" : "Today's Practice"}
          </h1>
          <div className="flex items-center justify-center gap-2 text-slate-400 font-medium">
            <Calendar className="w-4 h-4" />
            Mission {completedMissions + 1}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-teal-500/30 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-emerald-400" />

          <div className="w-16 h-16 bg-teal-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-teal-500/30">
            <TargetIcon className="w-8 h-8 text-teal-400" />
          </div>

          <span className="text-teal-400 font-bold uppercase tracking-wider text-xs">
            {hasPracticedToday ? "Next Mission" : "Today's Practice"}
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-2 mb-3">
            {currentScenario.title}
          </h2>

          <p className="text-slate-400 font-medium text-base mb-6 leading-relaxed">
            {currentScenario.situation}
          </p>

          {hasPracticedToday && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col items-center gap-1">
              <span className="text-emerald-400 font-extrabold text-sm uppercase tracking-wider">
                ✓ Completed today
              </span>
              <span className="text-slate-300 text-xs font-medium">
                Come back tomorrow to continue your streak
              </span>
            </div>
          )}

          <div className="inline-flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-full text-sm font-bold text-slate-300 border border-white/5 mb-8">
            <Play className="w-4 h-4 text-teal-400" />
            Est. {currentScenario.timeMinutes} minutes
          </div>

          <button
            onClick={() => onStartPractice(currentScenario)}
            className="w-full inline-flex items-center justify-center gap-2 bg-teal-500 text-slate-950 hover:bg-teal-400 px-6 py-4 rounded-xl font-extrabold text-lg transition-all focus:outline-none focus:ring-4 focus:ring-teal-500/30 shadow-lg shadow-teal-500/20"
          >
            Start Practice
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onViewProgress}
            className="text-sm font-bold text-slate-400 hover:text-white transition-colors bg-slate-900 px-6 py-3 rounded-xl border border-white/5 hover:border-white/10 w-full sm:w-auto"
          >
            View Progress
          </button>
          <button
            onClick={onBack}
            className="text-sm font-bold text-slate-400 hover:text-white transition-colors bg-slate-900 px-6 py-3 rounded-xl border border-white/5 hover:border-white/10 flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Settings className="w-4 h-4" /> Change Goal
          </button>
        </div>

        <AuthUpgrade user={user} />
      </main>
    </div>
  );
}
