import type {
  BridgeOption,
  CircuitChallenge,
  CyberDefenseCase,
  MicroscopeSpecimen,
  SyllogismQuestion,
  VitalsCase,
} from '../types/game';

export const SYLLOGISM_QUESTIONS: SyllogismQuestion[] = [
  {
    id: 'syl-desk-cat',
    premise1: 'All cats have 4 legs.',
    premise2: 'My desk has 4 legs.',
    conclusion: 'Therefore, my desk is a cat!',
    isValid: false,
    fallacyName: 'Undistributed Middle (False Match)',
    explanation:
      'Haha, nope! Lots of things have 4 legs — dogs, tables, and chairs! Just because cats are in the "4-legged" group doesn\'t mean everything with 4 legs is a cat.',
  },
  {
    id: 'syl-peng-bird',
    premise1: 'All penguins are birds.',
    premise2: 'Puddles is a penguin.',
    conclusion: 'Therefore, Puddles is a bird!',
    isValid: true,
    explanation:
      'Spot on! Even though penguins can\'t fly, if ALL penguins are birds and Puddles is a penguin, then Puddles MUST be a bird. That\'s 100% airtight logic!',
  },
  {
    id: 'syl-pizza-cheese',
    premise1: 'Every cheese pizza is delicious.',
    premise2: 'Ice cream is delicious.',
    conclusion: 'Therefore, ice cream is a cheese pizza!',
    isValid: false,
    fallacyName: 'Shared Trait Fallacy',
    explanation:
      'Definitely NOT! Two totally different things can both be delicious without being the same food. Philosophers watch out for this exact sneaky logic trap!',
  },
  {
    id: 'syl-phd-doc',
    premise1: 'Everyone who earns a PhD can be called "Dr."',
    premise2: 'Elena Vance earned a PhD in Philosophy.',
    conclusion: 'Therefore, Elena Vance can be called "Dr."!',
    isValid: true,
    explanation:
      'Valid logic! That\'s why university professors in Philosophy, Biology, and Engineering are called "Dr." even though they aren\'t medical doctors!',
  },
];

export const MICROSCOPE_SPECIMENS: MicroscopeSpecimen[] = [
  {
    id: 'spec-onion',
    name: 'Onion Plant Cell',
    subtitle: 'Allium cepa epidermal slide',
    specimenType: 'plant-cell',
    optimalFocus: 32,
    tolerance: 9,
    primaryColor: '#4ade80',
    secondaryColor: '#166534',
    backgroundColor: '#052e16',
    discoveryFact:
      'Plant cells have sturdy rectangular "cell walls" stacked like bricks, which help plants stand up straight without any bones!',
    question: 'What gives these onion cells their neat, brick-like shape?',
    options: [
      'A stiff outer Cell Wall',
      'Tiny wooden bones',
      'Invisible magnets',
    ],
    correctIndex: 0,
    correctFeedback:
      'Correct! Plant cells have a rigid Cell Wall made of cellulose that protects the cell and gives it a boxy shape.',
  },
  {
    id: 'spec-amoeba',
    name: 'Pond Water Amoeba',
    subtitle: 'Single-celled freshwater organism',
    specimenType: 'amoeba',
    optimalFocus: 68,
    tolerance: 9,
    primaryColor: '#38bdf8',
    secondaryColor: '#0369a1',
    backgroundColor: '#082f49',
    discoveryFact:
      'An amoeba is a single living cell with no fixed shape! It stretches out jelly-like "false feet" (pseudopods) to crawl and grab snacks.',
    question: 'How does this single-celled amoeba move through pond water?',
    options: [
      'By spinning two metal propellers',
      'By stretching out flexible "false feet" (pseudopods)',
      'By hopping on tiny spider legs',
    ],
    correctIndex: 1,
    correctFeedback:
      'Nice observation! Amoebas ooze forward by extending stretchy pseudopods — biologists love watching them under live microscopes!',
  },
  {
    id: 'spec-bacteria',
    name: 'Bioluminescent Bacteria',
    subtitle: 'Vibrio fischeri glowing marine microbes',
    specimenType: 'bacteria',
    optimalFocus: 85,
    tolerance: 8,
    primaryColor: '#a3e635',
    secondaryColor: '#22d3ee',
    backgroundColor: '#020617',
    discoveryFact:
      'These tiny rod-shaped ocean bacteria make their own neon glow! Bobtail squid actually invite them to live inside their bodies as natural night-lights.',
    question: 'Why are university biology labs studying glowing bacteria like these?',
    options: [
      'To replace streetlights with giant puddles',
      'To use their natural glow to track how cells behave in medicine research',
      'Because they are actually tiny fireflies',
    ],
    correctIndex: 1,
    correctFeedback:
      'Brilliant! Scientists borrow glowing genes from ocean organisms to light up specific cells under microscopes and study how diseases heal.',
  },
];

