import type { NpcData } from '../types/game';

export const NPCS: Record<string, NpcData> = {
  maya: {
    id: 'maya',
    name: 'Maya Chen',
    title: 'Senior Peer Guide (Biology Major)',
    roleBadge: 'Student Guide',
    campus: 'university',
    sceneId: 'uni-student-center',
    introGreeting:
      "Welcome to Maplewood University! I'm Maya — I'm a senior and the first person in my family to go to college. People always think a university is just 'bigger high school,' so I love showing visitors what actually happens here!",
    outfitColor: '#d97706',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#f3cfb3',
    accentColor: '#fef3c7',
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
  },

  samira: {
    id: 'samira',
    name: 'Samira Morales',
    title: 'Transfer & Career Pathway Advisor',
    roleBadge: 'CC Advisor',
    campus: 'community-college',
    sceneId: 'cc-student-center',
    introGreeting:
      "Hey there! Welcome to Harborview Community College! I'm Samira, and I help students plan their futures without going broke. Community college is one of the best-kept secrets in education — let me show you why!",
    outfitColor: '#0e7490',
    pantsColor: '#1e293b',
    hairColor: '#27170d',
    skinColor: '#d9a077',
    accentColor: '#cffafe',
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
  },

  rosa: {
    id: 'rosa',
    name: 'Rosa Delgado',
    title: 'Financial Aid & Scholarships Counselor',
    roleBadge: 'Scholarships',
    campus: 'university',
    sceneId: 'uni-student-center',
    introGreeting:
      "Hola! Welcome to the Financial Aid & Scholarships desk — I'm Rosa. A lot of students look at college prices online and think, 'No way can my family afford that!' My favorite part of my job is showing you all the free money and smart options that make college way more affordable than the price tag looks.",
    outfitColor: '#0d9488',
    pantsColor: '#1e293b',
    hairColor: '#27170d',
    skinColor: '#d49a72',
    accentColor: '#ccfbf1',
    hasGlasses: true,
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
  },
};
