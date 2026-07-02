import { ArrowRight, Sparkles, MessageCircle, CheckCircle2, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onStart: () => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col selection:bg-teal-500/30">
      <header className="px-6 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="font-bold tracking-tight text-xl">FluentCity AI</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 py-12 md:py-20 max-w-6xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full flex flex-col items-center text-center space-y-12"
        >
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
              Speak English with <span className="text-teal-400">confidence.</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-400 font-medium">
              Practise real-life situations with your personal AI coach.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
            <div className="bg-slate-900/50 border border-white/10 p-8 rounded-[2rem] flex flex-col items-center text-center hover:bg-slate-900 transition-colors">
              <div className="w-14 h-14 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mb-6">
                <MessageCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Practise real conversations</h3>
              <p className="text-slate-400 font-medium">Chat about daily life, work, or study without any pressure.</p>
            </div>

            <div className="bg-slate-900/50 border border-white/10 p-8 rounded-[2rem] flex flex-col items-center text-center hover:bg-slate-900 transition-colors">
              <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Get instant corrections</h3>
              <p className="text-slate-400 font-medium">Learn from your mistakes immediately with helpful feedback.</p>
            </div>

            <div className="bg-slate-900/50 border border-white/10 p-8 rounded-[2rem] flex flex-col items-center text-center hover:bg-slate-900 transition-colors">
              <div className="w-14 h-14 bg-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center mb-6">
                <MapPin className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Learn English for your city</h3>
              <p className="text-slate-400 font-medium">Practise scenarios that matter where you actually live.</p>
            </div>
          </div>
          
          <div className="pt-4">
            <button 
              onClick={onStart}
              className="group inline-flex items-center gap-3 bg-teal-500 hover:bg-teal-400 text-slate-950 px-10 py-5 rounded-2xl text-xl font-bold transition-all focus:outline-none focus:ring-4 focus:ring-teal-500/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-500/20"
            >
              Start English Check
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
