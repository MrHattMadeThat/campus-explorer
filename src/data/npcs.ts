import type { NpcData } from '../types/game';

export const NPCS: Record<string, NpcData> = {
  maya: {
    id: 'maya',
    name: 'Maya Chen',
    title: 'Senior Peer Guide (Biology Major)',
    roleBadge: 'Student Guide',
    campus: 'university',
    sceneId: 'uni-orientation',
    introGreeting:
      "Welcome to Maplewood University! I'm Maya — I'm a senior and the first person in my family to go to college. People always think a university is just 'bigger high school,' so I love showing visitors what actually happens here!",
    outfitColor: '#d97706',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#f3cfb3',
    accentColor: '#fef3c7',
    castModel: 'char_pilot',
    unlocksGlossary: ['bachelors', 'major'],
    qa: [
      {
        id: 'maya-what-is-uni',
        question: 'What actually IS a university?',
        answer:
          "A university is a big school where you earn a 4-year Bachelor's degree, and older students can also earn Master's degrees and PhDs. What makes a university special is that it's a discovery factory — professors aren't just teachers, they're researchers inventing new knowledge, and students get to learn right next to them!",
        unlocksGlossary: ['bachelors', 'researcher'],
      },
      {
        id: 'maya-majors-minors',
        question: 'How do majors and minors work?',
        answer:
          "Your 'major' is your main subject — mine is Biology! About half your classes are in your major, and the other half let you explore writing, history, art, or math. You can also add a 'minor,' which is a smaller focus on a second interest (mine is Spanish). And you don't even have to pick your major on day one!",
        unlocksGlossary: ['major', 'syllabus'],
      },
      {
        id: 'maya-degrees',
        question: "What's the difference between a Bachelor's, Master's, and PhD?",
        answer:
          "Think of them like levels in a game: a Bachelor's degree takes about 4 years after high school. After that, some people do 1–2 more years for a Master's degree to specialize even more. A PhD takes 4–6 years of original research — and once you finish a PhD in ANY subject, people call you 'Dr.'!",
        unlocksGlossary: ['bachelors', 'phd', 'grad-student'],
      },
      {
        id: 'maya-profs',
        question: 'Why are university professors different from middle school teachers?',
        answer:
          "Great question! Your middle school teachers spend almost all day teaching you. At a university, most professors spend the majority of their time doing research — running labs, writing books, and discovering new things. They teach a few classes a week and hold 'Office Hours' where you can drop in for free help!",
        unlocksGlossary: ['researcher', 'office-hours'],
      },
    ],
    checkQuestion: {
      question:
        'How is a university professor’s day mostly different from a middle school teacher’s?',
      options: [
        'Professors spend most of their time doing research and only teach a few classes a week.',
        'Professors teach 7 classes a day and never do outside projects.',
        'Professors only grade homework and never meet with students.',
      ],
      correctIndex: 0,
      hintQaId: 'maya-profs',
      feedback:
        'Spot on! University professors are researchers first — they teach a few classes and hold Office Hours for drop-in help.',
    },
  },

  'dr-vance': {
    id: 'dr-vance',
    name: 'Dr. Elena Vance',
    title: 'Professor of Philosophy',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-philosophy',
    introGreeting:
      "Hi! I'm Dr. Vance. I'm a doctor because I got a PhD in Epistemology, which is a Philosophy degree — not a medical doctor! Epistemology is the study of how we know what's true and how we avoid getting tricked by bad arguments.",
    outfitColor: '#6d28d9',
    pantsColor: '#334155',
    hairColor: '#451a03',
    skinColor: '#f5d0b5',
    accentColor: '#ede9fe',
    hasGlasses: true,
    castModel: 'ped_elder_a',
    unlocksGlossary: ['phd', 'researcher'],
    qa: [
      {
        id: 'vance-jobs',
        question: 'What kind of jobs can I get with this degree?',
        answer:
          "Philosophy majors are famous for being super sharp thinkers and writers! Graduates become lawyers, AI ethics advisors (helping tech companies make fair software), journalists, diplomats, policy analysts, teachers, and business leaders. Almost any career that needs clear logic and strong communication loves Philosophy majors.",
        unlocksGlossary: ['major'],
      },
      {
        id: 'vance-researcher',
        question: 'Why would someone want to be a researcher?',
        answer:
          "Here's a big secret about universities: research is actually the main job of most university professors, not just teaching! I became a researcher because I love wrestling with puzzles nobody has solved yet — like 'How should humans decide whether to trust an AI?' Getting paid to ask big questions and share new ideas with the world is awesome.",
        unlocksGlossary: ['researcher', 'phd'],
      },
      {
        id: 'vance-day',
        question: 'What do you actually do all day?',
        answer:
          "I only teach classes about 6 hours a week! The rest of my week, I'm reading new articles, writing research papers and books, debating ideas with other philosophers around the world, advising graduate students, and chatting with undergrads during my office hours.",
        unlocksGlossary: ['office-hours', 'grad-student'],
      },
      {
        id: 'vance-length',
        question: 'How long does it take to get a degree here?',
        answer:
          "A Bachelor's degree in Philosophy takes 4 years of full-time study — or just 2 years here if you transfer from a community college! If someone wants to become a university professor and researcher like me, they go on to earn a PhD, which takes about 5 to 6 more years after that.",
        unlocksGlossary: ['bachelors', 'phd', 'transfer'],
      },
    ],
    checkQuestion: {
      question: 'Why do students call Philosophy professor Elena Vance "Dr."?',
      options: [
        'She earned a PhD — a doctoral research degree in Philosophy.',
        'She is a medical doctor who works at the campus clinic.',
        'Every teacher at a university automatically gets called "Dr."',
      ],
      correctIndex: 0,
      hintQaId: 'vance-length',
      feedback:
        'Exactly! Anyone who earns a PhD in any subject — Philosophy, Biology, History, or Engineering — earns the title "Dr."',
    },
  },

  'dr-okafor': {
    id: 'dr-okafor',
    name: 'Dr. Marcus Okafor',
    title: 'Professor of Cellular Biology',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-biology',
    introGreeting:
      "Hi! I'm Dr. Okafor. I'm a doctor because I got a PhD in Cellular Biology, a Biology degree! Even though I wear a lab coat, I don't treat patients in a clinic — I study how tiny cells heal themselves so future medicines can work better.",
    outfitColor: '#f8fafc',
    pantsColor: '#1e3a5f',
    hairColor: '#111827',
    skinColor: '#7c4a2d',
    accentColor: '#10b981',
    hasGlasses: true,
    castModel: 'ped_adult_b',
    unlocksGlossary: ['phd', 'researcher'],
    qa: [
      {
        id: 'okafor-jobs',
        question: 'What kind of jobs can I get with this degree?',
        answer:
          "A Biology degree opens tons of doors! Some students go on to medical school, dental school, or vet school. Others jump straight into jobs as wildlife biologists, genetics lab technicians, vaccine researchers, park rangers, forensic scientists, or environmental protectors.",
        unlocksGlossary: ['bachelors', 'major'],
      },
      {
        id: 'okafor-researcher',
        question: 'Why would someone want to be a researcher?',
        answer:
          "Remember, research is the main job of most university professors — teaching is only part of what we do! I chose research because there is nothing like looking through a microscope and being the very first human on Earth to notice how a cell reacts to a new treatment.",
        unlocksGlossary: ['researcher', 'grant'],
      },
      {
        id: 'okafor-day',
        question: 'What do you actually do all day?',
        answer:
          "Most of my day is spent running this research lab! I design experiments, help my graduate students analyze microscope data, write grant proposals to win funding for our lab equipment, and publish our discoveries in science journals. Plus I teach two Biology classes each semester!",
        unlocksGlossary: ['grant', 'grad-student'],
      },
      {
        id: 'okafor-length',
        question: 'How long does it take to get a degree here?',
        answer:
          "A Bachelor of Science (B.S.) in Biology takes 4 years (or 2 years after transferring from a community college). Many students even get paid to help in labs like mine while they're undergrads! Earning a PhD to lead your own lab takes about 5 more years after your Bachelor's.",
        unlocksGlossary: ['bachelors', 'phd', 'grad-student'],
      },
    ],
    checkQuestion: {
      question: 'What does Dr. Okafor spend most of his workday doing?',
      options: [
        'Running his cellular biology research lab, designing experiments, and mentoring grad students.',
        'Treating patients in the campus hospital emergency room.',
        'Lecturing in a classroom from 8 AM to 4 PM every day.',
      ],
      correctIndex: 0,
      hintQaId: 'okafor-day',
      feedback:
        'Nailed it! Even in a lab coat, Dr. Okafor is a research scientist — and undergrads can even get paid to help in labs like his!',
    },
  },

  'dr-nair': {
    id: 'dr-nair',
    name: 'Dr. Priya Nair',
    title: 'Professor of Structural Engineering',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-engineering',
    introGreeting:
      "Hi! I'm Dr. Nair. I'm a doctor because I got a PhD in Structural Engineering, an Engineering degree! My team figures out how to design bridges and skyscrapers that stay safe during earthquakes and heavy storms.",
    outfitColor: '#1d4ed8',
    pantsColor: '#1f2937',
    hairColor: '#0f172a',
    skinColor: '#b97a56',
    accentColor: '#dbeafe',
    castModel: 'ped_adult_a',
    unlocksGlossary: ['phd', 'researcher'],
    qa: [
      {
        id: 'nair-jobs',
        question: 'What kind of jobs can I get with this degree?',
        answer:
          "Engineers are problem-solvers who build the modern world! With an Engineering degree, you can design earthquake-safe bridges, electric cars, spacecraft, clean-energy wind turbines, medical prosthetics, or video game hardware. Companies recruit engineering graduates right out of college!",
        unlocksGlossary: ['bachelors', 'major'],
      },
      {
        id: 'nair-researcher',
        question: 'Why would someone want to be a researcher?',
        answer:
          "Just like my colleagues in Philosophy and Biology, my main job at this university is research, not just lecturing! I became an engineering researcher because I wanted to invent brand-new materials — like self-healing concrete — that regular construction companies don't have time to test yet.",
        unlocksGlossary: ['researcher', 'grant'],
      },
      {
        id: 'nair-day',
        question: 'What do you actually do all day?',
        answer:
          "In the morning I might run computer simulations or stress-test a steel truss until it snaps (on purpose!) to measure its exact limits. In the afternoon I meet with my grad students, partner with city bridge engineers, apply for research grants, and teach a structural design class.",
        unlocksGlossary: ['grad-student', 'grant', 'office-hours'],
      },
      {
        id: 'nair-length',
        question: 'How long does it take to get a degree here?',
        answer:
          "A Bachelor's degree in Engineering takes 4 years — and you can get a great, well-paying engineering job right after those 4 years! Many students start with 2 years of math and physics at a community college first, then transfer here. A Master's adds 1–2 years, and a PhD for research adds 4–5 years.",
        unlocksGlossary: ['bachelors', 'transfer', 'phd'],
      },
    ],
    checkQuestion: {
      question: 'What is one way students can save money on a 4-year Engineering degree?',
      options: [
        'Start with 2 years of math and physics at a community college, then transfer.',
        'Skip math classes and only take art electives for the first two years.',
        'Wait until you earn a PhD before applying for any engineering jobs.',
      ],
      correctIndex: 0,
      hintQaId: 'nair-length',
      feedback:
        'Yes! Many engineers start at a community college and transfer for years 3 and 4 — and you can get hired right after a 4-year Bachelor’s.',
    },
  },

  samira: {
    id: 'samira',
    name: 'Samira Morales',
    title: 'Transfer & Career Pathway Advisor',
    roleBadge: 'CC Advisor',
    campus: 'community-college',
    sceneId: 'cc-transfer',
    introGreeting:
      "Hey there! Welcome to Harborview Community College! I'm Samira, and I help students plan their futures without going broke. Community college is one of the best-kept secrets in education — let me show you why!",
    outfitColor: '#0e7490',
    pantsColor: '#1e293b',
    hairColor: '#27170d',
    skinColor: '#d9a077',
    accentColor: '#cffafe',
    castModel: 'ped_adult_c',
    unlocksGlossary: ['associates', 'certificate', 'transfer'],
    qa: [
      {
        id: 'samira-what-is-cc',
        question: 'How is a Community College different from a University?',
        answer:
          "Great question! A community college is a local 2-year college with much smaller classes, way lower tuition, and instructors whose #1 job is teaching YOU — not doing university research! Anyone with a high school diploma or GED is welcome here, and you can train for a great career in 1–2 years OR start your path to a 4-year university.",
        unlocksGlossary: ['associates', 'cte'],
      },
      {
        id: 'samira-2plus2',
        question: 'What is the "2+2 Transfer Path"?',
        answer:
          "It's a total life hack! You take your first 2 years of college classes right here at Harborview (earning an Associate's degree and saving tens of thousands of dollars), and then you transfer directly into Maplewood University as a junior for years 3 and 4. At graduation, your Bachelor's diploma looks 100% identical!",
        unlocksGlossary: ['transfer', 'associates', 'bachelors'],
      },
      {
        id: 'samira-certs',
        question: 'What if I want to start working and earning money faster?',
        answer:
          "Then Career Certificates and 2-year Applied Associate's degrees are made for you! In 6 months to 2 years, you can get certified as a Registered Nurse, Electrician, Welder, Paramedic, Dental Hygienist, or Cybersecurity Tech — and step straight into a high-demand, well-paying job!",
        unlocksGlossary: ['certificate', 'cte'],
      },
      {
        id: 'samira-cost',
        question: 'Can first-generation students afford college?',
        answer:
          "YES! Community college tuition is a fraction of a university's, and in many states it's even free for first-time students. Plus, federal Pell Grants and scholarships give you money you NEVER have to pay back. My job is literally to help you find every single dollar of aid!",
        unlocksGlossary: ['grant', 'office-hours'],
      },
    ],
    checkQuestion: {
      question: 'How does the "2+2 Transfer Path" work?',
      options: [
        'Take your first 2 years at a community college to save money, then transfer to a university for years 3 and 4.',
        'Take 2 classes in the morning and 2 classes at night to graduate in one year.',
        'Go to a university for 2 years and then transfer to a high school for 2 years.',
      ],
      correctIndex: 0,
      hintQaId: 'samira-2plus2',
      feedback:
        'You got it! You save tens of thousands of dollars on years 1–2, and your final 4-year Bachelor’s diploma looks 100% identical!',
    },
  },

  'prof-brooks': {
    id: 'prof-brooks',
    name: 'Prof. Devon Brooks, RN, MSN',
    title: 'Nursing Instructor & Former ER Nurse',
    roleBadge: 'CC Faculty',
    campus: 'community-college',
    sceneId: 'cc-nursing',
    introGreeting:
      "Welcome to the Nursing Simulation Lab! I'm Professor Brooks. Notice I don't go by 'Dr.' — unlike university PhD researchers, I have a Master's degree in Nursing and spent 12 years working in a busy hospital ER! Here at a community college, my #1 job is teaching you hands-on skills.",
    outfitColor: '#0f766e',
    pantsColor: '#115e59',
    hairColor: '#1f2937',
    skinColor: '#8d5524',
    accentColor: '#fecdd3',
    castModel: 'ped_adult_a',
    unlocksGlossary: ['associates', 'cte'],
    qa: [
      {
        id: 'brooks-jobs',
        question: 'What kind of jobs can I get with this degree?',
        answer:
          "With a 2-year Associate Degree in Nursing (ADN) from Harborview, you take the national license exam and become a real Registered Nurse (RN)! You can work in hospitals, school clinics, emergency rooms, or pediatrics — and many hospitals will even pay for you to finish your Bachelor's online later!",
        unlocksGlossary: ['associates', 'transfer'],
      },
      {
        id: 'brooks-vs-uni',
        question: 'How is your job different from a university professor?',
        answer:
          "University professors spend most of their week writing research papers and running science labs. My job is 100% focused on teaching students! Our classes have only 15–20 students, so I know every student's name and coach you step-by-step until you feel confident caring for real patients.",
        unlocksGlossary: ['office-hours', 'cte'],
      },
      {
        id: 'brooks-day',
        question: 'What do students actually do in this program?',
        answer:
          "You don't just sit in a giant lecture hall! You practice checking vital signs, giving safe medications, and solving emergencies right here in our simulation lab — and then you go to real local hospitals with me to care for real patients while you learn!",
        unlocksGlossary: ['syllabus', 'cte'],
      },
      {
        id: 'brooks-length',
        question: 'How long does it take to become a nurse here?',
        answer:
          "Once you finish a few starter science classes, the Nursing program itself takes 2 years! We also offer shorter 1-semester and 1-year health certificates — like EMT (Paramedic) and Medical Assisting — if you want to start working in healthcare even sooner.",
        unlocksGlossary: ['associates', 'certificate'],
      },
    ],
    checkQuestion: {
      question: 'What is Prof. Brooks’s #1 focus at Harborview Community College?',
      options: [
        'Teaching small hands-on classes and coaching students in the simulation lab and hospitals.',
        'Writing university research papers and rarely teaching classes.',
        'Only lecturing to 300 students in a giant auditorium.',
      ],
      correctIndex: 0,
      hintQaId: 'brooks-vs-uni',
      feedback:
        'Spot on! Community college faculty focus 100% on teaching and hands-on coaching in small classes of 15–20 students.',
    },
  },

  'inst-reyes': {
    id: 'inst-reyes',
    name: 'Instructor Carlos Reyes',
    title: 'Master Electrician & Applied Tech Instructor',
    roleBadge: 'Master Trades',
    campus: 'community-college',
    sceneId: 'cc-trades',
    introGreeting:
      "Hey, grab some safety glasses and come on in! I'm Carlos Reyes. Before I became a full-time community college instructor, I spent 15 years as a master electrician and factory robotics tech. My #1 job here is teaching you real, hands-on skills that employers are desperate to hire!",
    outfitColor: '#c2410c',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#c68652',
    accentColor: '#fed7aa',
    castModel: 'ped_elder_b',
    unlocksGlossary: ['certificate', 'cte'],
    qa: [
      {
        id: 'reyes-jobs',
        question: 'What kind of jobs can I get in Skilled Trades & Tech?',
        answer:
          "Every modern city runs on skilled trades! You can become a licensed electrician, solar panel installer, robotics technician, CNC machinist, welder, HVAC specialist, or cybersecurity tech. Many of my graduates earn awesome salaries right out of college — often with zero student debt!",
        unlocksGlossary: ['cte', 'certificate'],
      },
      {
        id: 'reyes-vs-uni',
        question: 'Why teach at a community college instead of a university?',
        answer:
          "Because here, we learn by building! I don't spend my days writing research papers like a university PhD — I spend my days right beside you at the workbench, showing you how to wire panels safely, troubleshoot robots, and read real blueprints.",
        unlocksGlossary: ['cte', 'office-hours'],
      },
      {
        id: 'reyes-apprenticeship',
        question: 'What is an apprenticeship?',
        answer:
          "An apprenticeship is one of the coolest deals out there: you actually get PAID to learn on the job alongside experienced pros while taking classes here at Harborview! By the time you finish, you have real work experience, a college credential, and a full-time career.",
        unlocksGlossary: ['certificate', 'associates'],
      },
      {
        id: 'reyes-length',
        question: 'How long does it take to get a certificate or degree here?',
        answer:
          "Many hands-on Career Certificates take just 6 months to 1 year, and a full Applied Associate's degree in Electrical or Robotics Tech takes 2 years. And if you ever decide later that you want a 4-year Engineering degree, you can even transfer credits to a university!",
        unlocksGlossary: ['certificate', 'associates', 'transfer'],
      },
    ],
    checkQuestion: {
      question: 'What makes an apprenticeship such a great deal for trades students?',
      options: [
        'You get paid to learn on the job alongside experienced pros while taking college classes.',
        'You pay extra tuition to watch online videos without touching real tools.',
        'It requires finishing a 4-year PhD before you can start working.',
      ],
      correctIndex: 0,
      hintQaId: 'reyes-apprenticeship',
      feedback:
        'Awesome! Apprenticeships let you earn real pay, gain experience, and finish your college credential at the same time.',
    },
  },

  rosa: {
    id: 'rosa',
    name: 'Rosa Delgado',
    title: 'Financial Aid & Scholarships Counselor',
    roleBadge: 'Scholarships',
    campus: 'university',
    sceneId: 'uni-scholarships',
    introGreeting:
      "Hola! Welcome to the Financial Aid & Scholarships desk — I'm Rosa. A lot of students look at college prices online and think, 'No way can my family afford that!' My favorite part of my job is showing you all the free money and smart options that make college way more affordable than the price tag looks.",
    outfitColor: '#0d9488',
    pantsColor: '#1e293b',
    hairColor: '#27170d',
    skinColor: '#d49a72',
    accentColor: '#ccfbf1',
    hasGlasses: true,
    castModel: 'ped_adult_c',
    unlocksGlossary: ['scholarship', 'fafsa', 'work-study', 'grant'],
    qa: [
      {
        id: 'rosa-how-scholarships-work',
        question: 'How do scholarships actually work — do you have to be a straight-A genius?',
        answer:
          "Not at all! A scholarship is free money for college that you NEVER have to pay back. Some are 'merit' scholarships for grades, sports, music, or leadership, while others are based on financial need, your major, being first-generation, or writing a short essay. Even local clubs, libraries, and neighborhood businesses give out scholarships — and smaller local ones have way less competition!",
        unlocksGlossary: ['scholarship'],
      },
      {
        id: 'rosa-aid-types',
        question: "What's the difference between grants, scholarships, work-study, and loans?",
        answer:
          "Think of it in two buckets: FREE money vs. BORROWED money. Grants (like federal Pell Grants) and Scholarships are 100% free money you never repay! Work-Study is a flexible part-time campus job — like working at the library or coffee bar — that pays you while fitting around your classes. Loans are borrowed money you DO have to pay back later with interest, so we always look for free grants and scholarships first!",
        unlocksGlossary: ['grant', 'scholarship', 'work-study'],
      },
      {
        id: 'rosa-what-is-fafsa',
        question: 'What is the FAFSA everyone talks about?',
        answer:
          "FAFSA stands for 'Free Application for Federal Student Aid.' It's a free form students and families fill out during senior year of high school (and each year of college). That one form unlocks federal Pell Grants, state grants, work-study jobs, and tons of university scholarships. Even if you think you won't qualify, ALWAYS fill it out — it's literally the golden key to college aid!",
        unlocksGlossary: ['fafsa', 'grant'],
      },
      {
        id: 'rosa-sticker-vs-net',
        question: 'Why do people say "sticker price" is different from what you actually pay?',
        answer:
          "The 'sticker price' is the full list cost you see on a college website — kind of like the price tag on a car before any discounts. Your 'net price' is what you actually pay AFTER subtracting grants and scholarships! For many families, the net price is less than half the sticker price — and combining scholarships with the 2+2 community college transfer path can save tens of thousands of dollars.",
        unlocksGlossary: ['scholarship', 'transfer'],
      },
    ],
    checkQuestion: {
      question: 'Which two types of financial aid are FREE money you never have to pay back?',
      options: [
        'Grants and Scholarships',
        'Student Loans and Credit Cards',
        'Sticker Price and Tuition Fees',
      ],
      correctIndex: 0,
      hintQaId: 'rosa-aid-types',
      feedback:
        'Exactly right! Always look for free Grants and Scholarships (starting with the FAFSA) before ever considering loans.',
    },
  },

  'coach-alvarez': {
    id: 'coach-alvarez',
    name: 'Coach Jordan Alvarez',
    title: 'Athletics & Campus Rec Director',
    roleBadge: 'Coach & Rec',
    campus: 'university',
    sceneId: 'uni-rec-center',
    introGreeting:
      "Hey, welcome to Maplewood Rec Center! I'm Coach Alvarez. Whether you dream of playing under stadium lights or you've never touched a basketball in your life, college sports and campus recreation have a spot for YOU. Let's talk about how athletics and wellness work on campus!",
    outfitColor: '#dc2626',
    pantsColor: '#1e293b',
    hairColor: '#1c1917',
    skinColor: '#c68652',
    accentColor: '#fee2e2',
    castModel: 'ped_adult_b',
    unlocksGlossary: ['intramurals', 'scholarship', 'major'],
    qa: [
      {
        id: 'alvarez-varsity-club-intra',
        question: "What's the difference between Varsity, Club, and Intramural sports?",
        answer:
          "College sports have three awesome levels! Varsity (like NCAA teams) is the highest level — athletes compete against other universities and travel to away games. Club sports are student-run teams that still travel and compete, just with a lighter schedule. And Intramurals are fun, laid-back leagues right here on campus where ANYONE can play — basketball, soccer, volleyball, even ultimate frisbee or esports — no tryouts needed!",
        unlocksGlossary: ['intramurals'],
      },
      {
        id: 'alvarez-scholarships-balance',
        question: 'How do athletic scholarships work — and how do athletes keep up with classes?',
        answer:
          "Varsity athletes at many universities can earn partial or full athletic scholarships that help pay for tuition, housing, and books. But remember the word 'student-athlete' — student comes first! Athletes still choose a real major, get free academic tutoring, and work with advisors to balance morning practice with labs and exams.",
        unlocksGlossary: ['scholarship', 'major'],
      },
      {
        id: 'alvarez-inside-rec',
        question: "What's inside a college Rec Center if I'm not on a team?",
        answer:
          "Your student ID is usually your all-access pass! Most university rec centers have basketball courts, weight rooms, indoor tracks, yoga or dance classes, climbing walls, and free pickup games. It's honestly one of the easiest places on campus to de-stress after a tough exam and make friends from totally different majors!",
        unlocksGlossary: ['intramurals'],
      },
      {
        id: 'alvarez-sports-careers',
        question: 'Can you actually study sports and turn it into a career?',
        answer:
          "100% yes! Even if you never go pro, the sports world needs tons of college-trained pros. You can major in Kinesiology (the science of human movement), Athletic Training, Physical Therapy, Sports Management, or Sports Broadcast Journalism — working with pro teams, hospitals, schools, or fitness tech companies!",
        unlocksGlossary: ['major', 'bachelors'],
      },
    ],
    checkQuestion: {
      question: 'Which level of college sports lets ANY student play for fun with no tryouts?',
      options: [
        'Intramural sports',
        'NCAA Varsity sports',
        'Professional Minor League sports',
      ],
      correctIndex: 0,
      hintQaId: 'alvarez-varsity-club-intra',
      feedback:
        'You got it! Intramurals are laid-back campus leagues where anyone can join — from basketball and soccer to esports!',
    },
  },

  nadia: {
    id: 'nadia',
    name: 'Nadia Osei',
    title: 'Student Clubs & Study Abroad Coordinator',
    roleBadge: 'Clubs & Abroad',
    campus: 'university',
    sceneId: 'uni-clubs',
    introGreeting:
      "Hey, welcome to the Clubs & Study Abroad Lounge! I'm Nadia. College isn't just lectures and textbooks — some of your best memories, friendships, and career breakthroughs happen in student clubs, paid internships, and even studying in another country!",
    outfitColor: '#f59e0b',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#7c4a2d',
    accentColor: '#fef3c7',
    castModel: 'ped_adult_c',
    unlocksGlossary: ['study-abroad', 'internship', 'scholarship'],
    qa: [
      {
        id: 'nadia-clubs',
        question: 'How do students make friends and join clubs in college?',
        answer:
          "During the first week of college, we host a giant Club Fair on the Quad with over 100 student-run clubs! There's everything from Robotics, Anime, and Chess to First-Gen Student Alliance, Outdoor Hiking, and Baking Club. Showing up to a club meeting is honestly the easiest way to find your people — and if a club doesn't exist yet, you can start your own with just 3 friends!",
        unlocksGlossary: ['intramurals'],
      },
      {
        id: 'nadia-study-abroad',
        question: 'What is Study Abroad — can regular students really study in another country?',
        answer:
          "YES! Study Abroad means you take real college classes for a summer or a full semester in another country — like Japan, Spain, Ghana, or Costa Rica — and all those credits count right toward your degree! You don't even have to speak another language first, because tons of partner universities teach classes in English.",
        unlocksGlossary: ['study-abroad'],
      },
      {
        id: 'nadia-abroad-cost',
        question: 'Isn\'t studying abroad super expensive?',
        answer:
          "That's the #1 myth I bust every day! Your regular financial aid and Pell Grants usually travel WITH you, and there are special scholarships — like the Benjamin A. Gilman Scholarship — made specifically for first-gen and Pell-eligible students to cover flights and housing. Many students pay about the same as a normal semester on campus!",
        unlocksGlossary: ['study-abroad', 'scholarship', 'grant'],
      },
      {
        id: 'nadia-internships',
        question: 'How do internships work while you\'re still in college?',
        answer:
          "An internship is a short-term real-world job — usually over the summer or part-time during the semester — where you test-drive a career at a hospital, tech company, museum, or studio. Lots of internships are PAID, some even count for college credit, and many students get full-time job offers from their internship before they even graduate!",
        unlocksGlossary: ['internship', 'work-study'],
      },
    ],
    checkQuestion: {
      question: 'What is true about paying for Study Abroad?',
      options: [
        'Your regular financial aid and special scholarships can often cover it, so it can cost about the same as a normal semester.',
        'You can only study abroad if you already speak three languages fluently.',
        'Credits earned while studying abroad never count toward your degree.',
      ],
      correctIndex: 0,
      hintQaId: 'nadia-abroad-cost',
      feedback:
        'Myth busted! Regular aid, Pell Grants, and programs like the Gilman Scholarship help make Study Abroad affordable.',
    },
  },

  'dr-kim': {
    id: 'dr-kim',
    name: 'Dr. Daniel Kim',
    title: 'Professor of History & Digital Media',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-history',
    introGreeting:
      "Welcome to the History & Media Arts Studio! I'm Dr. Kim — I earned my PhD in History, and now I team up with filmmakers, museum curators, and game designers to turn real historical detective work into stories people can watch and explore.",
    outfitColor: '#b45309',
    pantsColor: '#1e293b',
    hairColor: '#111827',
    skinColor: '#e8be9e',
    accentColor: '#fef3c7',
    hasGlasses: true,
    castModel: 'ped_adult_b',
    unlocksGlossary: ['phd', 'researcher', 'major'],
    qa: [
      {
        id: 'kim-primary-sources',
        question: 'Is college History just memorizing dates from a textbook?',
        answer:
          "Not even close! College historians are more like detectives. Instead of memorizing dates, we examine 'primary sources' — original letters, old newspapers, photographs, maps, and oral interviews — to figure out WHY events happened and whose voices got left out of the story.",
        unlocksGlossary: ['researcher'],
      },
      {
        id: 'kim-media-arts',
        question: 'How do History and Digital Media Arts connect?',
        answer:
          "Every great documentary, podcast, museum exhibit, and historical video game starts with research and storytelling! In this studio, students pair historical investigation with video editing, 3D digital archives, and graphic design so they can share true stories with huge audiences.",
        unlocksGlossary: ['major', 'bachelors'],
      },
      {
        id: 'kim-careers',
        question: 'What kinds of cool careers can you get in History, Museums, or Media?',
        answer:
          "So many! Our graduates become documentary filmmakers, museum exhibit designers, video game narrative writers, journalists, archivists, UX researchers, teachers, and lawyers. Anytime a team needs someone who can research deeply and tell a compelling story, Humanities majors shine.",
        unlocksGlossary: ['internship', 'major'],
      },
      {
        id: 'kim-internships',
        question: 'Can students work on real films or museum exhibits before graduating?',
        answer:
          "Absolutely! Students here do paid internships at local history museums, public radio stations, and indie game studios — and many even travel on Study Abroad trips to study archives and film sites in person. You graduate with a real portfolio of projects you built yourself!",
        unlocksGlossary: ['internship', 'study-abroad'],
      },
    ],
    checkQuestion: {
      question: 'How do college historians actually do their work?',
      options: [
        'Like detectives — analyzing primary sources such as letters, photos, maps, and interviews.',
        'By memorizing long lists of dates from a single textbook.',
        'By guessing what happened without looking at evidence.',
      ],
      correctIndex: 0,
      hintQaId: 'kim-primary-sources',
      feedback:
        'Nice! Historians investigate real primary sources to uncover why events happened and whose voices were left out.',
    },
  },

  'dr-patel': {
    id: 'dr-patel',
    name: 'Dr. Ananya Patel',
    title: 'Professor of Environmental Chemistry',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-chemistry',
    introGreeting:
      "Hi there! Grab a pair of goggles — I'm Dr. Patel, an Environmental Chemist. My PhD research focuses on testing local rivers for clean drinking water and designing safer, longer-lasting batteries for clean energy!",
    outfitColor: '#0d9488',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#b97a56',
    accentColor: '#ccfbf1',
    hasGlasses: true,
    castModel: 'ped_adult_a',
    unlocksGlossary: ['lab-credits', 'stem', 'researcher'],
    qa: [
      {
        id: 'patel-what-chemists-do',
        question: 'What do chemists and earth scientists actually work on in the real world?',
        answer:
          "Everything you touch is made of chemistry! Chemists and earth scientists test neighborhood drinking water, invent next-generation EV batteries, develop biodegradable plastics, track air quality and climate shifts, and even formulate new medicines and foods.",
        unlocksGlossary: ['stem'],
      },
      {
        id: 'patel-lab-credits',
        question: 'What are "lab credits" in college science classes?',
        answer:
          "In college STEM classes, you don't just sit in a lecture listening to slides — you also sign up for a weekly hands-on lab section! Those 'lab credits' mean you spend 2 to 3 hours a week mixing solutions, running sensors, testing water samples, and proving the science yourself.",
        unlocksGlossary: ['lab-credits', 'syllabus'],
      },
      {
        id: 'patel-undergrad-research',
        question: 'Can regular college students help in a real research lab?',
        answer:
          "Yes — even as a sophomore! My lab hires undergraduates using research grants so they get paid to test real river samples alongside my graduate students. Some undergrads even get their names published on real scientific papers before they finish their Bachelor's degree!",
        unlocksGlossary: ['researcher', 'grant', 'grad-student'],
      },
      {
        id: 'patel-careers',
        question: 'What careers can a Chemistry or Earth Science degree lead to?',
        answer:
          "Graduates become environmental scientists, battery and clean-energy engineers, pharmacists, forensic lab analysts, climate researchers, and water-quality specialists. And remember — you can start with your first two years of chemistry at a community college and transfer right in!",
        unlocksGlossary: ['stem', 'bachelors', 'transfer'],
      },
    ],
    checkQuestion: {
      question: 'What are "lab credits" in college science classes?',
      options: [
        'Weekly hands-on lab sessions where you run experiments and test samples yourself.',
        'Extra homework essays you write instead of going to class.',
        'Bonus points you earn for sitting in the front row of a lecture.',
      ],
      correctIndex: 0,
      hintQaId: 'patel-lab-credits',
      feedback:
        'Spot on! Lab credits give you 2–3 hours every week to actually do hands-on science, not just listen to lectures.',
    },
  },

  'dr-chen': {
    id: 'dr-chen',
    name: 'Dr. Kevin Chen',
    title: 'Professor of Computer Science & Robotics',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-cs',
    introGreeting:
      "Welcome to the CS & Robotics Lab! I'm Dr. Chen. My research team builds autonomous robots that help inspect bridges and deliver medical supplies — and yes, we debug a LOT of code every single day!",
    outfitColor: '#4f46e5',
    pantsColor: '#1f2937',
    hairColor: '#111827',
    skinColor: '#f3cfb3',
    accentColor: '#e0e7ff',
    hasGlasses: true,
    castModel: 'ped_adult_b',
    unlocksGlossary: ['stem', 'internship', 'lab-credits'],
    qa: [
      {
        id: 'chen-zero-coding',
        question: 'Do I already need to know how to code before studying Computer Science?',
        answer:
          "Nope — ZERO coding experience required! Our intro CS classes start from the very beginning, teaching you how to break big problems into step-by-step instructions. Some of our strongest seniors and robotics captains wrote their very first line of code during their first week of college!",
        unlocksGlossary: ['stem', 'office-hours'],
      },
      {
        id: 'chen-ai-robotics',
        question: 'What do students actually build in CS and Robotics?',
        answer:
          "Way more than just websites! Students code autonomous rovers, train AI models to spot wildfires or assist doctors, build accessible mobile apps, design 3D video game engines, and earn hands-on lab credits testing sensors and microcontrollers right here on these benches.",
        unlocksGlossary: ['lab-credits', 'stem'],
      },
      {
        id: 'chen-teamwork',
        question: 'Is coding a lonely job where you sit in a dark room by yourself?',
        answer:
          "Total stereotype — modern software and robotics are huge team sports! Engineers brainstorm on whiteboards, pair-program together, review each other's code, and team up with artists, psychologists, and doctors to build tech that actually helps people.",
        unlocksGlossary: ['major'],
      },
      {
        id: 'chen-internships',
        question: 'How do CS students land tech internships and careers?',
        answer:
          "Most CS majors do paid summer internships after their sophomore or junior year — working on real apps, cloud systems, or robotics teams while earning great pay. And you can start your CS journey at a community college, transfer via 2+2, and graduate ready for top tech careers!",
        unlocksGlossary: ['internship', 'bachelors', 'transfer'],
      },
    ],
    checkQuestion: {
      question: 'Do you already need to know how to code before starting Computer Science in college?',
      options: [
        'No — intro CS classes start from scratch, so zero coding experience is required.',
        'Yes — you must build a working video game before you can apply.',
        'Yes — only students who took 4 years of robotics in high school are allowed in.',
      ],
      correctIndex: 0,
      hintQaId: 'chen-zero-coding',
      feedback:
        'Exactly! Some of the strongest CS seniors wrote their very first line of code during their first week of college.',
    },
  },

  'paramedic-luis': {
    id: 'paramedic-luis',
    name: 'Luis Mendoza, NRP',
    title: 'EMT & Allied Health Instructor',
    roleBadge: 'EMT & Health',
    campus: 'community-college',
    sceneId: 'cc-allied-health',
    introGreeting:
      "Hey, welcome to the Allied Health & EMT Bay! I'm Luis — I'm a Nationally Registered Paramedic (NRP) who spent 10 years running 911 ambulance calls before teaching here at Harborview. Healthcare needs way more heroes than just doctors and nurses!",
    outfitColor: '#be123c',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#c68652',
    accentColor: '#ffe4e6',
    castModel: 'ped_adult_a',
    unlocksGlossary: ['allied-health', 'certificate', 'cte'],
    qa: [
      {
        id: 'luis-what-is-allied-health',
        question: 'What is "Allied Health" — what careers are in it?',
        answer:
          "Allied Health covers all the essential medical pros who work alongside doctors and nurses to keep patients safe and healthy! That includes EMTs and Paramedics, Dental Hygienists, X-Ray and Ultrasound Techs, Respiratory Therapists, and Physical Therapist Assistants — almost all trained right at a community college!",
        unlocksGlossary: ['allied-health', 'cte'],
      },
      {
        id: 'luis-emt-fast',
        question: 'How fast can someone actually become an EMT?',
        answer:
          "You can earn your EMT Career Certificate in just ONE semester — about 4 to 5 months! After passing your certification exam, you can start working on an ambulance, in a hospital ER, or on a fire-rescue crew right away. From there, many students come back for a 2-year Paramedic Associate's degree.",
        unlocksGlossary: ['certificate', 'associates'],
      },
      {
        id: 'luis-clinicals',
        question: 'What are hands-on clinicals like in this program?',
        answer:
          "We don't just read from slides! First you practice splinting, CPR, airway care, and ambulance teamwork right here in this training bay. Then you go on real ride-alongs with local paramedics and shadow hospital imaging or dental teams so you graduate 100% confident on day one.",
        unlocksGlossary: ['allied-health', 'cte'],
      },
      {
        id: 'luis-imaging-dental',
        question: 'What if I love healthcare, but emergencies aren\'t my vibe?',
        answer:
          "Awesome — Allied Health has a fit for every personality! If you like calm, high-tech work, Ultrasound and X-Ray Techs use advanced scanners to look inside the body. If you love helping people smile, Dental Hygienists earn great pay on steady daytime schedules — all in about 2 years!",
        unlocksGlossary: ['allied-health', 'associates'],
      },
    ],
    checkQuestion: {
      question: 'How quickly can someone earn an EMT Career Certificate at Harborview?',
      options: [
        'In just one semester — about 4 to 5 months.',
        'It takes at least 8 years of medical school first.',
        'Only after finishing a 4-year Bachelor’s degree in Biology.',
      ],
      correctIndex: 0,
      hintQaId: 'luis-emt-fast',
      feedback:
        'Spot on! An EMT certificate takes just one semester, and Allied Health also includes calm, steady careers like Ultrasound Tech and Dental Hygienist.',
    },
  },

  'inst-tanya': {
    id: 'inst-tanya',
    name: 'Tanya Kowalski',
    title: 'IT & Cybersecurity Instructor',
    roleBadge: 'IT & Cyber',
    campus: 'community-college',
    sceneId: 'cc-cyber',
    introGreeting:
      "Welcome to the IT & Cybersecurity Operations Lab! I'm Tanya Kowalski. Before teaching at Harborview, I spent 14 years defending hospital networks and school districts from cyberattacks. You do NOT need 4 years of university tuition to launch an awesome tech career!",
    outfitColor: '#0369a1',
    pantsColor: '#1e293b',
    hairColor: '#6b7280',
    skinColor: '#f5d0b5',
    accentColor: '#e0f2fe',
    hasGlasses: true,
    castModel: 'ped_elder_a',
    unlocksGlossary: ['industry-cert', 'certificate', 'cte'],
    qa: [
      {
        id: 'tanya-ethical-hacking',
        question: 'Wait — do you really teach "ethical hacking" here?',
        answer:
          "Yes! Ethical hackers (also called 'white-hat hackers') are the good guys hired by hospitals, banks, and schools to test their own systems and find weak spots BEFORE criminals do. In our safe practice lab, students learn how attacks work so they can lock down networks and stop ransomware cold!",
        unlocksGlossary: ['cte'],
      },
      {
        id: 'tanya-industry-certs',
        question: 'What are industry certifications like CompTIA A+ or Network+?',
        answer:
          "An industry certification is a nationally recognized tech badge — like CompTIA A+, Network+, or Security+ — that proves to any employer in the country that you have real hands-on skills. Our classes prepare you straight for those exams, and Harborview even helps cover exam vouchers!",
        unlocksGlossary: ['industry-cert', 'certificate'],
      },
      {
        id: 'tanya-fast-path',
        question: 'How fast can I get hired in IT or Cybersecurity from a community college?',
        answer:
          "Many students land their first paid IT Support or Help Desk job in under 1 year after earning a Career Certificate and their first CompTIA cert! From there, you can finish a 2-year Cybersecurity Associate's degree, step up into Security Operations, or even transfer to a 4-year university later.",
        unlocksGlossary: ['certificate', 'associates', 'transfer'],
      },
      {
        id: 'tanya-protect-community',
        question: 'Who actually hires Cybersecurity and IT graduates?',
        answer:
          "Literally everyone! Local hospitals need networks up 24/7 for patient care, school districts protect student data, power grids defend against outages, and small businesses need cloud support. Many of our students start with paid local IT internships right in their second semester!",
        unlocksGlossary: ['internship', 'industry-cert'],
      },
    ],
    checkQuestion: {
      question: 'What do "ethical hackers" (white-hat hackers) do?',
      options: [
        'They are hired by hospitals, schools, and banks to find security weak spots BEFORE criminals do.',
        'They break into random websites without permission for fun.',
        'They only repair broken laptop screens and keyboards.',
      ],
      correctIndex: 0,
      hintQaId: 'tanya-ethical-hacking',
      feedback:
        'Nailed it! Ethical hackers are the good guys who test defenses so hospitals, schools, and businesses stay safe.',
    },
  },

  'prof-beaumont': {
    id: 'prof-beaumont',
    name: 'Prof. Claire Beaumont',
    title: 'Professor of Literature & Creative Writing',
    roleBadge: 'Lit & Writing',
    campus: 'university',
    sceneId: 'uni-literature',
    introGreeting:
      "Welcome to the Literature & Creative Writing studio! I'm Professor Beaumont — I write novels and teach workshops where students read bold books, share their own stories, and discover how powerful clear, vivid writing can be in any career.",
    outfitColor: '#9333ea',
    pantsColor: '#1e293b',
    hairColor: '#5c3a21',
    skinColor: '#f5d0b5',
    accentColor: '#f3e8ff',
    hasGlasses: true,
    castModel: 'ped_adult_c',
    unlocksGlossary: ['major', 'bachelors', 'office-hours'],
    qa: [
      {
        id: 'beaumont-workshop',
        question: 'What actually happens in a college Creative Writing workshop?',
        answer:
          "Instead of sitting through a giant lecture, we sit around a big table like a real writers' room! Each week, students share short stories, poems, or movie scripts they wrote, and classmates give encouraging, specific feedback on how to make the characters and dialogue pop.",
        unlocksGlossary: ['syllabus', 'office-hours'],
      },
      {
        id: 'beaumont-careers',
        question: 'What kind of jobs can Literature & Creative Writing majors get?',
        answer:
          "Every industry needs great storytellers! Graduates become book editors, journalists, TV and film screenwriters, video game narrative designers, marketing copywriters, librarians, teachers, and even lawyers — because law schools love English majors who can read deeply and write persuasively!",
        unlocksGlossary: ['major', 'bachelors'],
      },
      {
        id: 'beaumont-publish',
        question: 'Can students get their writing published while still in college?',
        answer:
          "Yes! Maplewood has a student-run literary magazine and campus newspaper where freshmen can publish stories, comics, and articles right away. Many students also land paid summer internships at book publishers, podcasts, or local newsrooms!",
        unlocksGlossary: ['internship'],
      },
      {
        id: 'beaumont-minor',
        question: 'What if I love writing, but I want to major in Science or Engineering?',
        answer:
          "Then pair them together! Lots of Biology, CS, and Engineering majors add a Creative Writing or Literature minor. Scientists who can explain complex discoveries clearly to the public are total superstars — and colleges love when you mix interests!",
        unlocksGlossary: ['major'],
      },
    ],
    checkQuestion: {
      question: 'Can you study Creative Writing if you want to major in Science or Engineering?',
      options: [
        'Yes — you can pair a STEM major with a Creative Writing or Literature minor.',
        'No — colleges forbid students from mixing science and writing classes.',
        'Only after you graduate with your first degree.',
      ],
      correctIndex: 0,
      hintQaId: 'beaumont-minor',
      feedback:
        'Exactly! Mixing a STEM major with a writing minor makes you a superpower communicator.',
    },
  },

  'dr-haddad': {
    id: 'dr-haddad',
    name: 'Dr. Samira Haddad',
    title: 'Professor of Physics & Astronomy',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-physics',
    introGreeting:
      "Welcome to the Physics & Astronomy Lab! I'm Dr. Haddad — I earned my PhD in Astrophysics studying planets orbiting distant stars. Whether we're firing lasers on optical tables or aiming our rooftop telescope at Saturn, physics is all about uncovering how the universe works!",
    outfitColor: '#0284c7',
    pantsColor: '#0f172a',
    hairColor: '#18181b',
    skinColor: '#d9a077',
    accentColor: '#e0f2fe',
    hasGlasses: true,
    castModel: 'ped_adult_a',
    unlocksGlossary: ['phd', 'researcher', 'stem'],
    qa: [
      {
        id: 'haddad-what-is-physics',
        question: 'What do physicists and astronomers actually study?',
        answer:
          "Everything from the tiniest subatomic particles to the biggest galaxies! In this lab, students measure light waves with lasers, build solar cells, track exoplanets using telescope data, and learn the math that explains electricity, gravity, and quantum computers.",
        unlocksGlossary: ['stem', 'lab-credits'],
      },
      {
        id: 'haddad-math-worry',
        question: 'Do you have to be a math genius to study Physics or Astronomy?',
        answer:
          "Not at all — curiosity and persistence beat 'natural genius' every single time! We teach you the calculus and coding step by step, and our tutoring lab and office hours are packed with students working through problem sets together as a team.",
        unlocksGlossary: ['office-hours', 'stem'],
      },
      {
        id: 'haddad-careers',
        question: 'What careers can a Physics or Astronomy degree lead to?',
        answer:
          "Physics majors are famous problem-solvers! Some go on to PhDs to become astrophysicists or NASA mission scientists, while others jump right after a 4-year Bachelor's into aerospace, renewable energy, medical imaging (like MRI machines), data science, or quantum computing.",
        unlocksGlossary: ['bachelors', 'phd', 'researcher'],
      },
      {
        id: 'haddad-telescope',
        question: 'Do undergrads really get to use the observatory and do space research?',
        answer:
          "Every semester! Undergrads earn lab credits operating our rooftop telescope, analyzing real space-telescope images, and even getting paid through summer research grants to help hunt for exoplanets alongside my grad students.",
        unlocksGlossary: ['lab-credits', 'grant', 'grad-student'],
      },
    ],
    checkQuestion: {
      question: 'According to Dr. Haddad, what matters most if you want to study Physics or Astronomy?',
      options: [
        'Curiosity and persistence — they teach the math step by step with tutoring and office hours.',
        'Already knowing college calculus in middle school.',
        'Working completely alone without ever asking for help.',
      ],
      correctIndex: 0,
      hintQaId: 'haddad-math-worry',
      feedback:
        'Yes! Curiosity and teamwork beat "natural genius" every time — and undergrads even get to use the rooftop telescope!',
    },
  },

  'dr-park': {
    id: 'dr-park',
    name: 'Dr. Owen Park',
    title: 'Professor of Mechanical & Aerospace Engineering',
    roleBadge: 'University PhD',
    campus: 'university',
    sceneId: 'uni-mech',
    introGreeting:
      "Hey, welcome to the Mechanical & Aerospace Lab! I'm Dr. Park — I got my PhD in Aerospace Engineering studying how wings and drones slice cleanly through turbulent air. If it flies, spins, rolls, or launches into orbit, our students love designing it!",
    outfitColor: '#0369a1',
    pantsColor: '#1e293b',
    hairColor: '#111827',
    skinColor: '#f0c8a8',
    accentColor: '#bae6fd',
    castModel: 'ped_adult_b',
    unlocksGlossary: ['phd', 'stem', 'lab-credits'],
    qa: [
      {
        id: 'park-mech-vs-aero',
        question: "What's the difference between Mechanical and Aerospace Engineering?",
        answer:
          "Mechanical Engineering covers almost anything that moves or uses energy — electric cars, wind turbines, medical robots, even roller coasters! Aerospace Engineering zooms in on things that fly in air or space: passenger jets, rescue drones, satellites, and rockets.",
        unlocksGlossary: ['stem', 'major'],
      },
      {
        id: 'park-hands-on',
        question: 'What do students actually build in this lab?',
        answer:
          "First you design parts in 3D CAD software, then you 3D-print or machine real prototypes and test them right here in our wind tunnel! Every spring, student teams build autonomous search-and-rescue drones and model rockets for national competitions.",
        unlocksGlossary: ['lab-credits', 'stem'],
      },
      {
        id: 'park-careers',
        question: 'Where do Mechanical & Aerospace graduates get hired?',
        answer:
          "Everywhere from NASA and spacecraft startups to electric-vehicle makers, clean-energy turbine companies, robotics labs, and theme park ride designers! Paid summer internships after sophomore or junior year often turn straight into full-time job offers.",
        unlocksGlossary: ['internship', 'bachelors'],
      },
      {
        id: 'park-transfer',
        question: 'Can you start Mechanical Engineering at a community college first?',
        answer:
          "100% yes! Many of my sharpest lab leaders did their first two years of Calculus, Physics, and CAD at Harborview Community College, saved tons of money, and transferred here via the 2+2 path to finish their Bachelor's degree!",
        unlocksGlossary: ['transfer', 'bachelors'],
      },
    ],
    checkQuestion: {
      question: 'How is Aerospace Engineering different from Mechanical Engineering?',
      options: [
        'Aerospace focuses on things that fly in air or space, while Mechanical covers almost anything that moves or uses energy.',
        'Aerospace engineers only design buildings, while Mechanical engineers only fly airplanes.',
        'They are the exact same degree and neither one uses 3D CAD or testing.',
      ],
      correctIndex: 0,
      hintQaId: 'park-mech-vs-aero',
      feedback:
        'Spot on! Mechanical covers cars, turbines, and robots, while Aerospace zooms in on jets, drones, satellites, and rockets.',
    },
  },

  'inst-zhou': {
    id: 'inst-zhou',
    name: 'Instructor Mei-Ling Zhou',
    title: 'Medical Lab & Pharmacy Tech Instructor',
    roleBadge: 'Med Lab & Pharm',
    campus: 'community-college',
    sceneId: 'cc-medlab',
    introGreeting:
      "Welcome to the Medical Lab & Pharmacy Tech room! I'm Instructor Zhou. Before teaching at Harborview, I spent 12 years running hospital lab diagnostics and pharmacy operations. If you love science and helping patients — but prefer precision lab work over busy ERs — you're going to love this wing!",
    outfitColor: '#db2777',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#f3cfb3',
    accentColor: '#fce7f3',
    hasGlasses: true,
    castModel: 'ped_adult_c',
    unlocksGlossary: ['allied-health', 'certificate', 'associates'],
    qa: [
      {
        id: 'zhou-what-is-medlab',
        question: 'What does a Medical Lab Technician actually do?',
        answer:
          "We're the medical detectives behind the scenes! Roughly 70% of doctors' decisions depend on lab tests. Med Lab Techs analyze blood cells, test for infections, match safe blood types for transfusions, and run high-tech diagnostic analyzers.",
        unlocksGlossary: ['allied-health', 'cte'],
      },
      {
        id: 'zhou-pharm-tech',
        question: 'How does Pharmacy Technician training work?',
        answer:
          "Pharmacy Techs work alongside pharmacists in hospitals and neighborhood pharmacies — measuring safe dosages, preparing sterile IV medicines, and helping patients understand their prescriptions. You can earn a Pharmacy Tech Career Certificate in under 1 year!",
        unlocksGlossary: ['certificate', 'industry-cert'],
      },
      {
        id: 'zhou-length',
        question: 'How long do these programs take at a community college?',
        answer:
          "Our Pharmacy Tech and Phlebotomy certificates take 1 to 2 semesters so you can start earning fast! Our full Medical Lab Technician Associate's degree takes 2 years, includes real hospital lab clinicals, and prepares you for national certification.",
        unlocksGlossary: ['associates', 'certificate', 'industry-cert'],
      },
      {
        id: 'zhou-transfer',
        question: 'Can you keep going later if you want to become a Pharmacist or Scientist?',
        answer:
          "Absolutely! Many of our graduates work paid shifts at a hospital lab or pharmacy while transferring credits to a 4-year university for Chemistry, Biology, or Pre-Pharmacy. Earning while you learn is a super smart way to avoid debt!",
        unlocksGlossary: ['transfer', 'bachelors'],
      },
    ],
    checkQuestion: {
      question: 'What do Medical Lab Technicians do behind the scenes in healthcare?',
      options: [
        'Analyze blood cells, test for infections, and run diagnostic lab tests that guide doctors’ decisions.',
        'Drive emergency ambulances and respond to 911 calls.',
        'Design hospital buildings and electrical wiring.',
      ],
      correctIndex: 0,
      hintQaId: 'zhou-what-is-medlab',
      feedback:
        'You got it! Roughly 70% of doctors’ decisions depend on the lab tests Med Lab Techs run.',
    },
  },

  'inst-ray': {
    id: 'inst-ray',
    name: 'Instructor Ray Kowalczyk',
    title: 'CNC, Welding & Robotics Instructor',
    roleBadge: 'CNC & Welding',
    campus: 'community-college',
    sceneId: 'cc-fab',
    introGreeting:
      "Hey there — welcome to the Fabrication Bay! I'm Ray Kowalczyk. I spent 20 years welding aerospace frames and programming 5-axis CNC machines before coming to Harborview to teach. Modern manufacturing is high-tech, creative, and pays awesome!",
    outfitColor: '#c2410c',
    pantsColor: '#1f2937',
    hairColor: '#6b7280',
    skinColor: '#f5d0b5',
    accentColor: '#ffedd5',
    castModel: 'ped_elder_b',
    unlocksGlossary: ['cte', 'certificate', 'industry-cert'],
    qa: [
      {
        id: 'ray-what-is-cnc',
        question: 'What is CNC machining — is it like 3D printing with metal?',
        answer:
          "You nailed it — it's the super-precise cousin of 3D printing! CNC stands for Computer Numerical Control. You program a computer with a 3D blueprint, and the machine carves solid aluminum, steel, or titanium down to a fraction of the width of a human hair — making parts for jets, medical devices, and electric cars!",
        unlocksGlossary: ['cte', 'stem'],
      },
      {
        id: 'ray-welding-robotics',
        question: 'How do Welding and Robotics fit together?',
        answer:
          "Welders fuse steel and aluminum with incredible skill — from bridges and ships to custom race-car frames. Today, factories also use robotic welding arms, so our students learn both hands-on TIG/MIG welding AND how to program and maintain industrial robots!",
        unlocksGlossary: ['cte', 'industry-cert'],
      },
      {
        id: 'ray-fast-career',
        question: 'How fast can I get certified and hired in fabrication?',
        answer:
          "You can earn your first Welding or CNC Operator Certificate in just 1 to 2 semesters, plus national AWS or NIMS industry certifications! Many local aerospace, EV, and robotics shops recruit right out of our bay — and offer paid apprenticeships!",
        unlocksGlossary: ['certificate', 'industry-cert'],
      },
      {
        id: 'ray-no-experience',
        question: 'What if I have never used a welder or shop machine before?',
        answer:
          "Most students walk in on day one having never touched a torch or mill! We start with safety, practice on virtual simulators, and coach you step by step in small classes. If you like building real things with your hands and brain, you'll thrive here!",
        unlocksGlossary: ['cte', 'associates'],
      },
    ],
    checkQuestion: {
      question: 'What is CNC machining?',
      options: [
        'Programming a computer with a 3D blueprint so a machine carves solid metal with extreme precision.',
        'Hand-painting wooden signs without any computers or measuring tools.',
        'Writing essays about factory history instead of using shop machines.',
      ],
      correctIndex: 0,
      hintQaId: 'ray-what-is-cnc',
      feedback:
        'Nailed it! CNC stands for Computer Numerical Control — carving parts for jets, EVs, and medical devices down to a fraction of a hair’s width.',
    },
  },

  'counselor-marcus': {
    id: 'counselor-marcus',
    name: 'Marcus Bell',
    title: 'Financial Aid & Promise Advisor',
    roleBadge: 'Promise & Aid',
    campus: 'community-college',
    sceneId: 'cc-aid',
    introGreeting:
      "Welcome in! I'm Marcus Bell — my favorite sentence to tell students is: 'Your tuition bill is $0.' Between federal Pell Grants, state Promise programs, and campus scholarships, tons of Harborview students graduate completely debt-free!",
    outfitColor: '#0d9488',
    pantsColor: '#1e293b',
    hairColor: '#111827',
    skinColor: '#7c4a2d',
    accentColor: '#ccfbf1',
    hasGlasses: true,
    castModel: 'ped_adult_b',
    unlocksGlossary: ['pell-grant', 'fafsa', 'grant'],
    qa: [
      {
        id: 'marcus-pell-grants',
        question: 'How do federal Pell Grants work at a community college?',
        answer:
          "A federal Pell Grant is FREE money from the government based on family income — you never pay a single penny back! Because community college tuition is so much lower than a university's, a Pell Grant often covers 100% of your Harborview classes AND leaves money left over for textbooks, tools, and bus passes!",
        unlocksGlossary: ['pell-grant', 'fafsa', 'grant'],
      },
      {
        id: 'marcus-promise-program',
        question: 'What is a State "Promise" free community college program?',
        answer:
          "Over 30 states and hundreds of local cities now offer 'College Promise' programs that pay 100% of your community college tuition for your first two years — right out of high school! All you usually need to do is fill out the free FAFSA form and enroll full-time.",
        unlocksGlossary: ['fafsa', 'scholarship'],
      },
      {
        id: 'marcus-zero-debt',
        question: 'Can you really graduate from college with ZERO student loan debt?',
        answer:
          "100% YES! Thousands of students finish a 2-year Nursing, Cyber, or Trades degree here with zero loans — or complete their first two years free at Harborview and save their scholarships for years 3 and 4 at a university. Avoiding big loans gives you total freedom after graduation!",
        unlocksGlossary: ['pell-grant', 'transfer'],
      },
      {
        id: 'marcus-emergency-aid',
        question: 'What if something unexpected happens — like a flat tire or broken laptop?',
        answer:
          "Community colleges have your back in real life, not just in class! Harborview offers free laptop loans, an Emergency Micro-Grant fund if a bill hits out of nowhere, a free campus food pantry, and discounted transit passes so one rough week never derails your degree.",
        unlocksGlossary: ['grant', 'office-hours'],
      },
    ],
    checkQuestion: {
      question: 'Why does a federal Pell Grant go so far at a community college?',
      options: [
        'Because tuition is much lower, a Pell Grant often covers 100% of classes and leaves money for books and tools.',
        'Because you have to pay Pell Grants back with double interest after graduation.',
        'Because Pell Grants only work if you already own a car and a house.',
      ],
      correctIndex: 0,
      hintQaId: 'marcus-pell-grants',
      feedback:
        'Spot on! Pell Grants are free money you never repay — and combined with Promise programs, many students graduate with $0 debt!',
    },
  },

  'advisor-keiko': {
    id: 'advisor-keiko',
    name: 'Keiko Tanaka',
    title: 'Career & Apprenticeship Coordinator',
    roleBadge: 'Careers & Jobs',
    campus: 'community-college',
    sceneId: 'cc-career',
    introGreeting:
      "Hi there! I'm Keiko Tanaka — I connect Harborview students directly with local hospitals, tech firms, and master trades employers. Whether you want a paid apprenticeship where your boss pays your tuition or help writing your very first resume, my door is always open!",
    outfitColor: '#0284c7',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#f3cfb3',
    accentColor: '#e0f2fe',
    castModel: 'ped_adult_c',
    unlocksGlossary: ['apprenticeship', 'internship', 'cte'],
    qa: [
      {
        id: 'keiko-paid-apprenticeships',
        question: 'How does a paid apprenticeship actually work?',
        answer:
          "It's the ultimate earn-while-you-learn pathway! A local employer — like an electrical contractor, hospital lab, or maritime shop — hires you at a real hourly wage, pairs you with an experienced mentor, AND pays your Harborview tuition while you take classes toward your credential!",
        unlocksGlossary: ['apprenticeship', 'cte'],
      },
      {
        id: 'keiko-hiring-pipelines',
        question: 'Do local hospitals and tech companies really recruit right here?',
        answer:
          "Every single semester! Local healthcare networks, cybersecurity teams, aerospace shops, and harbour marinas actually sit on our advisory boards to help design our classes — and they show up at our Employer Job Fair ready to interview Harborview students before graduation!",
        unlocksGlossary: ['internship', 'industry-cert'],
      },
      {
        id: 'keiko-resume-interviews',
        question: "What if I've never had a real job or written a resume before?",
        answer:
          "That's literally what we're here for — and it's 100% free! We help you turn class labs, volunteering, babysitting, or club projects into a sharp one-page resume, practice mock interviews together, and even lend out free professional outfits from our Career Closet!",
        unlocksGlossary: ['office-hours', 'internship'],
      },
      {
        id: 'keiko-career-changers',
        question: 'Is community college only for 18-year-olds right out of high school?',
        answer:
          "Not at all! In the same classroom you'll meet 18-year-old high school grads, parents returning to finish a degree, and 35-year-old career changers pivoting into Cybersecurity or Nursing. Everyone learns from each other's real-world experience!",
        unlocksGlossary: ['apprenticeship', 'certificate'],
      },
    ],
    checkQuestion: {
      question: 'How can the Career Center help if you have never written a resume before?',
      options: [
        'For free, they help turn class labs, volunteering, or club projects into a resume and practice mock interviews.',
        'They tell you to come back only after you have worked 5 full-time jobs.',
        'They charge a large fee just to look at your resume.',
      ],
      correctIndex: 0,
      hintQaId: 'keiko-resume-interviews',
      feedback:
        'Exactly! You don’t need a fancy job history to build a great first resume — and they even lend free interview outfits!',
    },
  },

  'chef-dante': {
    id: 'chef-dante',
    name: 'Chef Dante Moretti',
    title: 'Culinary Arts & Hospitality Instructor',
    roleBadge: 'Culinary Chef',
    campus: 'community-college',
    sceneId: 'cc-culinary',
    introGreeting:
      "Buongiorno — smell that fresh sourdough and espresso! I'm Chef Dante Moretti. After 18 years running restaurant kitchens and coastal bakeries, I came to Harborview to teach students how to cook, bake, and run real food businesses right here in our student-operated Harbour Café!",
    outfitColor: '#f8fafc',
    pantsColor: '#1e293b',
    hairColor: '#27170d',
    skinColor: '#e5b894',
    accentColor: '#fef3c7',
    castModel: 'ped_adult_a',
    unlocksGlossary: ['culinary-arts', 'cte', 'certificate'],
    qa: [
      {
        id: 'dante-harbour-cafe',
        question: 'Wait — students actually run the Harbour Café here on campus?',
        answer:
          "Every morning! Instead of just cooking tiny practice plates that get thrown away, our students prep real seasonal menus, pull espresso shots, bake pastries, manage food budgets, and serve real hungry classmates and waterfront visitors!",
        unlocksGlossary: ['culinary-arts', 'cte'],
      },
      {
        id: 'dante-no-debt',
        question: 'How is community college culinary school different from private culinary institutes?',
        answer:
          "Huge difference: private culinary schools can cost $60,000 or more in loans! Here at Harborview, you learn the exact same classic knife skills, food science, and sanitation certifications (like ServSafe) for a tiny fraction of the cost — so you can save up to open your own bakery or food truck instead of paying off massive debt!",
        unlocksGlossary: ['culinary-arts', 'pell-grant'],
      },
      {
        id: 'dante-careers',
        question: 'What careers can a Culinary Arts or Hospitality degree lead to?',
        answer:
          "Way beyond just line cook! Graduates become Pastry Chefs, Executive Restaurant Chefs, Food Truck & Café Owners, Hotel & Event Managers, Food Photographers, Test-Kitchen Recipe Developers, and Nutrition Specialists!",
        unlocksGlossary: ['culinary-arts', 'associates'],
      },
      {
        id: 'dante-fast-certs',
        question: 'How long does it take to earn a culinary credential here?',
        answer:
          "You can earn a Baking & Pastry or Line Cook Career Certificate in just 1 year, or complete a full 2-year Associate's degree in Culinary Arts & Hospitality Management — including a paid externship at a top local restaurant or coastal hotel!",
        unlocksGlossary: ['certificate', 'associates', 'apprenticeship'],
      },
    ],
    checkQuestion: {
      question: 'What is a major advantage of learning culinary arts at a community college instead of a private culinary institute?',
      options: [
        'You learn the same pro skills and ServSafe certifications for a fraction of the cost, avoiding massive debt.',
        'You never have to cook real food for actual customers.',
        'It takes 6 years longer than a private culinary school.',
      ],
      correctIndex: 0,
      hintQaId: 'dante-no-debt',
      feedback:
        'Spot on! Lower tuition means you can save up to open your own bakery, café, or food truck instead of paying off $60,000 in loans.',
    },
  },

  'capt-hannah': {
    id: 'capt-hannah',
    name: 'Capt. Hannah Lindqvist',
    title: 'Marine Tech & Coastal Science Instructor',
    roleBadge: 'Marine Tech',
    campus: 'community-college',
    sceneId: 'cc-marine',
    introGreeting:
      "Ahoy and welcome to the Harborview Boathouse! I'm Captain Hannah Lindqvist — licensed merchant mariner and marine diesel mechanic. Out here on the water, our students rebuild boat engines, craft wooden hulls, and monitor the health of our coastal bay!",
    outfitColor: '#0369a1',
    pantsColor: '#1e293b',
    hairColor: '#9ca3af',
    skinColor: '#f5d0b5',
    accentColor: '#bae6fd',
    hasGlasses: true,
    castModel: 'ped_elder_a',
    unlocksGlossary: ['marine-tech', 'cte', 'industry-cert'],
    qa: [
      {
        id: 'hannah-engines-repair',
        question: 'What do Marine Tech students actually build and fix in the Boathouse?',
        answer:
          "Everything that keeps boats safe and moving! Students troubleshoot marine diesel and outboard engines, wire waterproof marine electronics and radar, repair fiberglass and traditional wooden hulls, and earn national ABYC marine technician certifications!",
        unlocksGlossary: ['marine-tech', 'industry-cert'],
      },
      {
        id: 'hannah-coastal-science',
        question: 'How does Coastal Science fit in with Marine Tech?',
        answer:
          "We share this waterfront with kelp forests, harbor seals, and local oyster farms! Students take our research skiff right off the pier to sample water quality, track tides and microplastics, and learn sustainable aquaculture — or transfer into a 4-year Marine Biology program!",
        unlocksGlossary: ['marine-tech', 'transfer'],
      },
      {
        id: 'hannah-careers',
        question: 'What kinds of maritime and ocean careers can you get?',
        answer:
          "Tons of exciting, outdoor, high-paying jobs! Graduates become Marine Mechanics, Boatbuilders, Coast Guard or Ferry Technicians, Harbor Patrol Officers, Sustainable Aquaculture Farmers, and Coastal Water-Quality Technicians — and marinas are always short on skilled techs!",
        unlocksGlossary: ['marine-tech', 'apprenticeship'],
      },
      {
        id: 'hannah-no-boat-exp',
        question: "What if I've never worked on a boat or engine before?",
        answer:
          "You don't need to own a boat or even know how to tie a bowline knot on day one! We teach water safety, hand tools, and engine basics from scratch in small 12-person shop classes. If you love being near the ocean and working with your hands, this boathouse is your classroom!",
        unlocksGlossary: ['certificate', 'associates'],
      },
    ],
    checkQuestion: {
      question: 'Do you need to own a boat or know engine repair before joining the Marine Tech program?',
      options: [
        'No — instructors teach water safety, hand tools, and engine basics from scratch in small 12-person classes.',
        'Yes — students must bring their own boat to pass the first week.',
        'Yes — only licensed boat captains are allowed to enroll.',
      ],
      correctIndex: 0,
      hintQaId: 'hannah-no-boat-exp',
      feedback:
        'Ahoy — nailed it! You start from scratch in small hands-on shop classes and can even earn national ABYC certifications.',
    },
  },
};
