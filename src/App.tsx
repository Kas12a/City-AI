import { useState, useEffect } from "react";
import { onAuthStateChanged, signInAnonymously, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import {
  createUserProfile,
  updateUserProfile,
  setSkillLevel,
  addPracticeSession,
  addMistake,
  addReviewItem,
  setProgressSnapshot,
  setAppSettings,
} from "./lib/db";
import { LandingPage } from "./components/LandingPage";
import { Onboarding } from "./components/Onboarding";
import { EnglishCheck } from "./components/EnglishCheck";
import { ResultPage } from "./components/ResultPage";
import { LearningPlan } from "./components/LearningPlan";
import { PracticeChat } from "./components/PracticeChat";
import { ProgressScreen } from "./components/ProgressScreen";
import { Reassessment } from "./components/Reassessment";
import { ReassessmentResultView } from "./components/ReassessmentResultView";
import {
  UserProfile,
  AssessmentAnswers,
  Scenario,
  ReviewItem,
  ReassessmentAnswers,
  ReassessmentResult,
} from "./types";
import { getTeacherBrainDecisions } from "./lib/teacherBrain";
import { Loader2 } from "lucide-react";
import { getLocalDateString } from "./lib/dateUtils";

export default function App() {
  const [view, setView] = useState<
    | "landing"
    | "onboarding"
    | "assessment"
    | "result"
    | "plan"
    | "practice"
    | "progress"
    | "reassessment"
    | "reassessment_result"
  >("landing");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [answers, setAnswers] = useState<AssessmentAnswers | null>(null);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [reassessmentResult, setReassessmentResult] =
    useState<ReassessmentResult | null>(null);
  const [isLoadingReassessment, setIsLoadingReassessment] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const docRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            if (!data.userTimezone) {
              data.userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
              await createUserProfile(firebaseUser.uid, data);
            }
            setProfile(data);
            localStorage.setItem("fluentcity_profile", JSON.stringify(data));
            setView("plan");
          } else {
            // Check if we have backup in local storage
            const local = localStorage.getItem("fluentcity_profile");
            if (local) {
              const parsed = JSON.parse(local) as UserProfile;
              if (!parsed.userTimezone) {
                parsed.userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
              }
              setProfile(parsed);
              setView("plan");
              // sync up to firestore
              await createUserProfile(firebaseUser.uid, parsed);
            }
          }
        } catch (error) {
          console.error("Error loading user profile:", error);
          const local = localStorage.getItem("fluentcity_profile");
          if (local) {
            setProfile(JSON.parse(local));
            setView("plan");
          }
        }
      } else {
        signInAnonymously(auth).catch(console.error);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const saveProfileToFirestore = async (newProfile: UserProfile) => {
    localStorage.setItem("fluentcity_profile", JSON.stringify(newProfile));
    if (user) {
      try {
        await createUserProfile(user.uid, newProfile);
      } catch (error) {
        console.error("Error saving profile:", error);
      }
    }
  };

  const handleStartOnboarding = () => {
    setView("onboarding");
  };

  const handleCompleteOnboarding = (completedProfile: UserProfile) => {
    setProfile(completedProfile);
    saveProfileToFirestore(completedProfile);
    setView("assessment");
  };

  const handleCompleteAssessment = async (
    completedAnswers: AssessmentAnswers,
  ) => {
    setAnswers(completedAnswers);
    if (!profile) return;

    // Fallback data in case of error
    let evaluation: any = {
      level: "B1",
      levels: {
        ...(completedAnswers.speaking && { speaking: "B1" }),
        ...(completedAnswers.listening && { listening: "B2" }),
        ...(completedAnswers.reading && { reading: "B2" }),
        ...(completedAnswers.writing && { writing: "A2" }),
      },
      previousLevel: "A2",
      weaknesses: ["Using past tense correctly in fast conversation"],
      strengths: ["Basic introductions"],
      commonMistakes: ["Present simple vs Present perfect"],
      scores: {
        ...(completedAnswers.speaking && { speaking: [55] }),
        ...(completedAnswers.listening && { listening: [60] }),
        ...(completedAnswers.reading && { reading: [65] }),
        ...(completedAnswers.writing && { writing: [50] }),
      },
    };

    try {
      const response = await fetch("/api/evaluate-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, answers: completedAnswers }),
      });
      const data = await response.json();
      evaluation = {
        ...evaluation,
        ...data,
        previousLevel:
          data.level === "A1"
            ? "A0"
            : data.level === "A2"
              ? "A1"
              : data.level === "B1"
                ? "A2"
                : data.level === "B2"
                  ? "B1"
                  : data.level === "C1"
                    ? "B2"
                    : "C1",
      };
    } catch (error) {
      console.error("Failed to evaluate assessment:", error);
    }

    const newProfile = {
      ...profile,
      level: evaluation.level,
      levels: evaluation.levels,
      estimatedLevelPerSkill: evaluation.levels || profile?.estimatedLevelPerSkill || {},
      previousLevel: evaluation.previousLevel,
      weaknesses: evaluation.weaknesses,
      strengths: evaluation.strengths,
      commonMistakes: evaluation.commonMistakes,
      repeatedMistakes: evaluation.commonMistakes || profile?.repeatedMistakes || [],
      streak: 0,
      completedMissions: 0,
      totalMinutes: 0,
      scores: evaluation.scores,
      userTimezone: profile?.userTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      lastPracticeDate: "",
    };

    setProfile(newProfile);
    saveProfileToFirestore(newProfile);

    // Save individual skill levels
    if (user && evaluation.levels) {
      Object.entries(evaluation.levels).forEach(([skill, estLevel]) => {
        const scoreArr = evaluation.scores?.[skill];
        setSkillLevel(user.uid, skill, {
          estimatedCEFR: estLevel,
          score: scoreArr ? scoreArr[0] : 0,
          fluency: scoreArr ? scoreArr[1] || scoreArr[0] : 0,
          grammar: scoreArr ? scoreArr[2] || scoreArr[0] : 0,
          vocabulary: scoreArr ? scoreArr[3] || scoreArr[0] : 0,
          naturalness: scoreArr ? scoreArr[4] || scoreArr[0] : 0,
        });
      });
    }

    setView("result");
  };

  const handleBackToLanding = () => {
    setView("landing");
  };

  const handleBackToOnboarding = () => {
    setView("onboarding");
  };

  const handleViewPlan = () => {
    setView("plan");
  };

  const handleBackFromResult = () => {
    setView("result");
  };

  const handleStartPractice = (scenario: Scenario) => {
    setCurrentScenario(scenario);
    setView("practice");
  };

  const handleBackFromPractice = (
    newReviews?: ReviewItem[],
    newMistakes?: { type: string; example: string }[],
    confidence?: number,
    sessionData?: any,
    isCompleted?: boolean,
    startNext?: boolean,
    isDiscard?: boolean,
  ) => {
    if (isDiscard) {
      setCurrentScenario(null);
      setView("plan");
      return;
    }

    let nextView: typeof view = "plan";

    if (profile) {
      const nextCompletedMissions = isCompleted 
        ? (profile.completedMissions || 0) + 1 
        : (profile.completedMissions || 0);
      
      if (isCompleted && nextCompletedMissions > 0 && nextCompletedMissions % 7 === 0) {
        nextView = "reassessment";
      }

      // Save session data to Firestore
      if (user && sessionData) {
        const sessionId = Date.now().toString();
        addPracticeSession(user.uid, sessionId, sessionData);
      }

      // Save new mistakes to Firestore
      if (user && newMistakes) {
        newMistakes.forEach((mistake, index) => {
          addMistake(user.uid, `mistake-${Date.now()}-${index}`, {
            mistakeType: mistake.type,
            originalText: mistake.example,
            skill: sessionData?.skill || "speaking",
            repeatedCount: 1,
          });
        });
      }

      // Save new review items to Firestore
      if (user && newReviews) {
        newReviews.forEach((review) => {
          addReviewItem(user.uid, review.id, review);
        });
      }

      // Save progress snapshot periodically
      if (user && isCompleted && nextCompletedMissions % 7 === 0) {
        setProgressSnapshot(user.uid, new Date().toISOString().split("T")[0], {
          totalPracticeMinutes:
            (profile.totalMinutes || 0) + (currentScenario?.timeMinutes || 5),
          completedMissions: nextCompletedMissions,
          speakingScore: sessionData?.score || 0,
          confidenceAverage: confidence || 3,
        });
      }

      setProfile((prevProfile) => {
        if (!prevProfile) return prevProfile;

        let updatedMistakeMemory = [...(prevProfile.mistakeMemory || [])];
        if (newMistakes) {
          newMistakes.forEach((mistake) => {
            const existing = updatedMistakeMemory.find(
              (m) => m.type === mistake.type,
            );
            if (existing) {
              existing.count += 1;
              if (existing.examples.length < 5) {
                existing.examples.push(mistake.example);
              }
            } else {
              updatedMistakeMemory.push({
                type: mistake.type,
                count: 1,
                examples: [mistake.example],
              });
            }
          });
        }

        // Bump review dates for items that were due
        const now = new Date();
        const updatedReviews = (prevProfile.reviews || []).map((r) => {
          if (new Date(r.nextReviewDate) <= now) {
            const newStage = Math.min(r.reviewStage + 1, 4);
            const daysToAdd = [1, 3, 7, 14, 30][newStage] || 30;
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + daysToAdd);
            return {
              ...r,
              reviewStage: newStage,
              nextReviewDate: nextDate.toISOString(),
            };
          }
          return r;
        });

        const tz = prevProfile.userTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        const todayStr = getLocalDateString(tz, new Date());
        
        let newStreak = prevProfile.streak !== undefined ? prevProfile.streak : 0;
        let nextLastPracticeDate = prevProfile.lastPracticeDate || "";

        if (isCompleted) {
          if (!prevProfile.lastPracticeDate) {
            newStreak = 1;
            nextLastPracticeDate = todayStr;
          } else {
            const dateToday = new Date(todayStr);
            const dateLast = new Date(prevProfile.lastPracticeDate);
            const diffTime = dateToday.getTime() - dateLast.getTime();
            const diffDays = Math.round(diffTime / 86400000);

            if (diffDays === 1) {
              newStreak = (prevProfile.streak || 0) + 1;
              nextLastPracticeDate = todayStr;
            } else if (diffDays === 0) {
              newStreak = prevProfile.streak || 1;
              nextLastPracticeDate = todayStr;
            } else if (diffDays > 1) {
              newStreak = 1;
              nextLastPracticeDate = todayStr;
            } else {
              // diffDays < 0 (clock shift / rollback, keep same)
              newStreak = prevProfile.streak || 1;
            }
          }
        }

        // Calculate average session length
        const totalSessions = isCompleted ? (prevProfile.completedMissions || 0) + 1 : prevProfile.completedMissions || 0;
        const totalMins = isCompleted ? (prevProfile.totalMinutes || 0) + (currentScenario?.timeMinutes || 5) : prevProfile.totalMinutes || 0;
        const newAvgSessionLength = totalSessions > 0 ? Math.round(totalMins / totalSessions) : 0;

        // Calculate mastered phrases
        const updatedAllReviews = [...updatedReviews, ...(newReviews || [])];
        const newMasteredPhrases = updatedAllReviews
          .filter((r) => r.type === "phrase" && r.reviewStage >= 4)
          .map((r) => r.targetText);

        let newWeakSituations = prevProfile.weakSituations || [];
        let newStrongSituations = prevProfile.strongSituations || [];

        if (isCompleted && currentScenario && confidence !== undefined) {
          if (confidence <= 2) {
            if (!newWeakSituations.includes(currentScenario.title)) {
              newWeakSituations = [...newWeakSituations, currentScenario.title];
            }
            newStrongSituations = newStrongSituations.filter(s => s !== currentScenario.title);
          } else if (confidence >= 4 || (sessionData?.score && sessionData.score >= 80)) {
            if (!newStrongSituations.includes(currentScenario.title)) {
              newStrongSituations = [...newStrongSituations, currentScenario.title];
            }
            newWeakSituations = newWeakSituations.filter(s => s !== currentScenario.title);
          }
        }

        let newSessionReflections = prevProfile.sessionReflections || [];
        if (sessionData?.reflection) {
          newSessionReflections = [...newSessionReflections, sessionData.reflection];
        }
        
        let newScores: any = { ...(prevProfile.scores || {}) };
        if (sessionData?.rubricScores) {
          Object.keys(sessionData.rubricScores).forEach(key => {
            if (!newScores[key]) newScores[key] = [];
            newScores[key].push(sessionData.rubricScores[key]);
            if (newScores[key].length > 10) newScores[key].shift(); // Keep last 10
          });
        }
        if (sessionData?.score) {
          const skillKey = (sessionData.skill || 'speaking').toLowerCase();
          if (!newScores[skillKey]) newScores[skillKey] = [];
          newScores[skillKey].push(sessionData.score);
          if (newScores[skillKey].length > 10) newScores[skillKey].shift();
        }

        const updatedProfile = {
          ...prevProfile,
          completedMissions: nextCompletedMissions,
          totalMinutes: totalMins,
          streak: newStreak,
          lastPracticeDate: nextLastPracticeDate,
          userTimezone: tz,
          reviews: updatedAllReviews,
          mistakeMemory: updatedMistakeMemory,
          scores: newScores,
          lastConfidence: confidence ?? prevProfile.lastConfidence,
          lastMistakesCount: newMistakes?.length ?? prevProfile.lastMistakesCount,
          confidenceLevel: confidence ?? prevProfile.confidenceLevel,
          averageSessionLength: newAvgSessionLength,
          lastCompletedMissionId: isCompleted ? currentScenario?.title : prevProfile.lastCompletedMissionId,
          masteredPhrases: newMasteredPhrases,
          weakSituations: newWeakSituations,
          strongSituations: newStrongSituations,
          repeatedMistakes: updatedMistakeMemory.filter(m => m.count >= 2).map(m => m.type),
          sessionReflections: newSessionReflections,
        };

        saveProfileToFirestore(updatedProfile);
        return updatedProfile;
      });
    }

    if (startNext && isCompleted) {
      if (profile) {
        import("./lib/teacherBrain").then(({ getTeacherBrainDecisions }) => {
          const teacherBrain = getTeacherBrainDecisions({
            ...profile,
            completedMissions: (profile.completedMissions || 0) + 1
          });
          setCurrentScenario(teacherBrain.nextMission);
          setView("practice");
        });
      }
    } else {
      setCurrentScenario(null);
      setView(nextView);
    }
  };

  const handleViewProgress = () => {
    setView("progress");
  };

  const handleBackFromProgress = () => {
    setView("plan");
  };

  const handleRestart = () => {
    setProfile(null);
    setAnswers(null);
    setCurrentScenario(null);
    setView("landing");
  };

  const handleUpdateReview = (reviewedItem: ReviewItem) => {
    setProfile((prev) => {
      if (!prev) return prev;
      
      const newReviews = (prev.reviews || []).map((r) =>
        r.id === reviewedItem.id ? reviewedItem : r,
      );
      
      const newMasteredPhrases = newReviews
        .filter((r) => r.type === "phrase" && r.reviewStage >= 4)
        .map((r) => r.targetText);

      const updatedProfile = {
        ...prev,
        reviews: newReviews,
        masteredPhrases: newMasteredPhrases,
      };
      
      saveProfileToFirestore(updatedProfile);

      // Update individual review item in Firestore
      if (user) {
        addReviewItem(user.uid, reviewedItem.id, reviewedItem);
      }
      return updatedProfile;
    });
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <Loader2 className="w-12 h-12 animate-spin text-teal-400" />
      </div>
    );
  }

  if (view === "landing") {
    return <LandingPage onStart={handleStartOnboarding} />;
  }

  if (view === "onboarding") {
    return (
      <Onboarding
        onComplete={handleCompleteOnboarding}
        onBack={handleBackToLanding}
      />
    );
  }

  if (view === "assessment") {
    return (
      <EnglishCheck
        profile={profile!}
        onComplete={handleCompleteAssessment}
        onBack={handleBackToOnboarding}
      />
    );
  }

  if (view === "result") {
    return (
      <ResultPage
        profile={profile}
        onRestart={handleRestart}
        onViewPlan={handleViewPlan}
      />
    );
  }

  if (view === "plan") {
    return (
      <LearningPlan
        profile={profile}
        user={user}
        onBack={handleBackToOnboarding}
        onStartPractice={handleStartPractice}
        onViewProgress={handleViewProgress}
        onUpdateReview={handleUpdateReview}
      />
    );
  }

  if (view === "practice" && currentScenario) {
    const teacherBrain = getTeacherBrainDecisions(profile);
    return (
      <PracticeChat
        scenario={currentScenario}
        onBack={handleBackFromPractice}
        profile={profile!}
        teacherBrain={teacherBrain}
      />
    );
  }

  if (view === "progress") {
    return <ProgressScreen profile={profile} onBack={handleBackFromProgress} />;
  }

  const handleCompleteReassessment = async (
    reassessmentAnswers: ReassessmentAnswers,
  ) => {
    setIsLoadingReassessment(true);
    setView("reassessment_result");
    try {
      const response = await fetch("/api/evaluate-reassessment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ profile, answers: reassessmentAnswers }),
      });
      const data = await response.json();
      setReassessmentResult(data);
    } catch (error) {
      console.error("Failed to evaluate reassessment", error);
      // Fallback
      setReassessmentResult({
        improvedAreas: ["General fluency"],
        weakAreas: ["Some grammar mistakes"],
        focusNextWeek: "Keep practicing!",
        feedback: "Great job completing another week of practice!",
      });
    } finally {
      setIsLoadingReassessment(false);
    }
  };

  const handleContinueAfterReassessment = () => {
    setReassessmentResult(null);
    setView("plan");
  };

  if (view === "reassessment") {
    return (
      <Reassessment
        profile={profile!}
        onComplete={handleCompleteReassessment}
        onBack={() => setView("plan")}
      />
    );
  }

  if (view === "reassessment_result") {
    return (
      <ReassessmentResultView
        profile={profile}
        result={reassessmentResult}
        onContinue={handleContinueAfterReassessment}
        isLoading={isLoadingReassessment}
      />
    );
  }

  return null;
}
