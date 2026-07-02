import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { ReassessmentAnswers, UserProfile } from '../types';

interface ReassessmentProps {
  profile: UserProfile;
  onComplete: (answers: ReassessmentAnswers) => void;
  onBack: () => void;
}

const QUESTIONS = [
  {
    type: "Roleplay",
    text: "You are returning a broken kettle to a shop. What do you say to the assistant?"
  },
  {
    type: "Opinion Answer",
    text: "Do you think working from home is better than working in an office? Why?"
  },
  {
    type: "Correction Task",
    text: "Correct this sentence: 'I have went to the shop yesterday for buying milk.'"
  },
  {
    type: "Real-life Situation",
    text: "You need to ask your neighbor to turn down their music because it's too loud and you are trying to sleep. What do you say?"
  }
];

export function Reassessment({ profile, onComplete, onBack }: ReassessmentProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ReassessmentAnswers>({
    roleplay: '',
    opinion: '',
    correction: '',
    realLife: ''
  });

  const handleNext = () => {
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      onComplete(answers);
    }
  };

  const handleBackStep = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else {
      onBack();
    }
  };

  const currentAnswer = step === 0 ? answers.roleplay : step === 1 ? answers.opinion : step === 2 ? answers.correction : answers.realLife;
  
  const setAnswer = (val: string) => {
    if (step === 0) setAnswers(prev => ({ ...prev, roleplay: val }));
    else if (step === 1) setAnswers(prev => ({ ...prev, opinion: val }));
    else if (step === 2) setAnswers(prev => ({ ...prev, correction: val }));
    else setAnswers(prev => ({ ...prev, realLife: val }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <header className="px-6 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="font-bold tracking-tight text-xl">Weekly Progress Check</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto w-full">
        <div className="w-full flex justify-between items-center mb-6 text-sm font-medium text-slate-400 px-2">
          <button 
            onClick={handleBackStep}
            className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <span className="font-bold text-slate-300">Task {step + 1} of 4</span>
        </div>

        <div className="w-full bg-slate-900 border border-white/10 text-white rounded-[2rem] p-6 md:p-10 shadow-2xl">
          <div className="w-full h-2 bg-slate-800 rounded-full mb-10 overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
              initial={{ width: `${(step / 4) * 100}%` }}
              animate={{ width: `${((step + 1) / 4) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full min-h-[250px]"
            >
              <div className="space-y-8">
                <div>
                  <h3 className="text-indigo-400 font-bold uppercase tracking-wider text-sm mb-2">{QUESTIONS[step].type}</h3>
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">{QUESTIONS[step].text}</h2>
                </div>
                <textarea
                  value={currentAnswer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full h-40 px-6 py-5 bg-slate-950/50 border-2 border-white/10 rounded-2xl text-lg font-medium text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all shadow-inner resize-none"
                  autoFocus
                />
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex justify-end">
            <button
              onClick={handleNext}
              disabled={currentAnswer.trim().length === 0}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold text-lg transition-all focus:outline-none focus:ring-4 focus:ring-indigo-500/30 shadow-lg"
            >
              {step === 3 ? 'Submit Answers' : 'Next'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
