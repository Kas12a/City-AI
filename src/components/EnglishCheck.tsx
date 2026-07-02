import { ArrowLeft, ArrowRight, Sparkles, Loader2, Mic, Square, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { AssessmentAnswers, UserProfile } from '../types';

interface EnglishCheckProps {
  profile: UserProfile;
  onComplete: (answers: AssessmentAnswers) => void;
  onBack: () => void;
}

const ALL_QUESTIONS = {
  speaking: {
    id: 'speaking',
    title: 'Speaking Test',
    prompt: 'Record yourself or type: Introduce yourself and explain why you want to improve your English.',
    type: 'recording'
  },
  listening: {
    id: 'listening',
    title: 'Listening Test',
    passage: 'Dialogue:\nJohn: "Hi Sarah, are we still meeting at 3 PM?"\nSarah: "I\'m actually running a bit late. Could we push it to 3:30 PM?"\nJohn: "Sure, no problem. Let\'s meet at the coffee shop near the station instead of the office."\nSarah: "Perfect, see you then!"',
    prompt: 'Read the dialogue above (or imagine listening to it). Please answer the following questions in one paragraph:\n1. Why did Sarah ask to change the time?\n2. What time are they meeting now?\n3. Where are they going to meet?',
    type: 'comprehension'
  },
  reading: {
    id: 'reading',
    title: 'Reading Test',
    passage: 'The global shift towards remote work has transformed how companies operate. While some employees enjoy the flexibility and lack of a commute, others struggle with isolation and separating work from personal life. Experts suggest that a hybrid model, combining both office and home working days, might offer the best balance.',
    prompt: 'Read the passage above. Please answer the following questions in one paragraph:\n1. What is one benefit of remote work mentioned in the text?\n2. What is one challenge of remote work?\n3. What solution do experts suggest?',
    type: 'comprehension'
  },
  writing: {
    id: 'writing',
    title: 'Writing Test',
    prompt: 'Please write three short texts:\n1. A quick message to a friend canceling dinner tonight.\n2. A formal email to your boss requesting two days of time off next week.\n3. A short paragraph (3-4 sentences) explaining your opinion on whether learning a new language is important today.',
    type: 'writing'
  }
};

export function EnglishCheck({ profile, onComplete, onBack }: EnglishCheckProps) {
  const selectedSkill = profile.skillToImprove?.toLowerCase();
  
  // Determine which tests to show
  let testsToShow: (keyof AssessmentAnswers)[] = [];
  if (selectedSkill === 'all') {
    testsToShow = ['speaking', 'listening', 'reading', 'writing'];
  } else if (selectedSkill && ALL_QUESTIONS[selectedSkill as keyof typeof ALL_QUESTIONS]) {
    testsToShow = [selectedSkill as keyof AssessmentAnswers];
  } else {
    // Fallback if empty
    testsToShow = ['speaking'];
  }

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswers>({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [interimResult, setInterimResult] = useState('');
  
  const recognitionRef = useRef<any>(null);

  const currentTestId = testsToShow[step];
  const currentQuestion = ALL_QUESTIONS[currentTestId as keyof typeof ALL_QUESTIONS];
  const currentAnswer = answers[currentTestId] || '';

  const setAnswer = (val: string) => {
    setAnswers(prev => ({ ...prev, [currentTestId]: val }));
  };

  useEffect(() => {
    // Reset recording state when step changes
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setInterimResult('');
    }
  }, [step]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      setInterimResult('');
    } else {
      setMicPermissionDenied(false);
      
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        if (!recognitionRef.current) {
          recognitionRef.current = new SpeechRecognition();
          recognitionRef.current.continuous = true;
          recognitionRef.current.interimResults = true;
          
          recognitionRef.current.onresult = (event: any) => {
            let finalStr = '';
            let interimStr = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) {
                finalStr += event.results[i][0].transcript;
              } else {
                interimStr += event.results[i][0].transcript;
              }
            }
            if (finalStr) {
               setAnswers(prev => {
                 const currentVal = prev[currentTestId] || '';
                 const newVal = currentVal ? currentVal + ' ' + finalStr : finalStr;
                 return { ...prev, [currentTestId]: newVal };
               });
            }
            setInterimResult(interimStr);
          };
          
          recognitionRef.current.onerror = (event: any) => {
            if (event.error === 'not-allowed') {
              setMicPermissionDenied(true);
            }
            setIsRecording(false);
            setInterimResult('');
          };
          
          recognitionRef.current.onend = () => {
            setIsRecording(false);
            setInterimResult('');
          };
        }
        
        try {
          recognitionRef.current.start();
          setIsRecording(true);
        } catch (err) {
          console.error("Speech recognition error:", err);
        }
      }
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleNext = () => {
    if (step < testsToShow.length - 1) {
      setStep((s) => s + 1);
    } else {
      setIsEvaluating(true);
      onComplete(answers);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else {
      onBack();
    }
  };

  if (isEvaluating) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-teal-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Analyzing your English...</h2>
        <p className="text-slate-400">Creating your personalized learning plan.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <header className="px-6 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="font-bold tracking-tight text-xl">FluentCity AI</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto w-full">
        <div className="w-full flex justify-between items-center mb-6 text-sm font-medium text-slate-400 px-2">
          <button 
            onClick={handleBack}
            className="flex items-center gap-1.5 hover:text-teal-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <span className="font-bold text-slate-300">
            {testsToShow.length > 1 ? `Test ${step + 1} of ${testsToShow.length}` : "Let's check your English."}
          </span>
        </div>

        <div className="w-full bg-slate-900 border border-white/10 text-white rounded-[2rem] p-6 md:p-10 shadow-2xl">
          <div className="w-full h-2 bg-slate-800 rounded-full mb-10 overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-teal-500 rounded-full shadow-[0_0_10px_rgba(20,184,166,0.5)]"
              initial={{ width: `${(step / testsToShow.length) * 100}%` }}
              animate={{ width: `${((step + 1) / testsToShow.length) * 100}%` }}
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
                  <h3 className="text-teal-400 font-bold uppercase tracking-wider text-sm mb-2">{currentQuestion.title}</h3>
                  {('passage' in currentQuestion) && (
                    <div className="bg-slate-800 p-6 rounded-xl mb-6 text-slate-200 border border-slate-700 whitespace-pre-wrap">
                      {currentQuestion.passage}
                    </div>
                  )}
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight whitespace-pre-wrap">{currentQuestion.prompt}</h2>
                </div>
                
                {currentTestId === 'speaking' && (
                  <div className="flex flex-col gap-4">
                    <button
                      onClick={toggleRecording}
                      className={`self-start flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-teal-400 border border-teal-500/30'}`}
                    >
                      {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                      {isRecording ? 'Stop Recording' : 'Start Recording'}
                    </button>
                    {micPermissionDenied && (
                      <div className="flex items-center gap-2 text-red-400 text-sm font-medium bg-red-950/30 p-3 rounded-lg border border-red-500/20">
                        <AlertCircle className="w-4 h-4" />
                        Microphone access is blocked. You can still type your answer.
                      </div>
                    )}
                    {interimResult && (
                      <p className="text-slate-400 italic">... {interimResult}</p>
                    )}
                  </div>
                )}
                
                <textarea
                  value={currentAnswer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={currentTestId === 'speaking' ? "Type or edit your spoken answer here..." : "Type your answer here..."}
                  className="w-full h-40 px-6 py-5 bg-slate-950/50 border-2 border-white/10 rounded-2xl text-lg font-medium text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500 focus:bg-slate-900 transition-all shadow-inner resize-none"
                  autoFocus
                />
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex justify-end">
            <button
              onClick={handleNext}
              disabled={currentAnswer.trim().length === 0}
              className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 px-8 py-4 rounded-xl font-bold text-lg transition-all focus:outline-none focus:ring-4 focus:ring-teal-500/30 shadow-lg"
            >
              {step === testsToShow.length - 1 ? 'Submit Answers' : 'Next'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
