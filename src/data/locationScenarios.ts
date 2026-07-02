import { LondonCategory } from '../types';

export function getLocalizedPack(country: string, city: string): LondonCategory[] {
  const fallbackCountry = country || 'the UK';
  const loc = city ? `${city}, ${fallbackCountry}` : fallbackCountry;
  const isUS = fallbackCountry.includes('States') || fallbackCountry.includes('US');
  
  const transportWord = isUS ? 'transit' : 'transport';
  const tubeWord = isUS ? 'subway' : (city === 'London' ? 'Tube' : 'metro/train');
  const gpWord = isUS ? 'clinic' : 'GP surgery';
  const flatWord = isUS ? 'apartment' : 'flat';

  return [
    {
      id: 'transport',
      title: 'Transport and Commuting',
      beginnerScenarios: [
        `Buying a ticket for local ${transportWord} in ${loc}.`,
        `Asking for directions to the nearest ${tubeWord} station in ${loc}.`,
        `Asking if this is the right bus for your destination in ${loc}.`
      ],
      intermediateScenarios: [
        `Asking staff about a delayed or cancelled service in ${loc}.`,
        `Navigating a replacement bus service in ${loc}.`
      ],
      advancedScenarios: [
        `Complaining to local transit customer service about an unfair penalty fare in ${loc}.`,
        `Giving detailed directions involving multiple changes and modes of ${transportWord} in ${loc}.`
      ],
      usefulPhrases: [
        'Could you tell me how to get to...?',
        `Does this train stop at...?`,
        'I need to top up my travel card.',
      ],
      commonMistakes: [
        'Forgetting to tap out when leaving the station.',
      ],
      localExpressions: [
        'Tap in / Tap out',
      ]
    },
    {
      id: 'housing',
      title: 'Housing and Renting',
      beginnerScenarios: [
        `Arranging to view a ${flatWord} or room in ${loc}.`,
        `Asking basic questions about rent and bills in ${loc}.`
      ],
      intermediateScenarios: [
        `Negotiating the rent or deposit amount for a ${flatWord} in ${loc}.`,
        `Reporting a leak or heating issue to a landlord in ${loc}.`
      ],
      advancedScenarios: [
        `Disputing unfair deductions from a tenancy deposit in ${loc}.`,
        `Dealing with a difficult or unresponsive landlord in ${loc}.`
      ],
      usefulPhrases: [
        'What\'s included in the rent?',
        'How much is the deposit?',
      ],
      commonMistakes: [
        'Not taking inventory photos when moving in.',
      ],
      localExpressions: [
        'Letting agent / Leasing agent',
      ]
    },
    {
      id: 'healthcare',
      title: 'Healthcare and Clinics',
      beginnerScenarios: [
        `Registering at a new ${gpWord} in ${loc}.`,
        `Making a doctor's appointment over the phone in ${loc}.`
      ],
      intermediateScenarios: [
        `Explaining complex or multiple symptoms to a doctor in ${loc}.`,
        `Asking the pharmacist for advice about a minor illness in ${loc}.`
      ],
      advancedScenarios: [
        `Disputing a long waiting time for a referral in ${loc}.`,
        `Navigating local health services over the phone in ${loc}.`
      ],
      usefulPhrases: [
        'I\'d like to register as a patient.',
        'I need to make an appointment to see a doctor.',
      ],
      commonMistakes: [
        'Not knowing how to explain symptoms clearly.',
      ],
      localExpressions: [
        'GP / Clinic',
        'Under the weather'
      ]
    },
    {
      id: 'work',
      title: 'Work and Office Life',
      beginnerScenarios: [
        `Introducing yourself to new colleagues at an office in ${loc}.`,
        `Requesting time off or annual leave.`
      ],
      intermediateScenarios: [
        `Giving an update in a team meeting in ${loc}.`,
        `Explaining a delay or mistake to your manager.`
      ],
      advancedScenarios: [
        `Negotiating a salary increase or promotion in ${loc}.`,
        `Pitching a new idea or strategy to senior management.`
      ],
      usefulPhrases: [
        'Could I have a quick word?',
        'Can we schedule a catch-up?',
      ],
      commonMistakes: [
        'Being too blunt or direct when giving negative feedback.',
      ],
      localExpressions: [
        'Touch base',
        'Annual leave / PTO'
      ]
    },
    {
      id: 'job-interviews',
      title: 'Job Interviews',
      beginnerScenarios: [
        `Introducing yourself at a company reception desk in ${loc}.`,
        `Answering "Tell me about yourself" for a role in ${loc}.`
      ],
      intermediateScenarios: [
        `Answering competency-based questions (STAR method) for a ${loc} employer.`,
        `Describing a time you overcame a challenge.`
      ],
      advancedScenarios: [
        `Negotiating the starting salary and benefits package for a job in ${loc}.`,
        `Asking strategic questions about company culture in ${loc}.`
      ],
      usefulPhrases: [
        'I have a solid background in...',
        'My key strengths include...',
      ],
      commonMistakes: [
        'Not having questions prepared for the interviewer at the end.',
      ],
      localExpressions: [
        'Notice period',
        'Perks'
      ]
    },
    {
      id: 'shopping',
      title: 'Shopping and Retail',
      beginnerScenarios: [
        `Asking for a different size or color of clothing in a store in ${loc}.`,
        `Asking if an item is on sale.`
      ],
      intermediateScenarios: [
        `Returning an unwanted item for a refund in ${loc}.`,
        `Explaining that an item is faulty.`
      ],
      advancedScenarios: [
        `Making a formal complaint about poor customer service in ${loc}.`,
        `Negotiating a discount on a damaged item.`
      ],
      usefulPhrases: [
        'Do you have this in a size medium?',
        'I\'d like to return this, please.',
      ],
      commonMistakes: [
        'Jumping the queue.',
      ],
      localExpressions: [
        'The till / The register',
        'Queue / Line'
      ]
    },
    {
      id: 'banking',
      title: 'Banking and Finance',
      beginnerScenarios: [
        `Opening a new bank account in a branch in ${loc}.`,
        `Asking for a balance check.`
      ],
      intermediateScenarios: [
        `Setting up a recurring payment or direct debit in ${loc}.`,
        `Applying for a credit card or small loan.`
      ],
      advancedScenarios: [
        `Applying for a mortgage and discussing interest rates with a bank in ${loc}.`,
        `Dealing with identity theft or fraud.`
      ],
      usefulPhrases: [
        'I\'d like to open a checking/current account.',
        'I need to set up a recurring payment.',
      ],
      commonMistakes: [
        'Confusing debit and credit payments.',
      ],
      localExpressions: [
        'Current account / Checking account',
        'ATM / Cash machine'
      ]
    },
    {
      id: 'restaurants',
      title: 'Restaurants and Cafés',
      beginnerScenarios: [
        `Ordering coffee in a busy café in ${loc}.`,
        `Asking for the bill/check at a restaurant in ${loc}.`
      ],
      intermediateScenarios: [
        `Disputing an incorrect bill at a restaurant in ${loc}.`,
        `Asking for dietary accommodations or allergy information.`
      ],
      advancedScenarios: [
        `Negotiating a booking for a large private event at a restaurant in ${loc}.`,
        `Handling poor service and asking to speak to the manager.`
      ],
      usefulPhrases: [
        'Could we get the bill, please?',
        'Does this contain any nuts?',
      ],
      commonMistakes: [
        'Not knowing the local tipping etiquette.',
      ],
      localExpressions: [
        'Bill / Check',
        'Takeaway / Takeout'
      ]
    },
    {
      id: 'small-talk',
      title: 'Small Talk',
      beginnerScenarios: [
        `Talking about the weather with a neighbor in ${loc}.`,
        `Talking about plans for the weekend.`
      ],
      intermediateScenarios: [
        `Discussing a recent news event or TV show with a local in ${loc}.`,
        `Giving recommendations for restaurants or activities in ${loc}.`
      ],
      advancedScenarios: [
        `Navigating a delicate or controversial topic gracefully in ${loc}.`,
        `Telling an engaging anecdote or story.`
      ],
      usefulPhrases: [
        'Lovely weather we\'re having, isn\'t it?',
        'What are you up to this weekend?',
      ],
      commonMistakes: [
        'Taking "How are you?" literally and giving a long answer.',
      ],
      localExpressions: [
        'Catch up later',
        'Have a good one'
      ]
    },
    {
      id: 'complaints',
      title: 'Complaints and Services',
      beginnerScenarios: [
        `Telling a waiter your food is cold in ${loc}.`,
        `Asking a neighbor to turn down their music politely.`
      ],
      intermediateScenarios: [
        `Calling a local internet provider in ${loc} about a terrible connection.`,
        `Complaining about poor service from a tradesperson.`
      ],
      advancedScenarios: [
        `Negotiating compensation for a major breach of contract in ${loc}.`,
        `Dealing with a difficult or aggressive customer service agent.`
      ],
      usefulPhrases: [
        'I\'m afraid there\'s a problem with...',
        'I\'d like to speak to the manager, please.',
      ],
      commonMistakes: [
        'Being overly aggressive instead of assertive.',
      ],
      localExpressions: [
        'Sort it out',
        'Out of order'
      ]
    }
  ];
};