export const BRIDGE_CHALLENGES: BridgeOption[] = [
  {
    id: 'bridge-wood-beam',
    name: 'Flat Wood Beam Bridge',
    designType: 'beam',
    material: 'wood',
    maxLoadTons: 10,
    truckLoadTons: 20,
    costLabel: '$ Low Cost',
    passes: false,
    summary: 'A simple flat plank of timber spanning the creek with no extra supports.',
    engineeringExplanation:
      'SNAP! A flat wooden beam concentrates all 20 tons right in the middle, where bending tension is strongest. Engineers use beam bridges only for short spans or light foot traffic!',
    stressOutcome: 'collapses',
  },
  {
    id: 'bridge-wood-arch',
    name: 'Timber Arch Bridge',
    designType: 'arch',
    material: 'wood',
    maxLoadTons: 18,
    truckLoadTons: 20,
    costLabel: '$$ Medium Cost',
    passes: false,
    summary: 'A curved wooden arch that pushes weight outward toward the sturdy riverbanks.',
    engineeringExplanation:
      'SO CLOSE! The arch shape distributes weight way better than a flat beam (holding 18 tons instead of 10!), but wood still bends and cracks under a 20-ton delivery truck. We need both a strong shape AND a stronger material!',
    stressOutcome: 'bends-and-cracks',
  },
  {
    id: 'bridge-steel-truss',
    name: 'Steel Triangle Truss Bridge',
    designType: 'truss',
    material: 'steel',
    maxLoadTons: 35,
    truckLoadTons: 20,
    costLabel: '$$$ Built to Last',
    passes: true,
    summary: 'Interlocking steel triangles that spread heavy loads evenly across every beam.',
    engineeringExplanation:
      'SUCCESS! Triangles are the strongest shape in structural engineering because they cannot wobble without changing side lengths. Combined with high-strength steel, this truss holds up to 35 tons — giving the 20-ton truck a huge safety margin!',
    stressOutcome: 'holds-steady',
  },
];

