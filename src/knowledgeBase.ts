export interface KnowledgeItem {
  level: string;
  skill: string;
  goal: string;
  example: string;
  commonMistakes: string[];
  practiceTask: string;
}

export const CEFR_LEVEL_DESCRIPTORS: KnowledgeItem[] = [
  { level: 'A1', skill: 'General', goal: 'Understand and use familiar everyday expressions', example: '"Hello, my name is John."', commonMistakes: ['Translating word-for-word'], practiceTask: 'Introduce yourself to a stranger.' },
  { level: 'A2', skill: 'General', goal: 'Communicate in simple and routine tasks', example: '"I went to the supermarket yesterday."', commonMistakes: ['Confusing basic tenses'], practiceTask: 'Describe your weekend.' },
  { level: 'B1', skill: 'General', goal: 'Deal with most situations likely to arise while travelling', example: '"I think we should go by train because it is faster."', commonMistakes: ['Limited vocabulary for expressing opinions'], practiceTask: 'Plan a trip with a friend.' },
  { level: 'B2', skill: 'General', goal: 'Interact with a degree of fluency and spontaneity', example: '"If I had known, I would have told you earlier."', commonMistakes: ['Occasional awkward phrasing in complex sentences'], practiceTask: 'Debate a familiar topic.' },
  { level: 'C1', skill: 'General', goal: 'Express ideas fluently and spontaneously', example: '"The implications of this policy are far-reaching."', commonMistakes: ['Missing subtle cultural references'], practiceTask: 'Give a presentation on a complex topic.' },
  { level: 'C2', skill: 'General', goal: 'Understand with ease virtually everything heard or read', example: '"It’s a bit of a catch-22 situation, isn’t it?"', commonMistakes: ['Over-complicating simple expressions'], practiceTask: 'Analyze a specialized academic paper.' }
];

export const SPEAKING_SKILL_MAP: KnowledgeItem[] = [
  { level: 'A1', skill: 'Speaking', goal: 'Ask and answer simple questions', example: '"Where is the station?"', commonMistakes: ['Omitting verbs'], practiceTask: 'Ask for directions.' },
  { level: 'A2', skill: 'Speaking', goal: 'Describe daily routines', example: '"I wake up at 7 AM every day."', commonMistakes: ['Incorrect prepositions of time'], practiceTask: 'Describe your morning routine.' },
  { level: 'B1', skill: 'Speaking', goal: 'Connect phrases to describe experiences', example: '"I used to live in Paris, which was amazing."', commonMistakes: ['Frequent pauses', 'Incorrect preposition use'], practiceTask: 'Record a 1-minute monologue about a past trip.' },
  { level: 'B2', skill: 'Speaking', goal: 'Give clear, detailed descriptions on a wide range of subjects', example: '"The main advantage of this approach is its efficiency."', commonMistakes: ['Lack of cohesive devices'], practiceTask: 'Explain the pros and cons of remote work.' },
  { level: 'C1', skill: 'Speaking', goal: 'Deliver clear, well-structured presentations', example: '"Moving on to the next point, let us consider..."', commonMistakes: ['Slightly unnatural transitions'], practiceTask: 'Deliver a 5-minute formal presentation.' },
  { level: 'C2', skill: 'Speaking', goal: 'Participate effortlessly in any conversation', example: '"I could not agree more; it is absolutely crucial."', commonMistakes: ['None major'], practiceTask: 'Participate in a fast-paced panel discussion.' }
];

export const LISTENING_SKILL_MAP: KnowledgeItem[] = [
  { level: 'A1', skill: 'Listening', goal: 'Understand very slow, carefully articulated speech', example: 'Listening to a slow greeting.', commonMistakes: ['Cannot separate words in a sentence'], practiceTask: 'Dictation of short numbers and names.' },
  { level: 'A2', skill: 'Listening', goal: 'Understand phrases related to areas of most immediate priority', example: 'Understanding a shop assistant.', commonMistakes: ['Missing key information in noisy environments'], practiceTask: 'Listen to a short dialogue in a shop and answer questions.' },
  { level: 'B1', skill: 'Listening', goal: 'Understand the main points of clear standard speech', example: 'Listening to a train announcement.', commonMistakes: ['Getting lost when encountering an unknown word'], practiceTask: 'Listen to a short news clip and summarize it.' },
  { level: 'B2', skill: 'Listening', goal: 'Understand standard spoken language, live or broadcast', example: 'Watching a TV interview.', commonMistakes: ['Struggling with fast speech or strong accents'], practiceTask: 'Watch a TED talk without subtitles.' },
  { level: 'C1', skill: 'Listening', goal: 'Understand enough to follow extended speech on abstract topics', example: 'Listening to an academic lecture.', commonMistakes: ['Missing very subtle implied meanings'], practiceTask: 'Listen to a debate and identify the underlying assumptions.' },
  { level: 'C2', skill: 'Listening', goal: 'Understand with ease any spoken language', example: 'Understanding a fast-paced movie with slang.', commonMistakes: ['Misinterpreting very obscure regional dialects'], practiceTask: 'Watch a comedy show and explain the cultural jokes.' }
];

