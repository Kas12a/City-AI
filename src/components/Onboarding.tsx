import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  onBack: () => void;
}

const LANGUAGES = ['English'];
const COUNTRIES: Record<string, string[]> = {
  'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Edinburgh'],
  'United States': ['New York', 'Los Angeles', 'Chicago'],
  'Canada': ['Toronto', 'Vancouver'],
  'Australia': ['Sydney', 'Melbourne'],
  'Ireland': ['Dublin']
};
const ENGLISH_PREFERENCES = ['British English', 'American English', 'Canadian English', 'Australian English', 'Irish English'];
const SKILLS = ['Speaking', 'Listening', 'Reading', 'Writing', 'All'];
const GOALS = ['Daily life', 'Work', 'Study', 'Job interview', 'Social confidence'];
const MINUTES = [10, 20, 30, 45, 60];

export function Onboarding({ onComplete, onBack }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>({
    targetLanguage: '',
    country: '',
    city: '',
    englishPreference: '',
    skillToImprove: '',
    mainGoal: '',
    practiceMinutes: null,
    preferredStyle: undefined,
    language: 'English',
    selectedSkills: [],
    estimatedLevelPerSkill: {},
    confidenceLevel: 0,
    repeatedMistakes: [],
    masteredPhrases: [],
    weakSituations: [],
    strongSituations: [],
    preferredPracticeMode: '',
    averageSessionLength: 0,
  });

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      const newSelectedSkills = updates.skillToImprove ? [updates.skillToImprove] : prev.selectedSkills;
      const newPreferredPracticeMode = updates.preferredStyle ? updates.preferredStyle : prev.preferredPracticeMode;

      return {
        ...prev,
        ...updates,
        selectedSkills: newSelectedSkills,
        preferredPracticeMode: newPreferredPracticeMode,
      };
    });
  };

  const handleNext = () => {
    if (step < 7) {
      setStep((s) => s + 1);
    } else {
      onComplete(profile);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else {
      onBack();
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 0:
        return profile.targetLanguage !== '';
      case 1:
        return profile.country !== '';
      case 2:
        return profile.city !== '';
      case 3:
        return profile.englishPreference !== '';
      case 4:
        return profile.skillToImprove !== '';
      case 5:
        return profile.mainGoal !== '';
      case 6:
        return profile.practiceMinutes !== null;
      case 7:
        return profile.preferredStyle !== undefined;
      default:
        return false;
    }
  };

  const handleSelectLanguage = (lang: string) => {
    updateProfile({ targetLanguage: lang });
    setTimeout(handleNext, 400);
  };

  const handleSelectCountry = (country: string) => {
    updateProfile({ country, city: '' });
    setTimeout(handleNext, 400);
  };

  const handleSelectCity = (city: string) => {
    updateProfile({ city });
    setTimeout(handleNext, 400);
  };

  const handleSelectEnglishPreference = (pref: string) => {
    updateProfile({ englishPreference: pref });
    setTimeout(handleNext, 400);
  };

  const handleSelectSkill = (skill: string) => {
    updateProfile({ skillToImprove: skill });
    setTimeout(handleNext, 400);
  };

  const handleSelectGoal = (goal: string) => {
    updateProfile({ mainGoal: goal });
    setTimeout(handleNext, 400);
  };

  const handleSelectMinutes = (mins: number) => {
    updateProfile({ practiceMinutes: mins });
    setTimeout(handleNext, 400);
  };

  const handleSelectStyle = (style: UserProfile['preferredStyle']) => {
    updateProfile({ preferredStyle: style });
    setTimeout(() => {
      onComplete({ ...profile, preferredStyle: style });
    }, 400);
  };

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
        <div className="w-full flex justify-between items-center mb-6 text-sm font-bold text-slate-400 px-2">
          <button 
            onClick={handleBack}
            className="flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <span className="bg-slate-800 text-teal-400 px-3 py-1 rounded-full border border-white/10">
              Step {step + 1} of 8
            </span>
          </div>
        </div>

        <div className="w-full bg-slate-900 border border-white/10 text-white rounded-[2rem] p-6 md:p-10 shadow-2xl">
          <div className="w-full h-2 bg-slate-800 rounded-full mb-10 overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-teal-500 rounded-full shadow-[0_0_10px_rgba(20,184,166,0.5)]"
              initial={{ width: `${(step / 8) * 100}%` }}
              animate={{ width: `${((step + 1) / 8) * 100}%` }}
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
              className="w-full min-h-[300px]"
            >
              {step === 0 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">What language do you want to learn?</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        onClick={() => handleSelectLanguage(lang)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group flex justify-between items-center ${
                          profile.targetLanguage === lang
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-lg">{lang}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          profile.targetLanguage === lang 
                            ? 'border-teal-500 bg-teal-500 text-slate-900' 
                            : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                        }`}>
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">Which country?</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {Object.keys(COUNTRIES).map((country) => (
                      <button
                        key={country}
                        onClick={() => handleSelectCountry(country)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group flex justify-between items-center ${
                          profile.country === country
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-lg">{country}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          profile.country === country 
                            ? 'border-teal-500 bg-teal-500 text-slate-900' 
                            : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                        }`}>
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">Which city?</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {profile.country && COUNTRIES[profile.country]?.map((city) => (
                      <button
                        key={city}
                        onClick={() => handleSelectCity(city)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group flex justify-between items-center ${
                          profile.city === city
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-lg">{city}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          profile.city === city 
                            ? 'border-teal-500 bg-teal-500 text-slate-900' 
                            : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                        }`}>
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">English preference?</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {ENGLISH_PREFERENCES.map((pref) => (
                      <button
                        key={pref}
                        onClick={() => handleSelectEnglishPreference(pref)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group flex justify-between items-center ${
                          profile.englishPreference === pref
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-lg">{pref}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          profile.englishPreference === pref 
                            ? 'border-teal-500 bg-teal-500 text-slate-900' 
                            : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                        }`}>
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">What do you want to improve?</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SKILLS.map((skill) => (
                      <button
                        key={skill}
                        onClick={() => handleSelectSkill(skill)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group ${
                          profile.skillToImprove === skill
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        } ${skill === 'All' ? 'sm:col-span-2' : ''}`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-lg">{skill}</span>
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            profile.skillToImprove === skill 
                              ? 'border-teal-500 bg-teal-500 text-slate-900' 
                              : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                          }`}>
                            <Check className="w-4 h-4" />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">What is your main goal?</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {GOALS.map((goal) => (
                      <button
                        key={goal}
                        onClick={() => handleSelectGoal(goal)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group flex justify-between items-center ${
                          profile.mainGoal === goal
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-lg">{goal}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          profile.mainGoal === goal 
                            ? 'border-teal-500 bg-teal-500 text-slate-900' 
                            : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                        }`}>
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">How many minutes can you practise per day?</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {MINUTES.map((mins) => (
                      <button
                        key={mins}
                        onClick={() => handleSelectMinutes(mins)}
                        className={`px-4 py-8 rounded-2xl border-2 text-center transition-all group flex flex-col items-center justify-center gap-1 ${
                          profile.practiceMinutes === mins
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="text-4xl font-extrabold">{mins}</span>
                        <span className="text-base font-medium text-slate-500 group-hover:text-slate-400">min</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-extrabold tracking-tight">How do you prefer to practise?</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(['quick practice', 'roleplay', 'correction-focused', 'challenge mode'] as const).map((style) => (
                      <button
                        key={style}
                        onClick={() => handleSelectStyle(style)}
                        className={`px-6 py-5 rounded-2xl border-2 text-left transition-all group flex justify-between items-center ${
                          profile.preferredStyle === style
                            ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                            : 'border-white/10 bg-slate-950/50 hover:border-white/20 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="font-bold text-lg capitalize">{style.replace('-', ' ')}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          profile.preferredStyle === style 
                            ? 'border-teal-500 bg-teal-500 text-slate-900' 
                            : 'border-slate-600 group-hover:border-slate-500 text-transparent'
                        }`}>
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}