export const VITALS_CASES: VitalsCase[] = [
  {
    id: 'vitals-case-1',
    patientName: 'Jordan (13)',
    age: 13,
    avatarEmoji: '🏃',
    heartRateBpm: 82,
    tempFahrenheit: 101.8,
    spo2Percent: 99,
    symptoms: 'Feeling chilly, tired, and has a sore throat after soccer practice.',
    normalRangesHint: 'Normal Temp: ~98.6°F | Normal HR: 60–100 bpm | Normal SpO2: 95–100%',
    options: [
      {
        id: 'c1-opt1',
        label: 'Send Jordan back to soccer — vitals are totally normal',
        isCorrect: false,
        feedback:
          'Check the thermometer again! 101.8°F is a fever (normal is around 98.6°F). Jordan needs rest and care, not soccer!',
      },
      {
        id: 'c1-opt2',
        label: 'Alert the clinic provider about the fever, offer water & rest, and monitor temperature',
        isCorrect: true,
        feedback:
          'Great nursing call! Jordan\'s heart rate (82) and oxygen (99%) are normal, but 101.8°F is a clear fever. Hydrating, resting, and notifying the provider is the right move.',
      },
      {
        id: 'c1-opt3',
        label: 'Put Jordan on emergency oxygen right away',
        isCorrect: false,
        feedback:
          'Look at the SpO2 oxygen reading: 99% is super healthy! No emergency oxygen needed — the issue here is the 101.8°F fever.',
      },
    ],
  },
  {
    id: 'vitals-case-2',
    patientName: 'Ms. Alvarez (42)',
    age: 42,
    avatarEmoji: '😮‍💨',
    heartRateBpm: 112,
    tempFahrenheit: 98.4,
    spo2Percent: 90,
    symptoms: 'Short of breath and wheezing after walking through heavy pollen outside.',
    normalRangesHint: 'Normal Temp: ~98.6°F | Normal HR: 60–100 bpm | Normal SpO2: 95–100%',
    options: [
      {
        id: 'c2-opt1',
        label: 'Sit her upright, check for her asthma inhaler / start oxygen protocol, and call the doctor STAT',
        isCorrect: true,
        feedback:
          'Awesome ER instinct! Her oxygen (SpO2) dropped to 90% (below 95%) and her heart is racing at 112 bpm to compensate. Sitting upright and getting breathing help immediately is lifesaving!',
      },
      {
        id: 'c2-opt2',
        label: 'Give her an ice pack for a high fever',
        isCorrect: false,
        feedback:
          'Her temperature is 98.4°F — totally normal! The urgent warning sign is her low oxygen (90%) and wheezing.',
      },
      {
        id: 'c2-opt3',
        label: 'Ask her to lie flat on her back and take a nap',
        isCorrect: false,
        feedback:
          'Lying flat actually makes it harder to breathe when someone is wheezing with 90% oxygen! Sitting upright opens the airways.',
      },
    ],
  },
  {
    id: 'vitals-case-3',
    patientName: 'Sam (16)',
    age: 16,
    avatarEmoji: '🏀',
    heartRateBpm: 74,
    tempFahrenheit: 98.6,
    spo2Percent: 99,
    symptoms: 'Here for a school sports physical! Feels great and ready for basketball season.',
    normalRangesHint: 'Normal Temp: ~98.6°F | Normal HR: 60–100 bpm | Normal SpO2: 95–100%',
    options: [
      {
        id: 'c3-opt1',
        label: 'Rush Sam to the emergency room',
        isCorrect: false,
        feedback:
          'Take a deep breath and double-check the numbers! HR 74, Temp 98.6°F, and SpO2 99% are textbook healthy!',
      },
      {
        id: 'c3-opt2',
        label: 'Chart all vitals as healthy & normal, and clear Sam for the doctor\'s sports checkup',
        isCorrect: true,
        feedback:
          'Spot on! Part of being a great nurse is recognizing healthy baseline vitals (74 bpm, 98.6°F, 99% SpO2) and documenting them accurately.',
      },
      {
        id: 'c3-opt3',
        label: 'Give fever medicine just in case',
        isCorrect: false,
        feedback:
          'Nurses never give medication unless a patient actually needs it! At 98.6°F, Sam has no fever at all.',
      },
    ],
  },
];

export const CIRCUIT_PUZZLE: CircuitChallenge = {
  id: 'circuit-workshop-panel',
  title: '40-Amp Workshop Breaker Panel',
  instructions:
    'Flip the right circuit switches to safely run the CNC Metal-Cutting Job without exceeding the 40-amp main breaker limit!',
  maxAmps: 40,
  targetScenario:
    'Power the Workshop Lights, the Safety Exhaust Fan, and the CNC Lathe at the same time — while keeping the total load at or under 40 amps.',
  requiredCircuitIds: ['lights', 'fan', 'cnc-lathe'],
  circuits: [
    {
      id: 'lights',
      name: 'Workshop Lights',
      emoji: '💡',
      amps: 8,
      description: 'Bright LED shop lighting so you can see measurements safely.',
      requiredForTask: true,
    },
    {
      id: 'fan',
      name: 'Safety Exhaust Fan',
      emoji: '🌀',
      amps: 7,
      description: 'Clears dust and keeps workshop air fresh and safe to breathe.',
      requiredForTask: true,
    },
    {
      id: 'cnc-lathe',
      name: 'CNC Precision Lathe',
      emoji: '⚙️',
      amps: 20,
      description: 'Computer-guided metal cutting machine for today\'s project.',
      requiredForTask: true,
    },
    {
      id: 'welder',
      name: 'Heavy Arc Welder',
      emoji: '🔥',
      amps: 25,
      description: 'High-power welder — uses huge current and should run on its own turn!',
      requiredForTask: false,
    },
  ],
  successExplanation:
    'BOOM — safe power! Lights (8A) + Safety Fan (7A) + CNC Lathe (20A) = 35 amps, leaving a safe 5-amp buffer under the 40A breaker. Master electricians always balance heavy machines like the 25A Welder so circuits never overheat or trip!',
  overloadMessage:
    'BREAKER TRIPPED! Total load is over 40 amps! Turn off a heavy machine that isn\'t needed for the CNC cutting job so the wires stay cool and safe.',
};

