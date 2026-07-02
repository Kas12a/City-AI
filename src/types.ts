export interface ReviewItem {
  id: string;
  type: "phrase" | "mistake";
  originalText?: string;
  targetText: string;
  explanation: string;
  nextReviewDate: string;
  reviewStage: number; // 0=1 day, 1=3 days, 2=7 days, 3=14 days, 4=done
}

export interface ReviewTask {
  type:
    "fill_gap" | "rewrite" | "new_sentence" | "roleplay" | "multiple_choice";
  question: string;
  options?: string[];
  correctAnswer?: string;
}

export interface MistakeMemory {
  type: string;
  count: number;
  examples: string[];
}

export interface SessionReflection {
  practised: string;
  mainStrength: string;
  mainWeakness: string;
  repeatedMistake: string;
  confidenceLevel: number;
  taskDifficulty: "too easy" | "suitable" | "too hard";
  whatToReviewNext: string;
  nextMission: string;
  feedback: string;
  betterSentence: string;
  nextStep: string;
}

export interface UserProfile {
  targetLanguage?: string;
  country?: string;
  englishPreference?: string;
  city: string;
  skillToImprove: string;
  mainGoal: string;
  practiceMinutes: number | null;
  streak?: number;
  totalMinutes?: number;
  completedMissions?: number;
  level?: string;
  levels?: {
    speaking?: string;
    listening?: string;
    reading?: string;
    writing?: string;
  };
  previousLevel?: string;
  weaknesses?: string[];
  strengths?: string[];
  commonMistakes?: string[];
  preferredStyle?:
    "quick practice" | "roleplay" | "correction-focused" | "challenge mode";
  reviews?: ReviewItem[];
  mistakeMemory?: MistakeMemory[];
  scores?: {
    speaking?: number[];
    listening?: number[];
    reading?: number[];
    writing?: number[];
    fluency?: number[];
    grammar?: number[];
    vocabulary?: number[];
    naturalness?: number[];
    task_completion?: number[];
  };
  lastConfidence?: number;
  lastMistakesCount?: number;
  lastPracticeDate?: string;
  userTimezone?: string;
  language?: string;
  selectedSkills?: string[];
  estimatedLevelPerSkill?: Record<string, string>;
  confidenceLevel?: number;
  repeatedMistakes?: string[];
  masteredPhrases?: string[];
  weakSituations?: string[];
  strongSituations?: string[];
  preferredPracticeMode?: string;
  averageSessionLength?: number;
  lastCompletedMissionId?: string;
  nextRecommendedMissionId?: string;
  sessionReflections?: SessionReflection[];
}

export interface AssessmentAnswers {
  speaking?: string;
  listening?: string;
  reading?: string;
  writing?: string;
}

export interface ReassessmentAnswers {
  roleplay: string;
  opinion: string;
  correction: string;
  realLife: string;
}

export interface ReassessmentResult {
  improvedAreas: string[];
  weakAreas: string[];
  focusNextWeek: string;
  feedback: string;
}

export interface RubricCategory {
  score: number;
  explanation: string;
  correction: string;
  naturalVersion: string;
  practiceNext: string;
}

export interface Improvement {
  original: string;
  corrected: string;
  natural: string;
  mistakeType: string;
  score: number;
}

export interface FeedbackRubric {
  // common
  taskCompletion?: RubricCategory;
  grammar?: RubricCategory;
  vocabulary?: RubricCategory;
  
  // speaking
  fluency?: RubricCategory;
  naturalness?: RubricCategory;
  formalityMatch?: RubricCategory;
  clarity?: RubricCategory;
  
  // writing
  coherence?: RubricCategory;
  spelling?: RubricCategory;
  
  // listening/reading
  comprehension?: RubricCategory;
  accuracy?: RubricCategory;
  detailRecognition?: RubricCategory;
  inference?: RubricCategory;
  vocabularyInContext?: RubricCategory;

  improvements: Improvement[];
  sessionReflection?: SessionReflection;
}

export interface Scenario {
  id?: string;
  day: number;
  title: string;
  situation: string;
  goal: string;
  category?: string;
  skill?: string;
  difficulty?: "Easy" | "Medium" | "Challenge";
  timeMinutes?: number;
  iconName?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  content: string;
  feedback?: {
    corrected: string;
    natural: string;
    mistakeType?: string;
  };
  encouragement?: string;
}

export interface LondonCategory {
  id: string;
  title: string;
  beginnerScenarios: string[];
  intermediateScenarios: string[];
  advancedScenarios: string[];
  usefulPhrases: string[];
  commonMistakes: string[];
  localExpressions: string[];
}