export const READING_SKILL_MAP: KnowledgeItem[] = [
  { level: 'A1', skill: 'Reading', goal: 'Understand very short, simple texts', example: 'Reading a poster or sign.', commonMistakes: ['Guessing wrong meaning from cognates'], practiceTask: 'Read a short welcome email.' },
  { level: 'A2', skill: 'Reading', goal: 'Find specific, predictable information in simple everyday material', example: 'Reading a menu or timetable.', commonMistakes: ['Misreading numbers or times'], practiceTask: 'Find the departure time of a specific train on a schedule.' },
  { level: 'B1', skill: 'Reading', goal: 'Understand texts that consist mainly of high frequency everyday language', example: 'Reading a standard business email.', commonMistakes: ['Misunderstanding tone'], practiceTask: 'Read an article and identify the main argument.' },
  { level: 'B2', skill: 'Reading', goal: 'Read articles and reports concerned with contemporary problems', example: 'Reading a newspaper editorial.', commonMistakes: ['Missing the author\'s stance'], practiceTask: 'Read an opinion piece and summarize the author\'s view.' },
  { level: 'C1', skill: 'Reading', goal: 'Understand in detail lengthy, complex texts', example: 'Reading a technical manual or academic paper.', commonMistakes: ['Losing track of complex arguments across paragraphs'], practiceTask: 'Read a research paper and summarize the methodology.' },
  { level: 'C2', skill: 'Reading', goal: 'Understand and interpret critically virtually all forms of written language', example: 'Reading classic literature or highly colloquial texts.', commonMistakes: ['Misinterpreting archaic words in modern contexts'], practiceTask: 'Analyze a poem or a satirical essay.' }
];

export const WRITING_SKILL_MAP: KnowledgeItem[] = [
  { level: 'A1', skill: 'Writing', goal: 'Write short, simple messages', example: 'Writing a postcard.', commonMistakes: ['Incorrect spelling of basic words'], practiceTask: 'Write a short message to a friend saying where you are.' },
  { level: 'A2', skill: 'Writing', goal: 'Write a series of simple phrases and sentences', example: 'Writing a short note to a colleague.', commonMistakes: ['Missing linking words like "and", "but", "because"'], practiceTask: 'Write a paragraph describing your hometown.' },
  { level: 'B1', skill: 'Writing', goal: 'Write simple connected text on topics which are familiar', example: 'Writing a thank-you email.', commonMistakes: ['Poor paragraph structure', 'Overusing simple conjunctions'], practiceTask: 'Write a short review of a restaurant.' },
  { level: 'B2', skill: 'Writing', goal: 'Write clear, detailed text on a wide range of subjects', example: 'Writing an essay or report.', commonMistakes: ['Inconsistent register (mixing formal and informal)'], practiceTask: 'Write a formal letter of complaint.' },
  { level: 'C1', skill: 'Writing', goal: 'Express oneself with clarity and precision, structuring the text flexibly', example: 'Writing a complex proposal.', commonMistakes: ['Slightly unnatural collocations'], practiceTask: 'Write an article for a professional journal.' },
  { level: 'C2', skill: 'Writing', goal: 'Write clear, smoothly flowing, complex texts in an appropriate and effective style', example: 'Writing a comprehensive critical review.', commonMistakes: ['Over-elaborate style'], practiceTask: 'Write a persuasive essay on a controversial topic.' }
];

export const GRAMMAR_TARGETS_BY_LEVEL: KnowledgeItem[] = [
  { level: 'A1', skill: 'Grammar', goal: 'Master present simple (to be)', example: '"I am happy. He is tall."', commonMistakes: ['Omitting the verb "to be"'], practiceTask: 'Complete 10 fill-in-the-blank sentences.' },
  { level: 'A2', skill: 'Grammar', goal: 'Master past simple', example: '"I went to the store."', commonMistakes: ['Using present simple for past events', 'Incorrect irregular verbs'], practiceTask: 'Write a short story about yesterday.' },
  { level: 'B1', skill: 'Grammar', goal: 'Master present perfect vs past simple', example: '"I have lived here for two years." vs "I lived there in 2020."', commonMistakes: ['Using present simple for unfinished past actions'], practiceTask: 'Write 5 sentences about your life experiences.' },
  { level: 'B2', skill: 'Grammar', goal: 'Master conditionals (1st, 2nd, 3rd)', example: '"If I had studied harder, I would have passed."', commonMistakes: ['Mixing up conditional types', 'Using "will" in the if-clause'], practiceTask: 'Create 5 hypothetical scenarios and describe their outcomes.' },
  { level: 'C1', skill: 'Grammar', goal: 'Master passive voice in all tenses', example: '"The report must have been completed by now."', commonMistakes: ['Overusing the passive voice where active is better'], practiceTask: 'Rewrite a news article from active to passive voice.' },
  { level: 'C2', skill: 'Grammar', goal: 'Master inversion for emphasis', example: '"Rarely have I seen such a beautiful sunset."', commonMistakes: ['Incorrect auxiliary verb placement'], practiceTask: 'Write a dramatic description using inversion.' }
];