export const CYBER_DEFENSE_CASES: CyberDefenseCase[] = [
  {
    id: 'cyber-phish-password',
    sender: 'it-helpdesk@harb0rview-verify-now.net',
    subject: 'URGENT: Account Locked in 15 Minutes — Reset Password NOW!',
    preview:
      'Dear Student, your campus login will be PERMANENTLY DELETED in 15 minutes unless you click the link below and type your current password and student ID.',
    clue: 'Check the sender domain: "harb0rview-verify-now.net" uses a zero instead of "o" and is NOT an official .edu address!',
    isPhishing: true,
    explanation:
      'PHISHING BLOCKED! Classic attack tactics: a lookalike domain ("harb0rview" with a zero + ".net"), fake 15-minute panic urgency, and asking you to type your password into an external link. Real IT teams NEVER ask for your password by email!',
  },
  {
    id: 'cyber-safe-advising',
    sender: 'smorales@harborview.edu',
    subject: 'Reminder: 2+2 Transfer Workshop Tomorrow at 3:30 PM',
    preview:
      'Hi everyone! Just a friendly reminder that our 2+2 Transfer Workshop is tomorrow in Student Success Hall (Room 104). Bring your course checklist — no login or payment required!',
    clue: 'Verified official "@harborview.edu" sender, calm tone, specific campus room, and zero suspicious links or password requests.',
    isPhishing: false,
    explanation:
      'SAFE MESSAGE! This is a legitimate campus email from Advisor Samira Morales at the real "@harborview.edu" domain — no urgent threats, no sketchy links, and no request for private credentials.',
  },
  {
    id: 'cyber-phish-hospital-invoice',
    sender: 'payroll-bonus@harborview-general-hr.co',
    subject: 'Action Required: Open Attached PDF to Claim $450 Clinical Stipend',
    preview:
      'Congratulations Nursing Intern! Open the attached "Stipend_Claim_Form.pdf.exe" and enter your bank routing number today to receive your $450 bonus.',
    clue: 'Look closely at the attachment filename ("Stipend_Claim_Form.pdf.exe" — a hidden executable program!) and the unofficial ".co" domain.',
    isPhishing: true,
    explanation:
      'PHISHING BLOCKED! Double-extension files like ".pdf.exe" are malware disguised as a PDF, and hospitals never ask interns to email bank numbers to a random ".co" address. Good catch protecting the hospital network!',
  },
  {
    id: 'cyber-safe-lab-schedule',
    sender: 'clinical-coord@harborviewgeneral.org',
    subject: 'Updated Friday Orientation Check-In for Nursing Students',
    preview:
      'Welcome Harborview Nursing cohort! Please check in at the Hospital Main Lobby desk at 7:45 AM Friday with your student photo badge. Reply to this email or call our main desk if you have questions.',
    clue: 'Matches the real partner hospital domain ("@harborviewgeneral.org"), asks for normal in-person badge check-in, and has no shady attachments or links.',
    isPhishing: false,
    explanation:
      'SAFE MESSAGE! Legitimate hospital clinical coordinators send clear in-person check-in instructions from their official ".org" domain without demanding passwords, wire transfers, or mystery downloads.',
  },
];
