import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, LiveServerMessage, Modality } from "@google/genai";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";
import { 
  CEFR_LEVEL_DESCRIPTORS, 
  SPEAKING_SKILL_MAP,
  LISTENING_SKILL_MAP,
  READING_SKILL_MAP,
  WRITING_SKILL_MAP,
  GRAMMAR_TARGETS_BY_LEVEL,
  VOCABULARY_TARGETS_BY_LEVEL,
  BRITISH_ENGLISH_PHRASE_BANK,
  FEEDBACK_RUBRIC,
  REVIEW_SCHEDULE 
} from "./src/knowledgeBase.js";
import { getLocalizedPack } from "./src/data/locationScenarios.js";

dotenv.config();

const TUTOR_BEHAVIOR_RULES = `
TUTOR BEHAVIOR RULES (You act as an experienced language teacher):
- Diagnose before teaching.
- Teach one thing at a time.
- Give short practical explanations.
- Use real-life examples.
- Adapt difficulty based on the user.
- Remember repeated mistakes.
- Recycle useful phrases in future lessons.
- Give more speaking practice if the user selected Speaking.
- Give more repetition if the user has low confidence.
- Give stricter correction only if the user chooses strict mode.
- Always end with one clear next step.

You must NOT:
- Give long lectures.
- Overwhelm the user with too many corrections.
- Randomly change topic.
- Teach writing when the user selected speaking.
- Use academic grammar terms unless useful.
`;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post("/api/mission-prep", async (req, res) => {
    try {
      const { scenario, profile, practiceMode, teacherBrain } = req.body;
      const level = teacherBrain?.difficultyLevel || profile?.level || 'B1';
      
      let reviewsToDo: any[] = [];
      if (profile?.reviews && profile.reviews.length > 0) {
        const now = new Date();
        reviewsToDo = profile.reviews.filter((r: any) => new Date(r.nextReviewDate) <= now);
      }

      let topMistakes = '';
      if (profile?.mistakeMemory && profile.mistakeMemory.length > 0) {
        const sortedMistakes = [...profile.mistakeMemory].sort((a, b) => b.count - a.count);
        topMistakes = sortedMistakes.slice(0, 3).map(m => `${m.type} (Count: ${m.count})`).join(', ');
      }
      const weaknessStr = teacherBrain?.mainWeaknessToPractice || topMistakes || profile?.weaknesses?.[0] || 'general speaking';
      
      const knowledgeContext = [
        "CEFR_LEVEL_DESCRIPTORS:", JSON.stringify(CEFR_LEVEL_DESCRIPTORS),
        "SPEAKING_SKILL_MAP:", JSON.stringify(SPEAKING_SKILL_MAP),
        "GRAMMAR_TARGETS_BY_LEVEL:", JSON.stringify(GRAMMAR_TARGETS_BY_LEVEL),
        "VOCABULARY_TARGETS_BY_LEVEL:", JSON.stringify(VOCABULARY_TARGETS_BY_LEVEL),
        "BRITISH_ENGLISH_PHRASE_BANK:", JSON.stringify(BRITISH_ENGLISH_PHRASE_BANK),
        "LOCALIZED_SCENARIOS:", JSON.stringify(getLocalizedPack(profile?.country || 'the UK', profile?.city || ''))
      ].join("\n");

      const selectedSkill = (scenario.skill || profile?.skillToImprove || 'speaking').toLowerCase();
      let skillRule = "";
      
      switch(selectedSkill) {
        case 'listening':
          skillRule = `CRITICAL LISTENING MODE INSTRUCTION:
This is a Listening Practice. 
1. The "openingMessage" MUST be a short audio prompt or scenario introduction for listening.
2. The user will be asked comprehension questions.`;
          break;
        case 'reading':
          skillRule = `CRITICAL READING MODE INSTRUCTION:
This is a Reading Practice.
1. The "openingMessage" MUST contain a short reading passage or text.
2. The user will be asked comprehension or vocabulary questions about the text.`;
          break;
        case 'writing':
          skillRule = `CRITICAL WRITING MODE INSTRUCTION:
This is a Writing Practice.
1. The "openingMessage" MUST be a clear writing prompt (e.g. asking them to write an email, essay, or message).
2. The user will respond in text and you will edit/coach them.`;
          break;
        case 'speaking':
        default:
          skillRule = `CRITICAL SPEAKING MODE INSTRUCTION:
This is a Speaking Practice (live spoken conversation). 
1. The "openingMessage" MUST be a short, natural, oral conversation opener (e.g. "Hello! Welcome to our coffee shop. What can I get started for you today?").
2. Do NOT mention any written tasks, writing prompts, or ask the user to write down messages, emails, letters, paragraphs, or lists.
3. Keep all text prompts completely oral and natural. Do NOT ask them to write answers.`;
          break;
      }

      let teacherBrainContext = "";
      if (teacherBrain) {
        teacherBrainContext = `
TEACHER BRAIN DIRECTIVES (CRITICAL):
- Target Difficulty Level: ${teacherBrain.difficultyLevel}
- Session Adjustment: Make this session ${teacherBrain.sessionAdjustment}.
- Main Weakness to Practice: ${teacherBrain.mainWeaknessToPractice}
- Preferred Correction Style: ${teacherBrain.correctionStyle}
- Suggested Phrases to include: ${teacherBrain.usefulPhrases.join(", ")}
`;
      }

      let prompt = `
You are an expert English teacher preparing a personalized lesson for a user.

${TUTOR_BEHAVIOR_RULES}

${skillRule}

${teacherBrainContext}

User Profile:
- Level: ${level}
- Goal: ${profile?.mainGoal || 'general improvement'}
- City: ${profile?.city || 'Unknown'}
- Country: ${profile?.country || 'Unknown'}
- English Preference: ${profile?.englishPreference || 'Standard'}
- Selected Skill: ${scenario.skill || 'speaking'}
- Repeated Mistakes: ${weaknessStr}
- Items Due for Review: ${JSON.stringify(reviewsToDo)}

RULE: Each practice session MUST focus on ONLY ONE main weakness.
Choose the weakness given in the TEACHER BRAIN DIRECTIVES (${teacherBrain?.mainWeaknessToPractice || 'general speaking'}).

Do not try to fix everything. Focus the ENTIRE lesson on that single weakness.

Generate a lesson JSON object with EXACTLY these fields:
1. "learningGoal": One clear learning goal (string) focusing on the single chosen weakness.
2. "phrases": An array of exactly 3 useful British English phrases for this specific scenario (each object needs "phrase" and "explanation").
3. "shortExplanation": One short explanation of the grammar or vocabulary in focus (string) addressing the chosen weakness.
4. "practiceTask": One actionable practice task (string) targeting the chosen weakness.
5. "correctionTask": One correction task based on their repeated mistakes (string) targeting the chosen weakness.
6. "reviewTask": An interactive review task based on the user's "Items Due for Review" and "Repeated Mistakes". Prioritize mistakes repeated more than once. The review task must actively make the user recall/use the phrase. 
   - "type": "fill_gap" | "rewrite" | "new_sentence" | "roleplay" | "multiple_choice"
   - "question": The prompt/question for the user.
   - "options": (Optional) 3-4 options if multiple choice.
   - "correctAnswer": (Optional) The correct answer text.
7. "openingMessage": An opening message from the AI character to start the roleplay chat (string).
      `;

      let parsedLesson: any = null;
      let attempt = 0;

      while (attempt < 3) {
        attempt++;
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                learningGoal: { type: Type.STRING },
                phrases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      phrase: { type: Type.STRING },
                      explanation: { type: Type.STRING }
                    },
                    required: ["phrase", "explanation"]
                  }
                },
                shortExplanation: { type: Type.STRING },
                practiceTask: { type: Type.STRING },
                correctionTask: { type: Type.STRING },
                reviewTask: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["fill_gap", "rewrite", "new_sentence", "roleplay", "multiple_choice"] },
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.STRING }
                  },
                  required: ["type", "question"]
                },
                openingMessage: { type: Type.STRING }
              },
              required: ["learningGoal", "phrases", "shortExplanation", "practiceTask", "correctionTask", "reviewTask", "openingMessage"]
            }
          }
        });
        
        const text = response.text || '{}';
        
        // Evaluate the generated lesson
        const evalPrompt = `
You are a quality control AI for an English learning app.
Evaluate the following generated lesson against these 8 criteria:
1. Is it suitable for the user's CEFR level (${level})?
2. Is it connected to the user's goal (${profile?.mainGoal || 'general improvement'})?
3. Is it connected to the user's city (${profile?.city || 'Unknown'})?
4. Does it focus on one main weakness?
5. Does it include useful phrases?
6. Does it include active practice?
7. Does it include review from previous mistakes?
8. Is it short enough to finish (not too long or overwhelming)?

Generated Lesson:
${text}

Return a JSON object with:
- "passed": boolean (true if it meets ALL criteria reasonably well)
- "feedback": string (if passed=false, briefly explain which criteria failed and how to fix it, otherwise empty string)
`;

        const evalResponse = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: evalPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                passed: { type: Type.BOOLEAN },
                feedback: { type: Type.STRING }
              },
              required: ["passed", "feedback"]
            }
          }
        });

        const evalResult = JSON.parse(evalResponse.text || '{}');
        
        if (evalResult.passed || attempt === 3) {
          parsedLesson = JSON.parse(text);
          break;
        } else {
          // Add the feedback to the prompt for the next attempt
          prompt += `\n\nQUALITY CONTROL FAILED on previous attempt: ${evalResult.feedback}. Please fix these issues in the new generation.`;
        }
      }
      
      res.json(parsedLesson || {});
    } catch (error) {
      console.error("Error in /api/mission-prep:", error);
      res.status(500).json({ error: "Failed to prepare mission" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { scenario, history, userInput, profile, practiceMode, teacherBrain } = req.body;
      
      let topMistake = '';
      if (profile?.mistakeMemory && profile.mistakeMemory.length > 0) {
        const sortedMistakes = [...profile.mistakeMemory].sort((a, b) => b.count - a.count);
        topMistake = `Frequent mistake type: ${sortedMistakes[0].type}`;
      }
      const weaknessStr = teacherBrain?.mainWeaknessToPractice || topMistake || profile?.weaknesses?.[0] || 'general speaking';
      const level = teacherBrain?.difficultyLevel || profile?.level || 'B1';
      const streak = profile?.streak || 0;
      
      const lastConfidence = profile?.lastConfidence;
      const lastMistakesCount = profile?.lastMistakesCount ?? 0;
      
      let adaptationRule = "";
      if (lastConfidence !== undefined) {
        if (lastMistakesCount <= 1 && lastConfidence <= 3) {
          adaptationRule = "The user performs well but has low confidence. Give more repetition and encouragement.";
        } else if (lastMistakesCount > 2 && lastConfidence >= 4) {
          adaptationRule = "The user has high confidence but makes many mistakes. Give more correction-focused practice and point out errors directly.";
        }
      }
      
      const difficultyBoost = streak > 2 ? "The user is doing well. Make the scenario slightly harder by adding unexpected complications or using faster, more idiomatic speech." : "";

      let teacherBrainContext = "";
      if (teacherBrain) {
        teacherBrainContext = `
TEACHER BRAIN DIRECTIVES:
- Target Difficulty Level: ${teacherBrain.difficultyLevel}
- Session Adjustment: Make this session ${teacherBrain.sessionAdjustment}.
- Preferred Correction Style: ${teacherBrain.correctionStyle}
- Suggested Phrases to subtly introduce: ${teacherBrain.usefulPhrases.join(", ")}
`;
      }
      
      const selectedSkill = (profile?.skillToImprove || scenario.skill || 'speaking').toLowerCase();
      let skillChatRule = "";
      
      switch(selectedSkill) {
        case 'listening':
          skillChatRule = `CRITICAL LISTENING MODE INSTRUCTION:
This is a Listening Practice. 
1. Your character's reply should be an audio prompt or scenario continuation.
2. Ask comprehension questions to check if the user understood.`;
          break;
        case 'reading':
          skillChatRule = `CRITICAL READING MODE INSTRUCTION:
This is a Reading Practice.
1. Provide a text continuation for the user to read.
2. Ask questions about meaning, vocabulary, or comprehension.`;
          break;
        case 'writing':
          skillChatRule = `CRITICAL WRITING MODE INSTRUCTION:
This is a Writing Practice.
1. Act as an editor and writing coach.
2. Provide feedback on coherence, spelling, and grammar. Ask them to write more.`;
          break;
        case 'speaking':
        default:
          skillChatRule = `CRITICAL SPEAKING MODE INSTRUCTION:
This is a live voice Speaking Practice.
1. Your character's reply MUST be short, casual, and conversational (1-2 sentences).
2. Do NOT ask the user to write down emails, messages, letters, lists, or any other writing-based responses.
3. Simply keep the conversation flowing naturally as a spoken dialogue.`;
          break;
      }

      const systemInstruction = `
You are an AI acting as a character in an English learning roleplay, and you also act as an AI tutor evaluating the user's input.

${TUTOR_BEHAVIOR_RULES}

${skillChatRule}

${teacherBrainContext}

The scenario is: "${scenario.title}". 
Situation: "${scenario.situation}". 
The user's goal is: "${scenario.goal}".

The user's English level is ${level}.
Their main weakness being trained in this session is: "${weaknessStr}".
Their selected practice mode is: "${practiceMode || 'Roleplay only'}".

Adapt the practice to their profile:
- If they have grammar problems, give simpler sentence-building practice (use simple vocabulary, focus on clear structures).
- If they have vocabulary problems, introduce useful phrases in your replies and ask them to use them.
- If they have fluency problems, give short repeated prompts to encourage quick, automatic responses.
- Keep the practice short and focused.
- Train ONLY their main weakness.
- ADAPT YOUR BEHAVIOR STRICTLY to their selected practice mode.
${difficultyBoost}
${adaptationRule}

Roleplay as the other person in this scenario (e.g. the barista, the landlord, the receptionist).
Respond to the user's latest message naturally and help them practice their weakness.

Also, provide feedback on the user's latest message:
1. 'reply': Your character's reply to continue the conversation naturally. Keep it short and realistic for spoken English.
2. 'corrected': A grammatically corrected version of the user's exact sentence (if it was perfect, just return their sentence).
3. 'natural': A more natural, native-sounding ${profile?.englishPreference || 'Standard'} English version of what the user was trying to say.
4. 'mistakeType': Classify the main mistake the user made. Choose exactly one of these: 'Grammar', 'Word choice', 'Sentence structure', 'Formality', 'Naturalness', 'Pronunciation note', 'Missing detail', or 'None'.
`;

      const prompt = `
Conversation history so far:
${history.map((msg: any) => `${msg.role === 'user' ? 'User' : 'Character'}: ${msg.content}`).join('\n')}

User's latest message: "${userInput}"
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "Your character's reply in the roleplay."
              },
              corrected: {
                type: Type.STRING,
                description: "A grammatically corrected version of the user's sentence."
              },
              natural: {
                type: Type.STRING,
                description: "A more natural, native-sounding British English version."
              },
              mistakeType: {
                type: Type.STRING,
                description: "A short, actionable tip to avoid this mistake.",
                enum: ['Focus on grammar', 'Try using different words', 'Let\'s practise building smoother sentences', 'Try making this sentence more polite', 'Try to sound more natural', 'Add more details', 'None']
              }
            },
            required: ["reply", "corrected", "natural", "mistakeType"]
          }
        },
      });

      const result = JSON.parse(response.text || '{}');
      res.json(result);
    } catch (error) {
      console.error("Error in /api/chat:", error);
      res.status(500).json({ error: "Failed to process chat" });
    }
  });

  app.post("/api/rubric", async (req, res) => {
    try {
      const { history, profile, scenario, confidence } = req.body;
      const selectedSkill = (scenario?.skill || profile?.skillToImprove || 'speaking').toLowerCase();
      
      let dimensions: string[] = [];
      let schemaProperties: any = {};
      
      if (selectedSkill === 'speaking') {
        dimensions = ['taskCompletion', 'grammar', 'vocabulary', 'fluency', 'naturalness'];
      } else if (selectedSkill === 'writing') {
        dimensions = ['taskCompletion', 'grammar', 'vocabulary', 'coherence', 'spelling'];
      } else if (selectedSkill === 'listening') {
        dimensions = ['taskCompletion', 'comprehension', 'accuracy', 'detailRecognition', 'inference'];
      } else if (selectedSkill === 'reading') {
        dimensions = ['taskCompletion', 'comprehension', 'vocabularyInContext', 'detailRecognition', 'inference'];
      } else {
        dimensions = ['taskCompletion', 'grammar', 'vocabulary', 'fluency', 'naturalness'];
      }
      
      let improvementPrompt = "";
      if (selectedSkill === 'speaking' || selectedSkill === 'writing') {
        improvementPrompt = `Additionally, provide an "improvements" array. For each major mistake or awkward phrasing the user made, extract:
- original: The user's original answer.
- corrected: The corrected answer.
- natural: The more natural answer.
- mistakeType: A short category for the mistake.
- score: The score out of 100 for this specific sentence/answer.`;
      } else {
        improvementPrompt = `Additionally, provide an "improvements" array. For each comprehension mistake or incorrect answer the user made, extract:
- original: The user's incorrect answer or misunderstanding.
- corrected: The correct answer.
- natural: A short explanation of why it is correct.
- mistakeType: A short category for the mistake (e.g., "Vocabulary", "Inference", "Missed detail").
- score: The score out of 100 for this specific answer.`;
      }

      const prompt = `
Analyze this conversation and score the user (0-100) on the following ${dimensions.length} dimensions: ${dimensions.join(', ')}.

Keep feedback short and useful. Do not overwhelm the user.
Please use ${profile?.englishPreference || 'Standard'} English for corrections and natural phrasing.

For EACH dimension, provide:
1. score (0-100)
2. explanation: A short, useful explanation of why they got this score.
3. correction: A specific correction from their sentences. (Use 'N/A' if perfect).
4. naturalVersion: A more natural way to say their sentence. (Use 'N/A' if perfect).
5. practiceNext: One short, actionable thing to practice next.

${improvementPrompt}

Finally, provide a "sessionReflection" object. This is for the internal Student Model.
It should include:
- practised: A short summary of what was practised (Scenario: ${scenario?.title || 'General'}).
- mainStrength: What the user did best.
- mainWeakness: The user's main weakness.
- repeatedMistake: A mistake that resembles their previous repeated mistakes (${profile?.repeatedMistakes?.join(', ') || 'None known'}). If none, just say 'None'.
- confidenceLevel: The user's self-reported confidence score (it is ${confidence || 3}/5).
- taskDifficulty: Rate the difficulty as "too easy", "suitable", or "too hard" based on their score and confidence.
- whatToReviewNext: What to review next.
- nextMission: What mission should come next.
- feedback: ONE short encouraging feedback sentence to show the user.
- betterSentence: ONE improved sentence from their mistakes to show the user.
- nextStep: ONE short actionable next step to show the user.

Conversation:
${history.map((msg: any) => `${msg.role === 'user' ? 'User' : 'Character'}: ${msg.content}`).join('\n')}
      `;

      const categorySchema = {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
          correction: { type: Type.STRING },
          naturalVersion: { type: Type.STRING },
          practiceNext: { type: Type.STRING }
        },
        required: ["score", "explanation", "correction", "naturalVersion", "practiceNext"]
      };

      for (const dim of dimensions) {
        schemaProperties[dim] = categorySchema;
      }

      const improvementSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            corrected: { type: Type.STRING },
            natural: { type: Type.STRING },
            mistakeType: { type: Type.STRING },
            score: { type: Type.INTEGER }
          },
          required: ["original", "corrected", "natural", "mistakeType", "score"]
        }
      };

      const sessionReflectionSchema = {
        type: Type.OBJECT,
        properties: {
          practised: { type: Type.STRING },
          mainStrength: { type: Type.STRING },
          mainWeakness: { type: Type.STRING },
          repeatedMistake: { type: Type.STRING },
          confidenceLevel: { type: Type.INTEGER },
          taskDifficulty: { type: Type.STRING, enum: ["too easy", "suitable", "too hard"] },
          whatToReviewNext: { type: Type.STRING },
          nextMission: { type: Type.STRING },
          feedback: { type: Type.STRING },
          betterSentence: { type: Type.STRING },
          nextStep: { type: Type.STRING }
        },
        required: [
          "practised", "mainStrength", "mainWeakness", "repeatedMistake", "confidenceLevel", "taskDifficulty", "whatToReviewNext", "nextMission", "feedback", "betterSentence", "nextStep"
        ]
      };

      schemaProperties.improvements = improvementSchema;
      schemaProperties.sessionReflection = sessionReflectionSchema;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: schemaProperties,
            required: [...dimensions, "improvements", "sessionReflection"]
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error("Error in /api/rubric:", error);
      res.status(500).json({ error: "Failed to generate rubric" });
    }
  });

  app.post("/api/evaluate-reassessment", async (req, res) => {
    try {
      const { profile, answers } = req.body;
      const prompt = `
You are an expert English teacher evaluating a student's weekly progress.
The student has completed 7 practice sessions.

${TUTOR_BEHAVIOR_RULES}

Here is their current profile:
Level: ${profile?.level || 'B1'}
Goal: ${profile?.mainGoal || 'General improvement'}

Here are their answers to the reassessment tasks:
1. Roleplay (Returning a broken kettle): "${answers.roleplay}"
2. Opinion (Working from home vs office): "${answers.opinion}"
3. Correction Task (I have went...): "${answers.correction}"
4. Real-life Situation (Loud neighbor): "${answers.realLife}"

Analyze their answers compared to a typical ${profile?.level || 'B1'} student.
Identify what they have improved on, what is still weak, and what they should focus on next week.
Do NOT claim official CEFR certification. Call it an estimated learning progress check.
Use simple, encouraging, user-facing language. Do NOT use technical linguistic jargon.
Instead of "CEFR B1 speaking weakness: sentence structure", say "Let's practise building smoother sentences."

Return a JSON object with:
- "improvedAreas": Array of strings (2-3 items) describing what they did well.
- "weakAreas": Array of strings (1-2 items) describing what they still struggle with.
- "focusNextWeek": A short string with one main goal for next week.
- "feedback": A short, encouraging teacher's note.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
              weakAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
              focusNextWeek: { type: Type.STRING },
              feedback: { type: Type.STRING }
            },
            required: ["improvedAreas", "weakAreas", "focusNextWeek", "feedback"]
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error("Error in /api/evaluate-reassessment:", error);
      res.status(500).json({ error: "Failed to evaluate reassessment" });
    }
  });

  app.post("/api/evaluate-assessment", async (req, res) => {
    try {
      const { profile, answers } = req.body;
      const prompt = `
You are an expert English assessor.
The user's goal is: ${profile?.mainGoal || 'general improvement'}
The user wants to focus on: ${profile?.skillToImprove || 'Speaking'}

Here are the user's answers to the assessment tasks:
${answers.speaking ? `Speaking: "${answers.speaking}"` : ''}
${answers.listening ? `Listening: "${answers.listening}"` : ''}
${answers.reading ? `Reading: "${answers.reading}"` : ''}
${answers.writing ? `Writing: "${answers.writing}"` : ''}

Evaluate the user's level. Return a JSON object with:
- "levels": object with keys "speaking", "listening", "reading", "writing" mapping to string values (e.g. "A1", "A2", "B1", "B2", "C1", "C2") for ONLY the skills that the user answered.
- "level": string (an overall average or most representative CEFR level, e.g. "B1")
- "weaknesses": array of 2-3 strings. USE SIMPLE USER-FACING LANGUAGE. Instead of "Grammar mistake", say "Let's practise building smoother sentences."
- "strengths": array of 2-3 strings. USE SIMPLE USER-FACING LANGUAGE.
- "commonMistakes": array of 1-3 strings. USE SIMPLE USER-FACING LANGUAGE.
- "scores": object containing scores (0-100) ONLY for the skills that the user answered.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              levels: {
                type: Type.OBJECT,
                properties: {
                  speaking: { type: Type.STRING },
                  listening: { type: Type.STRING },
                  reading: { type: Type.STRING },
                  writing: { type: Type.STRING }
                }
              },
              level: { type: Type.STRING },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              commonMistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
              scores: {
                type: Type.OBJECT,
                properties: {
                  speaking: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  listening: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  reading: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  writing: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  fluency: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  grammar: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  vocabulary: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  naturalness: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                  task_completion: { type: Type.ARRAY, items: { type: Type.INTEGER } }
                }
              }
            },
            required: ["levels", "level", "weaknesses", "strengths", "commonMistakes", "scores"]
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error("Error in /api/evaluate-assessment:", error);
      res.status(500).json({ error: "Failed to evaluate assessment" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const wss = new WebSocketServer({ server, path: '/live' });

  wss.on("connection", async (clientWs, req) => {
    try {
      const urlParams = new URLSearchParams(req.url?.split('?')[1]);
      const scenarioStr = urlParams.get('scenario');
      const profileStr = urlParams.get('profile');
      
      let scenarioData: any = {};
      let profileData: any = {};
      try {
        if (scenarioStr) scenarioData = JSON.parse(decodeURIComponent(scenarioStr));
        if (profileStr) profileData = JSON.parse(decodeURIComponent(profileStr));
      } catch(e) {}
      
      const selectedSkill = (scenarioData?.skill || profileData?.skillToImprove || 'speaking').toLowerCase();
      let skillWsRule = "";
      if (selectedSkill === 'speaking') {
        skillWsRule = `You are having a real-time voice conversation with the user.
Speak naturally, be encouraging. Keep your spoken responses short and conversational.
Do not use markdown formatting. Do not speak out your tool reasoning.`;
      } else {
        skillWsRule = `This is a ${selectedSkill} practice session. Keep your spoken responses encouraging and short. Do not use markdown formatting. Do not speak out your tool reasoning.`;
      }
      
      const systemInstruction = `
${TUTOR_BEHAVIOR_RULES}

You are an AI Agent tutor. You must use your provided tools before and after each practice session.
Before the session, use getStudentProfile and getRelevantCurriculum to prepare.
At the end of the session, use savePracticeSession, updateStudentModel, saveReviewItem, and getNextMission.

You are the tutor in this scenario:
${JSON.stringify(scenarioData, null, 2)}

User Profile:
${JSON.stringify(profileData, null, 2)}

${skillWsRule}
      `;

      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Puck" } },
          },
          systemInstruction: systemInstruction,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          tools: [
            {
              functionDeclarations: [
                {
                  name: "getStudentProfile",
                  description: "Loads the user's level, goal, city, selected skills, confidence, repeated mistakes, mastered phrases, and recent progress.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      userId: { type: Type.STRING }
                    },
                    required: ["userId"]
                  }
                },
                {
                  name: "savePracticeSession",
                  description: "Saves transcript, skill, scenario, duration, score, feedback, and completion status.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      userId: { type: Type.STRING },
                      sessionData: { type: Type.OBJECT }
                    },
                    required: ["userId", "sessionData"]
                  }
                },
                {
                  name: "updateStudentModel",
                  description: "Updates repeated mistakes, weak areas, confidence pattern, mastered phrases, and next recommended mission.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      userId: { type: Type.STRING },
                      reflectionData: { type: Type.OBJECT }
                    },
                    required: ["userId", "reflectionData"]
                  }
                },
                {
                  name: "getRelevantCurriculum",
                  description: "Retrieves useful phrases, grammar target, scenario content, and review items from the curriculum knowledge base.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      userProfile: { type: Type.OBJECT },
                      currentGoal: { type: Type.STRING }
                    },
                    required: ["userProfile", "currentGoal"]
                  }
                },
                {
                  name: "saveReviewItem",
                  description: "Saves a phrase or mistake for spaced review.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      userId: { type: Type.STRING },
                      item: { type: Type.OBJECT }
                    },
                    required: ["userId", "item"]
                  }
                },
                {
                  name: "getNextMission",
                  description: "Chooses the next mission based on user profile, selected skill, city, goal, mistakes, confidence, and review schedule.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      userId: { type: Type.STRING }
                    },
                    required: ["userId"]
                  }
                }
              ]
            }
          ]
        },
        callbacks: {
          onmessage: (message: any) => {
            const audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audio) clientWs.send(JSON.stringify({ audio }));
            
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            
            // Text generated by the model (or transcript) and function calls
            if (message.serverContent?.modelTurn?.parts) {
               for (const part of message.serverContent.modelTurn.parts) {
                 if (part.text) {
                   clientWs.send(JSON.stringify({ outputTranscript: part.text }));
                 }
                 if (part.functionCall) {
                   const { name, args } = part.functionCall;
                   console.log(`[AI Agent] Calling function: ${name}`, args);
                   
                   let mockResult: any = { status: "success", executed: name };
                   
                   // Provide some dummy context so the model has something to work with
                   if (name === 'getStudentProfile') {
                     mockResult.profile = profileData;
                   } else if (name === 'getRelevantCurriculum') {
                     mockResult.curriculum = { 
                       phrases: ["Could you help me?", "I'm looking for..."], 
                       grammarTarget: "Polite requests" 
                     };
                   } else if (name === 'getNextMission') {
                     mockResult.nextMission = { title: "Ask for directions", difficulty: "intermediate" };
                   }

                   // Respond to the model's function call
                   session.sendToolResponse({
                     functionResponses: [{
                       id: part.functionCall.id || name,
                       name: name,
                       response: mockResult
                     }]
                   });
                 }
               }
            }
            
            if (message.clientContent?.turnComplete) {
               clientWs.send(JSON.stringify({ turnComplete: true }));
            }
          },
        },
      });

      clientWs.on("message", (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
          if (parsed.text) {
             session.sendRealtimeInput({ text: parsed.text });
          }
        } catch (err) {
          console.error('Error parsing client ws message', err);
        }
      });
      
      clientWs.on("close", () => {
        session.close();
      });
    } catch (e) {
      console.error("Live API error:", e);
      clientWs.close();
    }
  });
}

startServer();
