import { UserProfile, Scenario } from '../types';
import { getLocalizedPack } from '../data/locationScenarios';

export interface TeacherBrainDecisions {
  nextMission: Scenario;
  difficultyLevel: string;
  mainWeaknessToPractice: string;
  usefulPhrases: string[];
  correctionStyle: string;
  sessionAdjustment: 'easier' | 'normal' | 'harder';
}

export function getTeacherBrainDecisions(profile: UserProfile | null): TeacherBrainDecisions {
  const defaultScenario: Scenario = {
    day: 1,
    title: "Ordering coffee in a busy café",
    situation: "Morning rush at a local coffee shop.",
    goal: "Order clearly, specify preferences, and ask for a receipt.",
    difficulty: "Easy",
    timeMinutes: 5,
    iconName: "Coffee",
  };

  if (!profile) {
    return {
      nextMission: defaultScenario,
      difficultyLevel: 'A1',
      mainWeaknessToPractice: 'General fluency',
      usefulPhrases: ['Could I have...?', 'I would like...'],
      correctionStyle: 'Friendly and encouraging',
      sessionAdjustment: 'normal',
    };
  }

  // 1. Determine base difficulty based on estimated level
  const userLevel = profile.level || 'A2';
  let difficultyCategory: 'beginner' | 'intermediate' | 'advanced' = 'beginner';
  let sessionAdjustment: 'easier' | 'normal' | 'harder' = 'normal';

  if (['B1', 'B2'].includes(userLevel)) difficultyCategory = 'intermediate';
  if (['C1', 'C2'].includes(userLevel)) difficultyCategory = 'advanced';

  // Adjust difficulty based on confidence and past scores
  const lastConfidence = profile.confidenceLevel ?? 3;
  const isScoreLow = (profile.lastMistakesCount ?? 0) > 2;
  const isConfidenceLow = lastConfidence <= 2;
  const isConfidenceHigh = lastConfidence >= 4;

  let preferredPracticeMode = profile.preferredPracticeMode || 'roleplay';

  if (isScoreLow && isConfidenceLow) {
    sessionAdjustment = 'easier';
    if (difficultyCategory === 'advanced') difficultyCategory = 'intermediate';
    else if (difficultyCategory === 'intermediate') difficultyCategory = 'beginner';
  } else if (isScoreLow && isConfidenceHigh) {
    preferredPracticeMode = 'correction-focused';
  } else if (!isScoreLow && isConfidenceLow) {
    preferredPracticeMode = 'quick practice';
  } else if (!isScoreLow && isConfidenceHigh) {
    sessionAdjustment = 'harder';
  }

  const localPack = getLocalizedPack(profile.country || '', profile.city || '');

  // 2. Select next mission
  let selectedCategory = localPack[0];
  let selectedScenarioTitle = '';

  const weakSituations = profile.weakSituations || [];
  if (weakSituations.length > 0) {
    // Find category that has this weak situation
    for (const cat of localPack) {
      const allScenarios = [
        ...cat.beginnerScenarios,
        ...cat.intermediateScenarios,
        ...cat.advancedScenarios
      ];
      if (allScenarios.some(s => weakSituations.includes(s))) {
        selectedCategory = cat;
        selectedScenarioTitle = weakSituations[0];
        break;
      }
    }
  }

  // If the user repeats the same mistake 3 times, create a short practice mission for that mistake.
  const repeatedMistakeMemory = (profile.mistakeMemory || []).find(m => m.count >= 3);
  if (repeatedMistakeMemory) {
    selectedScenarioTitle = `Practice: ${repeatedMistakeMemory.type}`;
    selectedCategory = {
      id: "mistake-practice",
      title: "Targeted Mistake Practice",
      beginnerScenarios: [selectedScenarioTitle],
      intermediateScenarios: [selectedScenarioTitle],
      advancedScenarios: [selectedScenarioTitle],
      usefulPhrases: [],
      commonMistakes: [],
      localExpressions: [],
    };
  }

  // If no weak situation or category found, pick one based on selected skills or goal
  if (!selectedScenarioTitle) {
    const mainGoal = (profile.mainGoal || '').toLowerCase();
    
    // Sort categories based on relevance to goal if possible
    let sortedCategories = [...localPack];
    if (mainGoal.includes('work') || mainGoal.includes('business') || mainGoal.includes('job')) {
      sortedCategories = sortedCategories.sort((a, b) => 
        a.title.toLowerCase().includes('work') ? -1 : 1
      );
    } else if (mainGoal.includes('travel') || mainGoal.includes('social')) {
      sortedCategories = sortedCategories.sort((a, b) => 
        (a.title.toLowerCase().includes('pub') || a.title.toLowerCase().includes('tube')) ? -1 : 1
      );
    }

    const completed = profile.completedMissions || 0;
    const catIndex = completed % sortedCategories.length;
    selectedCategory = sortedCategories[catIndex];

    const scenarioList = difficultyCategory === 'advanced' ? selectedCategory.advancedScenarios :
                         difficultyCategory === 'intermediate' ? selectedCategory.intermediateScenarios :
                         selectedCategory.beginnerScenarios;

    const listIndex = Math.floor(completed / sortedCategories.length) % scenarioList.length;
    selectedScenarioTitle = scenarioList[listIndex] || scenarioList[0];
  }

  // Incorporate reviews length to inform if there's heavy review needed
  const pendingReviews = (profile.reviews || []).filter(r => new Date(r.nextReviewDate) <= new Date());
  if (pendingReviews.length > 5) {
     selectedScenarioTitle = `Review Session: ${selectedScenarioTitle}`;
  }

  const loc = profile.city ? `${profile.city}, ${profile.country}` : (profile.country || 'the UK');

  const nextMission: Scenario = {
    day: (profile.completedMissions || 0) + 1,
    title: selectedScenarioTitle,
    situation: `Practice your English in this scenario: ${selectedCategory.title} (Location: ${loc})`,
    goal: `Successfully complete the interaction and use natural expressions. Focus on: ${profile.mainGoal || 'Speaking fluency'}.`,
    difficulty: difficultyCategory === 'beginner' ? 'Easy' : difficultyCategory === 'intermediate' ? 'Medium' : 'Challenge',
    timeMinutes: 5 + (profile.completedMissions || 0) % 5,
    category: selectedCategory.title,
    skill: profile.skillToImprove || 'Speaking',
  };

  // 3. Main weakness to practice
  let mainWeakness = 'General fluency and natural expressions';
  if (profile.repeatedMistakes && profile.repeatedMistakes.length > 0) {
    mainWeakness = profile.repeatedMistakes[0];
  } else if (profile.weaknesses && profile.weaknesses.length > 0) {
    mainWeakness = profile.weaknesses[0];
  }

  // 4. Useful phrases
  const phrases = selectedCategory.usefulPhrases.slice(0, 3);

  // 5. Correction style
  let correctionStyle = 'Balanced correction: correct major mistakes without interrupting the flow too much.';
  if (preferredPracticeMode === 'correction-focused') {
    correctionStyle = 'Strict correction: point out grammar and vocabulary mistakes explicitly.';
  } else if (preferredPracticeMode === 'roleplay') {
    correctionStyle = 'Immersive roleplay: correct subtly as the persona, avoiding breaking character if possible.';
  } else if (preferredPracticeMode === 'quick practice') {
    correctionStyle = 'Light correction: only correct severe misunderstandings.';
  }

  return {
    nextMission,
    difficultyLevel: userLevel,
    mainWeaknessToPractice: mainWeakness,
    usefulPhrases: phrases,
    correctionStyle,
    sessionAdjustment,
  };
}