export const VOCABULARY_TARGETS_BY_LEVEL: KnowledgeItem[] = [
  { level: 'A1', skill: 'Vocabulary', goal: 'Learn basic family and everyday objects', example: '"Mother, father, table, chair"', commonMistakes: ['Confusing similar words (e.g., uncle/aunt)'], practiceTask: 'Label a picture of a house and family.' },
  { level: 'A2', skill: 'Vocabulary', goal: 'Learn vocabulary for common jobs and hobbies', example: '"Teacher, engineer, swimming, reading"', commonMistakes: ['Using incorrect verb collocations (e.g., "make a photo")'], practiceTask: 'Describe your job and hobbies.' },
  { level: 'B1', skill: 'Vocabulary', goal: 'Use workplace idioms', example: '"Get the ball rolling"', commonMistakes: ['Translating idioms literally'], practiceTask: 'Use 3 new idioms in a roleplay meeting.' },
  { level: 'B2', skill: 'Vocabulary', goal: 'Learn phrasal verbs for abstract concepts', example: '"Bring up (a topic), figure out (a problem)"', commonMistakes: ['Using the wrong preposition in a phrasal verb'], practiceTask: 'Write a dialogue using 5 different phrasal verbs.' },
  { level: 'C1', skill: 'Vocabulary', goal: 'Master nuanced adjectives and adverbs', example: '"Substantially, inherently, meticulously"', commonMistakes: ['Using overly formal words in casual conversation'], practiceTask: 'Write a descriptive paragraph using advanced modifiers.' },
  { level: 'C2', skill: 'Vocabulary', goal: 'Understand obscure idioms and cultural references', example: '"A storm in a teacup"', commonMistakes: ['Misusing archaic expressions'], practiceTask: 'Analyze a political cartoon or satire.' }
];

export const BRITISH_ENGLISH_PHRASE_BANK: KnowledgeItem[] = [
  { level: 'All', skill: 'Vocabulary (British)', goal: 'Understand and use common British expressions', example: '"I am absolutely gutted."', commonMistakes: ['Using "gutted" in formal contexts'], practiceTask: 'Roleplay a conversation reacting to bad news with a friend.' },
  { level: 'All', skill: 'Vocabulary (British)', goal: 'Use British terms for everyday items', example: '"Lift (elevator), boot (trunk), flat (apartment)"', commonMistakes: ['Mixing American and British terms in the same sentence'], practiceTask: 'Translate a short text from American to British English.' },
  { level: 'All', skill: 'Vocabulary (British)', goal: 'Understand British slang', example: '"Cheeky, banter, sorted"', commonMistakes: ['Overusing slang in inappropriate situations'], practiceTask: 'Identify the meaning of slang words in a video clip.' }
];

export const FEEDBACK_RUBRIC: KnowledgeItem[] = [
  { level: 'All', skill: 'Feedback', goal: 'Provide constructive and encouraging corrections', example: '"Great point! A more natural way to say this is..."', commonMistakes: ['Overwhelming the student with too many corrections'], practiceTask: 'Review a chat log and pick the top 1 mistake to correct.' },
  { level: 'All', skill: 'Feedback', goal: 'Correct pronunciation errors textually', example: '"Notice the difference between /v/ and /w/ in \'very well\'."', commonMistakes: ['Using confusing phonetic symbols without explanation'], practiceTask: 'Write a feedback note on a common pronunciation issue.' },
  { level: 'All', skill: 'Feedback', goal: 'Explain grammar rules simply', example: '"We use present perfect for experiences when time is not specific."', commonMistakes: ['Using overly technical grammatical jargon'], practiceTask: 'Explain the difference between two tenses in simple terms.' }
];

export const REVIEW_SCHEDULE: KnowledgeItem[] = [
  { level: 'All', skill: 'Review', goal: 'Implement spaced repetition for maximum retention', example: 'Reviewing a missed grammar point 1 day, 3 days, and 7 days later.', commonMistakes: ['Reviewing only what is easy', 'Cramming reviews into one session'], practiceTask: 'Complete today\'s due review items before starting a new lesson.' },
  { level: 'All', skill: 'Review', goal: 'Review vocabulary in context', example: 'Reviewing a word by writing a new sentence with it, rather than just flashcards.', commonMistakes: ['Relying solely on translation for review'], practiceTask: 'Write 3 sentences using a recently learned word.' },
  { level: 'All', skill: 'Review', goal: 'Self-correction practice', example: 'Listening to a recording of yourself and identifying mistakes.', commonMistakes: ['Ignoring past mistakes and moving on too quickly'], practiceTask: 'Listen to your last practice session and note two areas for improvement.' }
];
