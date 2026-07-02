import { 
  ArrowLeft, 
  ArrowRight, 
  Send, 
  User, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  Flag, 
  MessageCircle, 
  BookOpen, 
  Target, 
  Check, 
  Mic, 
  MicOff, 
  Volume2, 
  Keyboard, 
  CheckCircle,
  Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useRef, useEffect } from 'react';
import { Scenario, ChatMessage, UserProfile, ReviewItem, FeedbackRubric, RubricCategory, ReviewTask } from '../types';
import { TeacherBrainDecisions } from '../lib/teacherBrain';
import { LiveVoiceTutor } from './LiveVoiceTutor';

const ENCOURAGEMENTS = [
  "Great effort! 🌟",
  "Nice one! 👏",
  "Keep it up! 💪",
  "Good job! ✨",
  "You're doing great! 🚀"
];

interface MissionData {
  learningGoal: string;
  phrases: { phrase: string; explanation: string }[];
  shortExplanation: string;
  practiceTask: string;
  correctionTask: string;
  reviewTask: ReviewTask;
  openingMessage: string;
}

interface PracticeChatProps {
  scenario: Scenario;
  onBack: (
    reviews?: ReviewItem[],
    mistakes?: { type: string, example: string }[],
    confidence?: number,
    sessionData?: any,
    isCompleted?: boolean,
    startNext?: boolean,
    isDiscard?: boolean
  ) => void;
  profile: UserProfile;
  teacherBrain: TeacherBrainDecisions;
}

export function PracticeChat({ scenario, onBack, profile, teacherBrain }: PracticeChatProps) {
  const [phase, setPhase] = useState<'prep' | 'practice' | 'feedback'>('prep');
  const [practiceMode] = useState<string>('Coach me gently');
  const [missionData, setMissionData] = useState<MissionData | null>(null);
  const [confidenceScore, setConfidenceScore] = useState<number>(3);
  const [rubric, setRubric] = useState<FeedbackRubric | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Speaking Practice states
  const skill = profile.skillToImprove?.toLowerCase() || 'all';
  const isSpeakingMode = skill === 'speaking' || skill === 'all' || scenario.category?.toLowerCase() === 'speaking';
  const isListeningMode = skill === 'listening' || skill === 'all';
  const shouldUseTTS = isSpeakingMode || isListeningMode;
  
  const [isListening, setIsListening] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [useFallbackTyping, setUseFallbackTyping] = useState(false);
  const [repeatedSentenceSuccess, setRepeatedSentenceSuccess] = useState(false);
  const [isRepeatingListening, setIsRepeatingListening] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [voiceFallbackReason, setVoiceFallbackReason] = useState<string | null>(null);

  const handleVoiceFallback = (reason: string) => {
    setVoiceFallbackReason(reason);
    setUseFallbackTyping(true);
    
    let message = 'An unexpected voice error occurred. You can continue this practice by typing.';
    switch (reason) {
      case 'microphone_denied':
        message = 'Microphone access is blocked. You can continue this practice by typing.';
        break;
      case 'speech_recognition_unsupported':
        message = 'Voice input is not supported on this browser. You can continue by typing.';
        break;
      case 'voice_connection_failed':
        message = 'Voice mode is temporarily unavailable. You can continue this practice by typing.';
        break;
      case 'gemini_rate_limited':
        message = 'Voice services are currently busy. You can continue this practice by typing.';
        break;
      case 'network_error':
        message = 'Network connection lost. You can continue this practice by typing.';
        break;
      case 'unknown_voice_error':
        message = 'An unexpected voice error occurred. You can continue this practice by typing.';
        break;
    }
    setRecognitionError(message);
  };

  const recognitionRef = useRef<any>(null);
  const autoListenRef = useRef(true);

  // Initialize Speech Recognition
  useEffect(() => {
    if (!isSpeakingMode) return;
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      handleVoiceFallback('speech_recognition_unsupported');
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-GB';

    rec.onstart = () => {
      setIsListening(true);
      setRecognitionError(null);
    };

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        sendUserMessage(transcript);
      }
    };

    rec.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      if (event.error === 'not-allowed') {
        setRecognitionError('Microphone permission denied. Please allow microphone access or use typing fallback.');
      } else if (event.error === 'no-speech') {
        // Silent error, let user retry
      } else {
        setRecognitionError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSpeakingMode]);

  // Handle speaking aloud
  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    // Remove markdown / guidance brackets
    const cleanText = text.replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.includes('GB') || v.lang.includes('en-GB') || v.lang.includes('en'));
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = 0.95;
    
    utterance.onend = () => {
      if (isSpeakingMode && autoListenRef.current && phase === 'practice') {
        startListening();
      }
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (isLoading) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error('Failed to start speech recognition', e);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error('Failed to stop speech recognition', e);
      }
    }
  };

  const startRepeatListening = (targetSentence: string) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const repRec = new SpeechRecognition();
    repRec.continuous = false;
    repRec.interimResults = false;
    repRec.lang = 'en-GB';

    repRec.onstart = () => {
      setIsRepeatingListening(true);
      setRepeatedSentenceSuccess(false);
    };

    repRec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        const cleanTarget = targetSentence.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g,"").trim();
        const cleanUser = transcript.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g,"").trim();
        const words1 = cleanUser.split(' ');
        const words2 = cleanTarget.split(' ');
        const intersection = words1.filter(w => words2.includes(w));
        const similarity = intersection.length / Math.max(words1.length, words2.length);

        if (cleanUser === cleanTarget || cleanTarget.includes(cleanUser) || cleanUser.includes(cleanTarget) || similarity > 0.6) {
          setRepeatedSentenceSuccess(true);
        }
      }
    };

    repRec.onerror = () => {
      setIsRepeatingListening(false);
    };

    repRec.onend = () => {
      setIsRepeatingListening(false);
    };

    repRec.start();
  };

  useEffect(() => {
    async function prepareMission() {
      if (phase !== 'prep') return;
      try {
        const response = await fetch('/api/mission-prep', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scenario, profile, practiceMode, teacherBrain }),
        });
        const data = await response.json();
        setMissionData(data);
        setMessages([
          {
            id: 'initial',
            role: 'ai',
            content: data.openingMessage,
          }
        ]);
        setPhase('practice');
        if (shouldUseTTS && useFallbackTyping) {
          setTimeout(() => {
            speak(data.openingMessage);
          }, 600);
        }
      } catch (error) {
        console.error("Prep error", error);
        const fallbackOpening = "Hello! Let's start our practice. Are you ready?";
        setMissionData({
          learningGoal: scenario.title,
          phrases: [],
          shortExplanation: "Let's begin.",
          openingMessage: fallbackOpening
        } as any);
        setMessages([
          {
            id: 'initial',
            role: 'ai',
            content: fallbackOpening,
          }
        ]);
        setPhase('practice');
      }
    }
    prepareMission();
  }, [scenario, profile, phase, practiceMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, phase]);

  const handleFinishPractice = async (historyOverride?: ChatMessage[]) => {
    // Stop speaking and listening
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
    
    setPhase('feedback');
    try {
      const res = await fetch('/api/rubric', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history: historyOverride || messages,
          profile,
          scenario,
          confidence: confidenceScore
        }),
      });
      const data = await res.json();
      if (!data || Object.keys(data).length === 0) throw new Error("Empty rubric");
      setRubric(data);
    } catch (error) {
      console.error(error);
      setRubric({
        score: 75,
        improvements: ["Try practicing more often!"],
        sessionReflection: {
          confidenceLevel: 3,
          mistakes: [],
          feedback: "Great effort! There was an issue generating your detailed feedback, but your practice has been saved.",
          betterSentence: "I practiced English today.",
          masteredPhrases: [],
        },
      } as any);
    }
  };

  const sendUserMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const randomEncouragement = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      encouragement: randomEncouragement,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          scenario,
          history: messages.map(m => ({ role: m.role, content: m.content })),
          userInput: userMsg.content,
          profile,
          practiceMode,
          teacherBrain,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch response');
      const data = await response.json();
      
      setMessages((prev) => 
        prev.map(msg => 
          msg.id === userMsg.id 
            ? { ...msg, feedback: { corrected: data.corrected, natural: data.natural, mistakeType: data.mistakeType } }
            : msg
        )
      );

      const aiReplyMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: data.reply,
      };

      setMessages((prev) => [...prev, aiReplyMsg]);

      if (shouldUseTTS) {
        speak(data.reply);
      }
    } catch (error) {
      console.error(error);
      const aiErrorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: "Sorry, I'm having trouble connecting right now. Let's try again in a moment.",
      };
      setMessages((prev) => [...prev, aiErrorMsg]);
      if (shouldUseTTS) {
        speak(aiErrorMsg.content);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    await sendUserMessage(input);
  };

  const getSessionPayload = () => {
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + 1); // 1 day from now
    
    const newReviews: ReviewItem[] = [];

    // Save phrases
    if (missionData?.phrases) {
      missionData.phrases.forEach((p, i) => {
        newReviews.push({
          id: `phrase-${Date.now()}-${i}`,
          type: 'phrase',
          targetText: p.phrase,
          explanation: p.explanation,
          nextReviewDate: nextReviewDate.toISOString(),
          reviewStage: 0,
        });
      });
    }

    // Save mistakes
    const newMistakes: { type: string, example: string }[] = [];
    messages.filter(m => m.role === 'user' && m.feedback).forEach((m, i) => {
      newReviews.push({
        id: `mistake-${Date.now()}-${i}`,
        type: 'mistake',
        originalText: m.content,
        targetText: m.feedback!.natural || m.feedback!.corrected,
        explanation: 'More natural alternative from your practice.',
        nextReviewDate: nextReviewDate.toISOString(),
        reviewStage: 0,
      });

      if (m.feedback?.mistakeType && m.feedback.mistakeType !== 'None') {
        newMistakes.push({
          type: m.feedback.mistakeType,
          example: m.content
        });
      }
    });

    let finalReflection = rubric?.sessionReflection;
    if (finalReflection) {
      finalReflection = { ...finalReflection, confidenceLevel: confidenceScore };
    }

    const rubricScores: Record<string, number> = {};
    if (rubric) {
      Object.keys(rubric).forEach(key => {
        const val = rubric[key as keyof typeof rubric];
        if (val && typeof val === 'object' && 'score' in val) {
          rubricScores[key] = (val as any).score;
        }
      });
    }

    const sessionData: any = {
      skill: scenario.category || 'speaking',
      scenarioId: scenario.id,
      city: profile.city || '',
      goal: profile.mainGoal || '',
      userTranscript: messages.filter(m => m.role === 'user').map(m => m.content).join('\n'),
      aiFeedback: rubric?.improvements?.map(i => i.natural).join('\n') || '',
      completed: false,
      durationMinutes: Math.min(messages.filter(m => m.role === 'user').length, scenario.timeMinutes || 5),
      score: confidenceScore * 20, // Convert 1-5 to 1-100
      reflection: finalReflection,
      rubricScores: rubricScores,
      fallbackReason: voiceFallbackReason
    };

    return { newReviews, newMistakes, sessionData };
  };

  const handleComplete = (startNext: boolean = false) => {
    const { newReviews, newMistakes, sessionData } = getSessionPayload();
    sessionData.completed = true;
    sessionData.durationMinutes = scenario.timeMinutes || 5;
    
    onBack(newReviews, newMistakes, confidenceScore, sessionData, true, startNext, false);
  };

  const handleExitPrompt = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setShowExitModal(true);
  };

  const handleSaveAndExit = () => {
    const { newReviews, newMistakes, sessionData } = getSessionPayload();
    onBack(newReviews, newMistakes, confidenceScore, sessionData, false, false, false);
  };

  const handleDiscardAndExit = () => {
    onBack(undefined, undefined, undefined, undefined, false, false, true);
  };

  if (phase === 'prep') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col">
        <header className="px-4 md:px-6 py-4 flex items-center justify-between max-w-4xl mx-auto w-full bg-slate-950/80 border-b border-white/10">
          <button 
            onClick={() => onBack(undefined, undefined, undefined, undefined, false, false, true)}
            className="text-slate-400 hover:text-white transition-colors px-3 py-2 -ml-2 rounded-xl hover:bg-slate-800 flex items-center gap-2 font-bold text-sm"
          >
            <Home className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-teal-400 mb-2" />
          <h2 className="text-2xl font-bold">Setting up your practice...</h2>
          <p className="text-slate-400 text-sm max-w-xs">
            Preparing your AI roleplay scenario. This will only take a moment.
          </p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (phase === 'feedback' && shouldUseTTS && rubric) {
       const summary = rubric.sessionReflection?.feedback || "Great job! Let's keep practicing.";
       const utterance = new SpeechSynthesisUtterance(summary);
       utterance.lang = 'en-GB';
       const voices = window.speechSynthesis.getVoices();
       const voice = voices.find(v => v.lang.includes('GB') || v.lang.includes('en-GB') || v.lang.includes('en'));
       if (voice) utterance.voice = voice;
       window.speechSynthesis.speak(utterance);
    }
  }, [phase, isSpeakingMode, rubric]);

  // --- RENDERING FEEDBACK ---
  if (phase === 'feedback') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col">
        {/* Header */}
        <header className="px-4 md:px-6 py-4 flex items-center justify-between max-w-2xl mx-auto w-full bg-slate-950 border-b border-white/10 sticky top-0 z-20">
          <button 
            onClick={() => handleComplete(false)}
            className="text-slate-400 hover:text-white transition-colors px-3 py-2 -ml-2 rounded-xl hover:bg-slate-800 flex items-center gap-2 font-bold text-sm"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="font-bold text-sm text-slate-400">Feedback</span>
        </header>

        <div className="flex-1 p-6 md:p-12 max-w-2xl mx-auto w-full space-y-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-teal-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-teal-400" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">Practice Complete!</h1>
            <p className="text-slate-400">Great effort today.</p>
          </div>

          {!rubric ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-400" />
              <p>Analyzing your session...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Feedback Block */}
              {rubric.sessionReflection && (
                <div className="bg-slate-900 border border-white/10 p-6 rounded-3xl space-y-6 shadow-xl">
                  
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-amber-400" /> Teacher's Note
                    </h3>
                    <p className="text-slate-200 text-lg leading-relaxed">{rubric.sessionReflection.feedback}</p>
                  </div>

                  {rubric.sessionReflection.betterSentence && rubric.sessionReflection.betterSentence !== 'N/A' && (
                    <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-2xl">
                      <p className="text-emerald-400 text-xs font-bold mb-1 uppercase tracking-wider flex items-center gap-1">
                        <Volume2 className="w-3.5 h-3.5" /> Better Sentence
                      </p>
                      <p className="text-emerald-50 text-lg font-semibold mb-2">"{rubric.sessionReflection.betterSentence}"</p>
                      {shouldUseTTS && (
                        <button 
                          onClick={() => speak(rubric.sessionReflection.betterSentence)}
                          className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 mt-2"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Listen
                        </button>
                      )}
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-2">
                      <ArrowRight className="w-4 h-4 text-teal-400" /> Next Step
                    </h3>
                    <p className="text-slate-300">{rubric.sessionReflection.nextStep}</p>
                  </div>

                </div>
              )}
            </div>
          )}

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleComplete(false)}
              disabled={!rubric}
              className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white border border-white/10 font-bold py-4 rounded-2xl text-base transition-colors flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" /> Back to Home
            </button>
            <button
              onClick={() => handleComplete(true)}
              disabled={!rubric}
              className="w-full bg-teal-500 hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold py-4 rounded-2xl text-base transition-colors flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20"
            >
              Next Practice <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Speaking turns count
  const userMessagesCount = messages.filter(m => m.role === 'user').length;

  if (phase === 'practice' && isSpeakingMode && !useFallbackTyping) {
    return (
      <LiveVoiceTutor
        scenario={scenario}
        profile={profile}
        teacherBrain={teacherBrain}
        onFinish={(collectedMessages) => {
          setMessages(collectedMessages);
          handleFinishPractice(collectedMessages);
        }}
        onBack={handleExitPrompt}
        onFallbackRequired={handleVoiceFallback}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <header className="px-4 md:px-6 py-4 flex items-center justify-between max-w-4xl mx-auto w-full bg-slate-950/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-20">
        <div className="flex items-center gap-3 md:gap-4">
          <button 
            onClick={handleExitPrompt}
            className="text-slate-400 hover:text-white transition-colors px-3 py-2 -ml-2 rounded-xl hover:bg-slate-800 flex items-center gap-2 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Exit Practice</span>
          </button>
          <div>
            <h1 className="font-bold tracking-tight text-base md:text-lg hidden sm:block">{scenario.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExitPrompt}
            className="text-slate-400 hover:text-white transition-colors px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-1.5 font-bold text-sm"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
          <button
            onClick={handleFinishPractice}
            className="flex-shrink-0 inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors border border-white/10"
          >
            <Flag className="w-4 h-4" />
            <span>Finish</span>
          </button>
        </div>
      </header>

      {showExitModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-white/10 p-6 md:p-8 rounded-[2.5rem] max-w-md w-full space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-indigo-500" />
            
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-extrabold tracking-tight text-white">Exit Practice Session?</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                You are currently practicing: <span className="font-semibold text-teal-400">"{scenario.title}"</span>. Would you like to save your progress so far, or discard this session's history?
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleSaveAndExit}
                className="w-full py-3.5 px-6 rounded-xl font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-teal-500/10"
              >
                Save Progress & Exit
              </button>
              
              <button
                onClick={handleDiscardAndExit}
                className="w-full py-3.5 px-6 rounded-xl font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors border border-rose-500/25 flex items-center justify-center gap-2"
              >
                Discard & Exit
              </button>
              
              <button
                onClick={() => setShowExitModal(false)}
                className="w-full py-3.5 px-6 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors flex items-center justify-center gap-2"
              >
                Keep Practicing
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Speaking Intro Alert */}
          {isSpeakingMode && userMessagesCount === 0 && (
            <div className="bg-indigo-500/10 border border-indigo-500/20 p-5 rounded-2xl flex items-start gap-4 text-indigo-300">
              <Sparkles className="w-6 h-6 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-indigo-200">Interactive Speaking Session</p>
                <p className="text-xs text-indigo-400/95 mt-1 leading-relaxed">
                  Your AI coach started the roleplay aloud! Tap the microphone button at the bottom and speak your reply. Try to converse for at least 3 to 5 turns.
                </p>
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`flex w-full max-w-[90%] md:max-w-[80%] gap-3 md:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shadow-lg ${msg.role === 'user' ? 'bg-teal-500 text-slate-950 shadow-teal-500/20' : 'bg-indigo-500 text-white shadow-indigo-500/20'}`}>
                  {msg.role === 'user' ? <User className="w-5 h-5 md:w-6 md:h-6" /> : <Sparkles className="w-5 h-5 md:w-6 md:h-6" />}
                </div>
                
                <div className="flex flex-col gap-2 w-full">
                  <div className={`px-5 py-4 md:px-6 md:py-4 rounded-[2rem] ${msg.role === 'user' ? 'bg-teal-500 text-slate-950 rounded-tr-md font-medium shadow-lg shadow-teal-500/10' : 'bg-slate-800 border border-white/10 text-white rounded-tl-md shadow-xl text-lg'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.role === 'ai' && shouldUseTTS && (
                      <button 
                        onClick={() => speak(msg.content)}
                        className="mt-2 text-xs bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Speak
                      </button>
                    )}
                  </div>
                  
                  {msg.feedback && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-2 space-y-3 text-sm"
                    >
                      {msg.encouragement && (
                         <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 font-bold px-4 py-2 rounded-full text-xs">
                           {msg.encouragement}
                         </div>
                      )}
                      <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-[1.5rem] shadow-inner">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold mb-2">
                          <MessageCircle className="w-4 h-4" /> Try it like this next time:
                        </div>
                        <p className="text-emerald-50 font-medium text-base">{msg.feedback.natural || msg.feedback.corrected}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex items-start gap-3 md:gap-4">
              <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-xl shadow-indigo-500/20">
                <Sparkles className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div className="px-6 py-4 rounded-3xl bg-slate-800 border border-white/10 rounded-tl-md shadow-xl flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                <span className="text-slate-300 font-bold">Coach is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {isSpeakingMode ? (
        <footer className="bg-slate-950/90 backdrop-blur-md border-t border-white/10 p-4 md:p-6 sticky bottom-0 z-20">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-4">
            <div className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Speaking Practice Mode</span>
              <span className="text-teal-400">Spoken Turns: {userMessagesCount} / 5</span>
            </div>

            {recognitionError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-2 rounded-xl text-center w-full">
                {recognitionError}
              </div>
            )}

            {!useFallbackTyping ? (
              <div className="w-full flex flex-col items-center gap-4 py-2">
                <div className="relative flex items-center justify-center">
                  <AnimatePresence>
                    {isListening && (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0.5 }}
                        animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="absolute w-24 h-24 bg-teal-500/20 rounded-full"
                      />
                    )}
                  </AnimatePresence>

                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={isLoading}
                    className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                      isListening
                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                        : 'bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20'
                    } disabled:opacity-50`}
                  >
                    <Mic className="w-8 h-8" />
                  </button>
                </div>

                <div className="text-center">
                  <p className={`font-extrabold text-base ${isListening ? 'text-teal-400 animate-pulse' : 'text-slate-300'}`}>
                    {isListening ? 'Listening... Speak now!' : 'Tap the microphone to respond'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    AI will reply naturally after you finish talking
                  </p>
                </div>

                <div className="flex items-center gap-4 mt-2">
                  <button
                    onClick={() => setUseFallbackTyping(true)}
                    className="text-slate-400 hover:text-white transition-colors text-xs font-bold flex items-center gap-2 bg-slate-900 border border-white/5 px-4 py-2 rounded-xl"
                  >
                    <Keyboard className="w-4 h-4" /> Type fallback
                  </button>

                  {userMessagesCount >= 3 && (
                    <button
                      onClick={handleFinishPractice}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                    >
                      <CheckCircle className="w-4 h-4" /> Finish & Feedback
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type your spoken reply here..."
                    className="flex-1 px-6 py-4 bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-inner font-medium text-base md:text-lg"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="flex-shrink-0 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-slate-950 w-[60px] h-[60px] rounded-2xl flex items-center justify-center transition-all focus:outline-none focus:ring-4 focus:ring-teal-500/30 shadow-lg shadow-teal-500/20"
                  >
                    <Send className="w-6 h-6 -ml-1" />
                  </button>
                </div>

                <div className="flex justify-between items-center mt-3">
                  <button
                    onClick={() => setUseFallbackTyping(false)}
                    className="text-slate-400 hover:text-white transition-colors text-xs font-bold flex items-center gap-2 bg-slate-900 border border-white/5 px-4 py-2 rounded-xl"
                  >
                    <Mic className="w-4 h-4 text-teal-400" /> Switch to Voice
                  </button>

                  {userMessagesCount >= 3 && (
                    <button
                      onClick={handleFinishPractice}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                    >
                      <CheckCircle className="w-4 h-4" /> Finish & Feedback
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </footer>
      ) : (
        <footer className="bg-slate-950/90 backdrop-blur-md border-t border-white/10 p-4 md:p-6 sticky bottom-0 z-20">
          <div className="max-w-3xl mx-auto flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your reply here..."
              className="flex-1 px-6 py-4 bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-inner font-medium text-base md:text-lg"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-slate-950 w-[60px] h-[60px] rounded-2xl flex items-center justify-center transition-all focus:outline-none focus:ring-4 focus:ring-teal-500/30 shadow-lg shadow-teal-500/20"
            >
              <Send className="w-6 h-6 -ml-1" />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
