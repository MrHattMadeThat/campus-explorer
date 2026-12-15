import type { PosterData } from '../types/game';

export const POSTERS: Record<string, PosterData> = {
  'poster-uni-overview': {
    id: 'poster-uni-overview',
    sceneId: 'uni-orientation',
    title: 'How a University Works',
    subtitle: 'Maplewood University Orientation Map',
    rootTitle: '4-Year University',
    rootLevel1:
      'A university is a big campus where students study a main topic for 4 years and professors discover brand-new things!',
    rootLevel2:
      'A 4-year university awards Bachelor\'s, Master\'s, and PhD degrees while functioning as a major research hub where faculty advance human knowledge.',
    accentColor: '#d97706',
    branches: [
      {
        id: 'uni-ov-majors',
        title: 'Majors & Minors',
        emoji: '🎯',
        level1:
          'You pick one favorite subject to study deeply (your major) and can even pick a smaller second one (your minor).',
        level2:
          'Students specialize in a primary academic discipline (major) while taking general education courses and optional minors to build versatile skills.',
        exampleCareer: 'Any field — from Marine Biologist to Video Game Writer',
      },
      {
        id: 'uni-ov-research',
        title: 'Research Labs',
        emoji: '🔬',
        level1:
          'University professors spend most of their time doing experiments and writing discoveries — and students can help!',
        level2:
          'Unlike high school teachers, university faculty lead grant-funded research labs and scholarly projects, mentoring both undergrads and grad students.',
        exampleCareer: 'Research Scientist, Data Analyst, University Professor',
      },
      {
        id: 'uni-ov-degrees',
        title: "Bachelor's, Master's & PhD",
        emoji: '🎓',
        level1:
          'Start with a 4-year Bachelor\'s degree. Later, you can add a Master\'s (1–2 years) or a PhD research degree (4–6 years).',
        level2:
          'Universities offer tiered credentials: undergraduate Bachelor\'s (B.A./B.S.) and graduate Master\'s or doctoral (PhD) degrees for specialized research.',
        exampleCareer: 'Software Engineer (B.S.), Architect (M.Arch), Professor (PhD)',
      },
      {
        id: 'uni-ov-life',
        title: 'Campus & Student Life',
        emoji: '🏟️',
        level1:
          'Universities have clubs, sports, dorms where some students live, study lounges, and free tutoring centers.',
        level2:
          'Student organizations, residence halls, cultural centers, and academic advising help students build lifelong networks and leadership skills.',
        exampleCareer: 'Student Government, Robotics Club, First-Gen Mentors',
      },
      {
        id: 'uni-ov-aid',
        title: 'Financial Aid & Scholarships',
        emoji: '💡',
        level1:
          'Many students do NOT pay full price! Grants and scholarships are free money that help pay for classes and books.',
        level2:
          'Need-based grants (like Pell Grants), merit scholarships, work-study jobs, and starting via 2+2 community college transfer make university affordable.',
        exampleCareer: 'Financial Aid Advisors help every family apply for free!',
      },
    ],
  },

  'poster-philosophy': {
    id: 'poster-philosophy',
    sceneId: 'uni-philosophy',
    title: 'Philosophy & Humanities',
    subtitle: 'Big Questions, Clear Thinking & Human Stories',
    rootTitle: 'Humanities',
    rootLevel1:
      'Humanities classes ask big questions about people, fairness, history, languages, and how to think clearly!',
    rootLevel2:
      'The Humanities explore human culture, critical reasoning, ethics, language, and civic life — building elite analytical and communication skills.',
    accentColor: '#7c3aed',
    branches: [
      {
        id: 'phil-logic',
        title: 'Logic & Critical Thinking',
        emoji: '🧩',
        level1:
          'Learn how to spot tricks in arguments and prove whether an idea actually makes sense.',
        level2:
          'Formal and informal logic train you to evaluate evidence, detect fallacies, and construct airtight arguments — skills used in law and coding.',
        exampleCareer: 'Lawyer, Software Designer, Detective',
      },
      {
        id: 'phil-ethics',
        title: 'Ethics & AI Fairness',
        emoji: '⚖️',
        level1:
          'Explore what is right and fair — like what rules self-driving cars or AI chatbots should follow.',
        level2:
          'Applied ethics examines moral dilemmas in medicine, government, climate policy, and emerging technologies like artificial intelligence.',
        exampleCareer: 'AI Ethics Specialist, Hospital Bioethicist, Judge',
      },
      {
        id: 'phil-epistemology',
        title: 'Epistemology (How We Know)',
        emoji: '🔍',
        level1:
          'Ask: How do we know something is true? How can we tell real science from fake news?',
        level2:
          'Epistemology investigates the nature of knowledge, evidence, and belief — helping societies distinguish reliable facts from misinformation.',
        exampleCareer: 'Investigative Journalist, Science Writer, Professor',
      },
      {
        id: 'phil-polisci',
        title: 'Political Science',
        emoji: '🏛️',
        level1:
          'Study how cities, countries, and laws work — and how everyday people make their communities better.',
        level2:
          'Political scientists analyze governments, elections, public policy, and international relations to solve civic and global challenges.',
        exampleCareer: 'City Planner, Diplomat, Public Policy Analyst',
      },
      {
        id: 'phil-languages',
        title: 'World Languages',
        emoji: '🌎',
        level1:
          'Learn to speak, read, and connect with people across cultures in Spanish, Mandarin, Arabic, ASL, and more!',
        level2:
          'Studying world languages and linguistics deepens cultural fluency and opens international careers in diplomacy, healthcare, and global business.',
        exampleCareer: 'Interpreter, International Educator, Global Marketing Lead',
      },
      {
        id: 'phil-lit-history',
        title: 'Literature & History',
        emoji: '📖',
        level1:
          'Read powerful stories and uncover real events from the past so we can understand the world today.',
        level2:
          'Historians and literary scholars interpret primary sources and narratives to preserve memory, inform media, and sharpen persuasive writing.',
        exampleCareer: 'Museum Curator, Screenwriter, Book Editor',
      },
    ],
  },

  'poster-biology': {
    id: 'poster-biology',
    sceneId: 'uni-biology',
    title: 'Life Sciences & Biology',
    subtitle: 'Exploring Everything That Lives & Grows',
    rootTitle: 'Biology',
    rootLevel1:
      'Biology is the study of all living things — from tiny invisible cells to giant whales and rainforests!',
    rootLevel2:
      'Life Sciences investigate how living organisms function, evolve, and interact with their environments, driving breakthroughs in medicine and conservation.',
    accentColor: '#059669',
    branches: [
      {
        id: 'bio-cell',
        title: 'Cell Biology',
        emoji: '🧫',
        level1:
          'Zoom in with microscopes to see how the tiny building blocks inside every plant and animal stay alive.',
        level2:
          'Cellular biologists study organelles, signaling pathways, and cell division to understand tissue repair, immunity, and disease.',
        exampleCareer: 'Medical Researcher, Lab Scientist, Cancer Biologist',
      },
      {
        id: 'bio-genetics',
        title: 'Genetics & DNA',
        emoji: '🧬',
        level1:
          'Explore DNA — the secret instruction manual inside living things that decides traits like eye color.',
        level2:
          'Geneticists decode genomes and use tools like CRISPR to develop drought-resistant crops and targeted treatments for inherited conditions.',
        exampleCareer: 'Genetic Counselor, Biotech Scientist, Forensic Analyst',
      },
      {
        id: 'bio-ecology',
        title: 'Ecology & Conservation',
        emoji: '🌲',
        level1:
          'Study how animals, plants, water, and weather all depend on each other — and how to protect nature.',
        level2:
          'Ecologists monitor ecosystems, biodiversity, and climate impacts to restore habitats and guide sustainable land management.',
        exampleCareer: 'Wildlife Biologist, Park Ranger, Environmental Scientist',
      },
      {
        id: 'bio-micro',
        title: 'Microbiology',
        emoji: '🦠',
        level1:
          'Investigate tiny microbes like bacteria and yeast — some make yogurt and medicine, while others cause colds!',
        level2:
          'Microbiologists study bacteria, viruses, and fungi to design vaccines, keep food and water safe, and harness helpful microbes.',
        exampleCareer: 'Epidemiologist, Food Safety Scientist, Immunologist',
      },
      {
        id: 'bio-marine',
        title: 'Marine Biology',
        emoji: '🐙',
        level1:
          'Dive into ocean science! Study coral reefs, octopuses, sharks, and how to keep our seas healthy.',
        level2:
          'Marine biologists research ocean ecosystems, aquatic species behavior, and coastal conservation from tide pools to deep-sea vents.',
        exampleCareer: 'Marine Biologist, Aquarium Curator, Oceanographer',
      },
      {
        id: 'bio-prevet',
        title: 'Pre-Vet & Zoology',
        emoji: '🐾',
        level1:
          'Learn how animal bodies work so you can care for pets, farm animals, or wildlife at zoos and sanctuaries.',
        level2:
          'Zoology and pre-veterinary tracks cover animal anatomy, behavior, and nutrition, preparing students for veterinary school or wildlife care.',
        exampleCareer: 'Veterinarian, Zookeeper, Wildlife Rehabilitator',
      },
    ],
  },

  'poster-engineering': {
    id: 'poster-engineering',
    sceneId: 'uni-engineering',
    title: 'Engineering & Design',
    subtitle: 'Using Math, Science & Creativity to Build Solutions',
    rootTitle: 'Engineering',
    rootLevel1:
      'Engineers are creative problem-solvers who design bridges, robots, phones, rockets, and clean energy!',
    rootLevel2:
      'Engineering applies physics, mathematics, and iterative testing to invent, build, and optimize safe, reliable systems for society.',
    accentColor: '#2563eb',
    branches: [
      {
        id: 'eng-civil',
        title: 'Civil & Structural',
        emoji: '🌉',
        level1:
          'Design safe bridges, tunnels, skyscrapers, and clean water pipes that cities depend on every day.',
        level2:
          'Civil and structural engineers calculate load forces, materials strength, and earthquake resilience to build lasting public infrastructure.',
        exampleCareer: 'Bridge Engineer, Structural Designer, Urban Planner',
      },
      {
        id: 'eng-mech',
        title: 'Mechanical',
        emoji: '🤖',
        level1:
          'Build anything that moves — from roller coasters and electric bikes to robotic arms and wind turbines!',
        level2:
          'Mechanical engineers apply mechanics, thermodynamics, and CAD modeling to design engines, robotics, manufacturing tools, and energy systems.',
        exampleCareer: 'Robotics Engineer, Automotive Designer, Theme Park Engineer',
      },
      {
        id: 'eng-elec',
        title: 'Electrical',
        emoji: '⚡',
        level1:
          'Design the circuits, batteries, and power grids that bring electricity to homes, phones, and solar farms.',
        level2:
          'Electrical engineers develop microchips, renewable power grids, wireless communications, and control systems for modern electronics.',
        exampleCareer: 'Solar Grid Engineer, Audio Hardware Designer, Chip Engineer',
      },
      {
        id: 'eng-comp',
        title: 'Computer Engineering',
        emoji: '💻',
        level1:
          'Combine computer hardware and coding to build faster laptops, game consoles, and smart devices.',
        level2:
          'Computer engineers bridge hardware and software, architecting processors, embedded systems, and high-speed computing networks.',
        exampleCareer: 'Hardware Architect, Embedded Systems Engineer, AI Systems Dev',
      },
      {
        id: 'eng-bio',
        title: 'Biomedical',
        emoji: '🦾',
        level1:
          'Invent life-saving medical gear like robotic prosthetic arms, MRI scanners, and wearable heart monitors.',
        level2:
          'Biomedical engineers merge biology with engineering design to create prosthetics, surgical robotics, biocompatible implants, and diagnostic tools.',
        exampleCareer: 'Prosthetics Designer, Medical Device Engineer, Rehab Tech',
      },
      {
        id: 'eng-aero',
        title: 'Aerospace',
        emoji: '🚀',
        level1:
          'Design airplanes, drones, weather satellites, and rockets that explore the sky and outer space!',
        level2:
          'Aerospace engineers master aerodynamics, propulsion, and lightweight composites to create safer aircraft and deep-space exploration vehicles.',
        exampleCareer: 'Rocket Propulsion Engineer, Drone Designer, Flight Test Engineer',
      },
    ],
  },

  'poster-cc-overview': {
    id: 'poster-cc-overview',
    sceneId: 'cc-transfer',
    title: 'Community College Pathways',
    subtitle: 'Smart, Affordable & Hands-On Routes to Your Future',
    rootTitle: 'Community College',
    rootLevel1:
      'A local 2-year college with smaller classes, lower cost, and teachers focused 100% on helping you succeed!',
    rootLevel2:
      'Community colleges offer open-access higher education with teaching-first faculty, direct career training, and seamless 2+2 university transfer.',
    accentColor: '#0891b2',
    branches: [
      {
        id: 'cc-ov-certs',
        title: 'Career Certificates',
        emoji: '🛠️',
        level1:
          'Finish in 6 months to 1 year and jump straight into a real career like EMT, Welding, or IT Support!',
        level2:
          'Short-term, industry-aligned certificates focus exclusively on job-ready technical skills so graduates enter high-demand careers quickly.',
        exampleCareer: 'Paramedic, Certified Welder, Cybersecurity Technician',
      },
      {
        id: 'cc-ov-assoc',
        title: "2-Year Associate's Degrees",
        emoji: '📜',
        level1:
          'Earn a full college degree in 2 years — either to get hired right away (like Nursing) or to transfer.',
        level2:
          'Associate degrees (A.A., A.S., or A.A.S.) provide either direct entry into skilled professions or the first half of a 4-year Bachelor\'s degree.',
        exampleCareer: 'Registered Nurse (RN), Dental Hygienist, Robotics Tech',
      },
      {
        id: 'cc-ov-transfer',
        title: '2+2 University Transfer',
        emoji: '🔄',
        level1:
          'Do 2 years here for way less money, then move to a university for years 3 & 4. Same exact diploma!',
        level2:
          'Transfer agreements guarantee your general education and major-prep credits count toward a 4-year university, often cutting total tuition in half.',
        exampleCareer: 'Engineer, Teacher, Doctor, Lawyer — starting debt-smart!',
      },
      {
        id: 'cc-ov-teaching',
        title: 'Teaching-First Classes',
        emoji: '👩‍🏫',
        level1:
          'Classes are small (often 15–25 students) and instructors focus on teaching you, not writing research papers.',
        level2:
          'Community college faculty are hired specifically for teaching excellence and real-world industry experience, offering close one-on-one mentoring.',
        exampleCareer: 'Small labs, free tutoring, and flexible evening classes',
      },
      {
        id: 'cc-ov-apprentice',
        title: 'Paid Apprenticeships',
        emoji: '🤝',
        level1:
          'Get PAID to learn a skilled trade on the job while taking workshop classes at the college!',
        level2:
          'Earn-while-you-learn partnerships pair college lab instruction with paid on-site training from master craftspeople and local employers.',
        exampleCareer: 'Master Electrician, CNC Machinist, HVAC Specialist',
      },
    ],
  },

  'poster-nursing': {
    id: 'poster-nursing',
    sceneId: 'cc-nursing',
    title: 'Health Sciences & Nursing',
    subtitle: 'Hands-On Healthcare Careers in 1 to 2 Years',
    rootTitle: 'Health & Nursing',
    rootLevel1:
      'Train in real hospital-style labs to help people heal, stay healthy, and feel safe in emergencies!',
    rootLevel2:
      'Community college allied health programs combine clinical simulation with hospital rotations, launching graduates into essential medical careers.',
    accentColor: '#e11d48',
    branches: [
      {
        id: 'nurs-rn',
        title: 'Registered Nursing (RN)',
        emoji: '🩺',
        level1:
          'Care for patients, check vitals, give medicine safely, and work alongside doctors in hospitals or schools.',
        level2:
          'A 2-year Associate Degree in Nursing qualifies you for the NCLEX-RN license exam and immediate employment in hospitals, clinics, or ERs.',
        exampleCareer: 'ER Nurse, Pediatric Nurse, School Nurse',
      },
      {
        id: 'nurs-dental',
        title: 'Dental Hygiene',
        emoji: '🦷',
        level1:
          'Keep smiles healthy! Clean teeth, take X-rays, and teach kids and adults how to protect their gums.',
        level2:
          'Dental hygienists complete a 2-year clinical program mastering preventive oral care, periodontal screening, and patient health education.',
        exampleCareer: 'Licensed Dental Hygienist, Community Oral Health Specialist',
      },
      {
        id: 'nurs-emt',
        title: 'Paramedic & EMT',
        emoji: '🚑',
        level1:
          'Be the first hero on the scene! Ride in ambulances and give fast medical care during emergencies.',
        level2:
          'EMT certificates take as little as one semester, while Paramedic associate programs train responders in advanced life support and trauma care.',
        exampleCareer: 'Emergency Medical Technician, Flight Paramedic, Firefighter',
      },
      {
        id: 'nurs-rad',
        title: 'Radiologic Technology',
        emoji: '🩻',
        level1:
          'Operate high-tech X-ray and MRI machines that let doctors see inside bones and organs without surgery!',
        level2:
          'Radiologic technologists blend medical anatomy with imaging physics to capture precise diagnostic scans while keeping patients safe.',
        exampleCareer: 'X-Ray Technologist, MRI Specialist, Ultrasound Tech',
      },
      {
        id: 'nurs-vet',
        title: 'Veterinary Technology',
        emoji: '🐶',
        level1:
          'Be a nurse for animals! Help veterinarians take X-rays, run lab tests, and comfort furry patients.',
        level2:
          'Veterinary technicians earn a 2-year degree in animal clinical care, anesthesia monitoring, and laboratory diagnostics for clinics and zoos.',
        exampleCareer: 'Licensed Veterinary Technician, Animal Hospital Specialist',
      },
    ],
  },

  'poster-trades': {
    id: 'poster-trades',
    sceneId: 'cc-trades',
    title: 'Skilled Trades & Applied Tech',
    subtitle: 'High-Demand Careers Built With Your Hands & Brain',
    rootTitle: 'Trades & Tech',
    rootLevel1:
      'Learn real-world skills in workshops and tech labs — wiring power, welding metal, fixing cars, or stopping hackers!',
    rootLevel2:
      'Career & Technical Education (CTE) prepares students for high-wage, recession-resilient professions combining problem-solving with hands-on mastery.',
    accentColor: '#ea580c',
    branches: [
      {
        id: 'trades-elec',
        title: 'Electrical & Solar Tech',
        emoji: '⚡',
        level1:
          'Wire lights, breaker panels, EV chargers, and rooftop solar panels so buildings have safe power.',
        level2:
          'Electrical technicians master circuit math, national safety codes, and renewable energy installation for residential and industrial systems.',
        exampleCareer: 'Master Electrician, Solar Installer, Power Grid Tech',
      },
      {
        id: 'trades-weld',
        title: 'Welding & Fabrication',
        emoji: '🔥',
        level1:
          'Use super-hot arcs and precision tools to fuse steel into bridges, ships, sculptures, and race-car frames!',
        level2:
          'Welders and fabricators read engineering blueprints and apply TIG, MIG, and robotic welding for aerospace, construction, and manufacturing.',
        exampleCareer: 'Structural Welder, Underwater Welder, Metal Fabricator',
      },
      {
        id: 'trades-hvac',
        title: 'HVAC & Climate Systems',
        emoji: '❄️',
        level1:
          'Keep homes, hospitals, and movie theaters warm in winter and cool in summer with smart energy systems.',
        level2:
          'HVAC technicians install and troubleshoot heating, ventilation, air conditioning, and high-efficiency heat pumps that lower carbon footprints.',
        exampleCareer: 'HVAC Specialist, Green Building Tech, Refrigeration Engineer',
      },
      {
        id: 'trades-auto',
        title: 'Automotive & EV Tech',
        emoji: '🚗',
        level1:
          'Use diagnostic computers and tools to repair modern gas, hybrid, and all-electric vehicles!',
        level2:
          'Automotive technicians combine mechanical mastery with onboard computer diagnostics and high-voltage battery systems for next-gen vehicles.',
        exampleCareer: 'EV Service Specialist, Master Mechanic, Motorsport Tech',
      },
      {
        id: 'trades-cyber',
        title: 'Cybersecurity & IT',
        emoji: '🛡️',
        level1:
          'Protect schools, hospitals, and networks from hackers — and keep computers and Wi-Fi running smoothly!',
        level2:
          'Applied IT and cybersecurity programs train students in network defense, cloud administration, and ethical hacking with industry certifications.',
        exampleCareer: 'Cybersecurity Analyst, Network Admin, IT Support Lead',
      },
      {
        id: 'trades-culinary',
        title: 'Culinary Arts & Baking',
        emoji: '👨‍🍳',
        level1:
          'Train in a real restaurant kitchen to cook amazing dishes, bake pastries, and even run your own café!',
        level2:
          'Culinary programs teach knife skills, food science, nutrition, and hospitality management for restaurants, bakeries, and food entrepreneurship.',
        exampleCareer: 'Executive Chef, Pastry Chef, Food Truck Owner',
      },
    ],
  },

  'poster-rec-sports': {
    id: 'poster-rec-sports',
    sceneId: 'uni-rec-center',
    title: 'College Sports, Rec & Wellness',
    subtitle: 'Play, Stay Healthy & Explore Careers in Athletics',
    rootTitle: 'Sports & Rec',
    rootLevel1:
      'College athletics isn\'t just for pro-level stars — everyone can join fun campus leagues, stay active, or study sports science!',
    rootLevel2:
      'Campus athletics and recreation span NCAA varsity programs, competitive club teams, inclusive intramural leagues, wellness facilities, and sports-focused academic majors.',
    accentColor: '#dc2626',
    branches: [
      {
        id: 'rec-varsity',
        title: 'Varsity & Athletic Scholarships',
        emoji: '🏆',
        level1:
          'Varsity student-athletes represent their university against other schools and can earn scholarships while studying for a real degree.',
        level2:
          'NCAA and NAIA varsity programs combine elite intercollegiate competition with academic advising, study halls, and partial or full athletic scholarship aid.',
        exampleCareer: 'Student-Athlete, Collegiate Coach, Recruiting Coordinator',
      },
      {
        id: 'rec-intramurals',
        title: 'Club & Intramural Sports',
        emoji: '⚽',
        level1:
          'Want to play soccer, basketball, or ultimate frisbee just for fun? Join a campus intramural team with friends — zero experience required!',
        level2:
          'Student-run club sports compete regionally, while intramural leagues offer low-pressure on-campus tournaments across dozens of sports and esports.',
        exampleCareer: 'Campus Rec Director, Intramural Official, Event Coordinator',
      },
      {
        id: 'rec-wellness',
        title: 'Campus Fitness & Stress Relief',
        emoji: '🧘',
        level1:
          'Rec centers give students free access to gyms, courts, climbing walls, and group classes to stay healthy and shake off exam stress.',
        level2:
          'University recreation facilities promote physical and mental well-being through fitness classes, outdoor adventure trips, and peer wellness coaching.',
        exampleCareer: 'Wellness Coach, Personal Trainer, Outdoor Program Leader',
      },
      {
        id: 'rec-kinesiology',
        title: 'Sports & Kinesiology Careers',
        emoji: '🏃',
        level1:
          'Love sports and science? You can major in how the human body moves, help athletes heal from injuries, or manage pro teams!',
        level2:
          'Majors in Kinesiology, Exercise Science, Athletic Training, and Sports Management lead to careers in rehabilitation, biomechanics, and sports business.',
        exampleCareer: 'Athletic Trainer, Physical Therapist, Sports Management Director',
      },
    ],
  },

  'poster-clubs-abroad': {
    id: 'poster-clubs-abroad',
    sceneId: 'uni-clubs',
    title: 'Clubs, Study Abroad & Internships',
    subtitle: 'Build Friendships, Travel the World & Try Real Careers',
    rootTitle: 'Beyond Class',
    rootLevel1:
      'College is way more than homework — join fun clubs, earn scholarships to study in other countries, and try paid internships!',
    rootLevel2:
      'Co-curricular experiences like student organizations, funded study abroad programs, and credit-bearing internships build leadership, global fluency, and career readiness.',
    accentColor: '#f59e0b',
    branches: [
      {
        id: 'clubs-orgs',
        title: '100+ Student Clubs',
        emoji: '🎭',
        level1:
          'Find friends who love what you love — robotics, music, hiking, esports, cultural clubs, or start your own club!',
        level2:
          'Student-led organizations offer instant community, leadership roles, event budgets, and networking across every major on campus.',
        exampleCareer: 'Club President, Event Planner, Community Organizer',
      },
      {
        id: 'clubs-abroad',
        title: 'Study Abroad',
        emoji: '✈️',
        level1:
          'Take real college classes for a summer or semester in Japan, Spain, Ghana, or Costa Rica while earning credits!',
        level2:
          'Semester and summer exchange programs let students earn degree credits internationally, often taught in English and supported by scholarships.',
        exampleCareer: 'International Educator, Diplomat, Global Program Manager',
      },
      {
        id: 'clubs-travel-aid',
        title: 'Travel Scholarships',
        emoji: '🌟',
        level1:
          'You don\'t have to be rich to study abroad! Grants and special scholarships help first-gen students pay for flights and housing.',
        level2:
          'Federal Pell Grants carry over to approved study abroad terms, and awards like the Gilman Scholarship specifically fund underrepresented travelers.',
        exampleCareer: 'Study Abroad Advisor, Global Nonprofit Coordinator',
      },
      {
        id: 'clubs-internships',
        title: 'Paid Internships',
        emoji: '💼',
        level1:
          'Test-drive a real job over the summer — get paid, learn from pros, and build your resume before graduation!',
        level2:
          'Internships pair classroom knowledge with real-world workplace experience, frequently leading directly to full-time job offers after graduation.',
        exampleCareer: 'Museum Intern, Software Intern, Hospital Research Fellow',
      },
    ],
  },

  'poster-history-arts': {
    id: 'poster-history-arts',
    sceneId: 'uni-history',
    title: 'History, Media & Storytelling',
    subtitle: 'Investigating the Past & Creating Digital Stories',
    rootTitle: 'History & Media',
    rootLevel1:
      'Become a time-travel detective! Uncover real letters, photos, and maps, then turn discoveries into films, museums, and games.',
    rootLevel2:
      'History and Digital Media Arts combine primary-source archival research with documentary filmmaking, curation, and interactive storytelling.',
    accentColor: '#b45309',
    branches: [
      {
        id: 'hist-archives',
        title: 'Primary Sources & Archives',
        emoji: '📜',
        level1:
          'Skip boring memorization — examine real diaries, old newspapers, and historic maps to solve mysteries from the past!',
        level2:
          'Archival historians analyze firsthand documents, oral histories, and physical artifacts to reconstruct accurate, inclusive accounts of human events.',
        exampleCareer: 'Archivist, Historical Researcher, Investigative Journalist',
      },
      {
        id: 'hist-documentary',
        title: 'Documentary Film & Audio',
        emoji: '🎬',
        level1:
          'Use cameras, microphones, and editing software to turn true stories and community voices into films and podcasts.',
        level2:
          'Documentary and media production programs train students in cinematography, audio storytelling, scriptwriting, and ethical journalism.',
        exampleCareer: 'Documentary Filmmaker, Podcast Producer, Video Editor',
      },
      {
        id: 'hist-museums',
        title: 'Museums & Public History',
        emoji: '🏺',
        level1:
          'Design interactive museum exhibits, preserve rare treasures, and help families explore history up close!',
        level2:
          'Public historians and curators blend preservation science with exhibit design so museums, national parks, and heritage sites engage the public.',
        exampleCareer: 'Museum Curator, Exhibit Designer, Park Historian',
      },
      {
        id: 'hist-games',
        title: 'Game & Interactive Design',
        emoji: '🎮',
        level1:
          'Build rich worlds, characters, and storylines for video games, virtual reality tours, and digital art installations!',
        level2:
          'Digital media artists unite historical world-building, visual design, and narrative craft for gaming, animation, and interactive education.',
        exampleCareer: 'Game Narrative Designer, 3D World Artist, UX Storyteller',
      },
    ],
  },

  'poster-chemistry': {
    id: 'poster-chemistry',
    sceneId: 'uni-chemistry',
    title: 'Chemistry & Earth Science',
    subtitle: 'Atoms, Clean Water, Climate & Future Energy',
    rootTitle: 'Chemistry & Earth',
    rootLevel1:
      'Mix, test, and discover what the world is made of — from clean drinking water and rocks to electric-car batteries!',
    rootLevel2:
      'Chemistry and Earth Sciences investigate matter, chemical reactions, and planetary systems to solve environmental, energy, and health challenges.',
    accentColor: '#0d9488',
    branches: [
      {
        id: 'chem-water',
        title: 'Clean Water & Environment',
        emoji: '💧',
        level1:
          'Test rivers, soil, and air in the lab to spot pollution early and keep neighborhood water safe to drink!',
        level2:
          'Environmental chemists use spectroscopy and analytical testing to monitor water quality, remediate contaminants, and protect ecosystems.',
        exampleCareer: 'Water Quality Scientist, Environmental Chemist, EPA Analyst',
      },
      {
        id: 'chem-energy',
        title: 'Batteries & Green Energy',
        emoji: '🔋',
        level1:
          'Invent better batteries for electric cars, phones, and solar farms — plus new eco-friendly materials!',
        level2:
          'Materials chemists engineer high-capacity energy storage, solar photovoltaics, and biodegradable polymers to power a sustainable future.',
        exampleCareer: 'Battery Chemist, Materials Scientist, Clean Energy Researcher',
      },
      {
        id: 'chem-earth',
        title: 'Earth & Climate Science',
        emoji: '🌋',
        level1:
          'Study volcanoes, glaciers, weather patterns, and oceans to understand how our planet changes over time.',
        level2:
          'Geoscientists and climatologists analyze rock strata, atmospheric data, and satellite models to forecast hazards and guide climate resilience.',
        exampleCareer: 'Geologist, Climate Scientist, Meteorologist',
      },
      {
        id: 'chem-labs',
        title: 'Lab Credits & Paid Research',
        emoji: '🧪',
        level1:
          'Earn hands-on lab credits every week and even get paid as an undergrad to run real experiments with professors!',
        level2:
          'Weekly laboratory sections build precision instrumentation skills, preparing undergraduates for grant-funded research assistantships and STEM careers.',
        exampleCareer: 'Analytical Lab Chemist, Pharmacist, Forensic Scientist',
      },
    ],
  },

  'poster-cs-robotics': {
    id: 'poster-cs-robotics',
    sceneId: 'uni-cs',
    title: 'Computer Science & Robotics',
    subtitle: 'Coding, AI, Autonomous Machines & Teamwork',
    rootTitle: 'CS & Robotics',
    rootLevel1:
      'No coding experience needed! Learn to build apps, train helpful AI, and program smart robots that explore the real world.',
    rootLevel2:
      'Computer Science and Robotics unite algorithms, software engineering, artificial intelligence, and embedded sensors to build intelligent systems.',
    accentColor: '#4f46e5',
    branches: [
      {
        id: 'cs-beginner',
        title: 'Start From Zero Coding',
        emoji: '💡',
        level1:
          'Never written code before? Intro classes start at step one — teaching you how to turn creative ideas into working programs!',
        level2:
          'Foundational CS courses build algorithmic thinking and programming fluency from scratch, welcoming complete beginners from every background.',
        exampleCareer: 'Software Developer, App Creator, Web Engineer',
      },
      {
        id: 'cs-robotics',
        title: 'Autonomous Robotics',
        emoji: '🤖',
        level1:
          'Program rovers, drones, and robotic arms with cameras and sensors so they can navigate obstacles all on their own!',
        level2:
          'Robotics combines computer vision, control systems, and microcontroller programming to create machines for rescue, medicine, and space.',
        exampleCareer: 'Robotics Software Engineer, Autonomous Vehicle Dev, Drone Engineer',
      },
      {
        id: 'cs-ai',
        title: 'AI & Data Science',
        emoji: '🧠',
        level1:
          'Teach computers to recognize patterns — like spotting wildfires from satellites, translating languages, or helping doctors!',
        level2:
          'Machine learning and data science apply statistics and neural networks to extract insights and build responsible, human-centered AI tools.',
        exampleCareer: 'AI Engineer, Data Scientist, Machine Learning Researcher',
      },
      {
        id: 'cs-teamwork',
        title: 'Team Projects & Internships',
        emoji: '🚀',
        level1:
          'Code alongside teammates on apps and games, then land paid summer internships at tech companies and labs!',
        level2:
          'Collaborative software studios mirror real industry workflows — pairing agile teamwork with paid summer internships that launch high-demand careers.',
        exampleCareer: 'Full-Stack Engineer, Game Programmer, Product Manager',
      },
    ],
  },

  'poster-allied-health': {
    id: 'poster-allied-health',
    sceneId: 'cc-allied-health',
    title: 'Allied Health & Emergency Care',
    subtitle: 'Fast, Hands-On Medical Careers in 1 Semester to 2 Years',
    rootTitle: 'Allied Health',
    rootLevel1:
      'Help save lives and care for patients without 8 years of med school! Train fast for EMT, X-Ray, Ultrasound, or Dental careers.',
    rootLevel2:
      'Allied Health programs at community colleges pair high-tech clinical labs with real hospital rotations for rapid entry into essential healthcare roles.',
    accentColor: '#f43f5e',
    branches: [
      {
        id: 'ah-emt',
        title: 'EMT & Paramedic',
        emoji: '🚑',
        level1:
          'Become a certified EMT in just 1 semester! Respond to 911 calls, give emergency care, and help people when every second counts.',
        level2:
          'One-semester EMT certificates launch immediate careers in emergency response, with clear pathways into 2-year Paramedic and Fire Science degrees.',
        exampleCareer: 'EMT, Flight Paramedic, Firefighter-Paramedic',
      },
      {
        id: 'ah-imaging',
        title: 'X-Ray & Ultrasound Tech',
        emoji: '🩻',
        level1:
          'Use high-tech sound waves and medical scanners to peek inside the human body and help doctors spot injuries or check on babies!',
        level2:
          'Diagnostic medical sonography and radiologic technology programs train specialists in anatomy, imaging physics, and compassionate patient care.',
        exampleCareer: 'Ultrasound Tech (Sonographer), X-Ray Tech, MRI Technologist',
      },
      {
        id: 'ah-dental',
        title: 'Dental Hygiene & Assisting',
        emoji: '🦷',
        level1:
          'Keep community smiles bright! Clean teeth, take dental X-rays, and work steady daytime hours in friendly clinics.',
        level2:
          'Accredited dental programs combine campus clinic practice with preventive oral health science, leading to high-wage licensed careers in 1–2 years.',
        exampleCareer: 'Dental Hygienist, Orthodontic Assistant, Oral Health Educator',
      },
      {
        id: 'ah-clinicals',
        title: 'Real Hospital Clinicals',
        emoji: '🏥',
        level1:
          'Learn by doing! Practice on realistic training gear on campus, then shadow real paramedics and hospital pros.',
        level2:
          'Supervised clinical rotations at partner ambulances, clinics, and hospitals build real-world confidence and often connect students to their first employer.',
        exampleCareer: 'Respiratory Therapist, Physical Therapist Assistant, ER Tech',
      },
    ],
  },

  'poster-cyber-it': {
    id: 'poster-cyber-it',
    sceneId: 'cc-cyber',
    title: 'IT & Cybersecurity Operations',
    subtitle: 'Defend Networks, Earn Industry Certs & Launch Tech Fast',
    rootTitle: 'IT & Cyber',
    rootLevel1:
      'Be a digital bodyguard! Learn ethical hacking, build networks, and earn tech certifications that get you hired fast.',
    rootLevel2:
      'Applied IT and Cybersecurity programs focus on hands-on network defense, ethical hacking, cloud operations, and nationally recognized industry certifications.',
    accentColor: '#0284c7',
    branches: [
      {
        id: 'cyber-ethical',
        title: 'Ethical Hacking & Defense',
        emoji: '🕵️',
        level1:
          'Practice finding security weak spots in a safe lab so you can block real hackers and stop ransomware attacks!',
        level2:
          'Penetration testing and blue-team defense labs train students to detect intrusions, patch vulnerabilities, and respond to live security incidents.',
        exampleCareer: 'Cybersecurity Analyst, Ethical Hacker, SOC Specialist',
      },
      {
        id: 'cyber-certs',
        title: 'Industry Certifications',
        emoji: '🏅',
        level1:
          'Earn famous tech badges like CompTIA A+, Network+, and Security+ that employers recognize everywhere!',
        level2:
          'Coursework aligns directly with vendor-neutral certifications (CompTIA, Cisco, AWS) that validate job-ready technical mastery nationwide.',
        exampleCareer: 'Network Administrator, Systems Technician, Cloud Support Tech',
      },
      {
        id: 'cyber-community',
        title: 'Defending Hospitals & Schools',
        emoji: '🏥',
        level1:
          'Every hospital, school, bank, and city power grid needs IT pros to keep Wi-Fi running and private data locked tight.',
        level2:
          'Critical infrastructure organizations rely on trained cybersecurity defenders to safeguard patient records, student systems, and public utilities.',
        exampleCareer: 'Hospital IT Defender, School Systems Admin, Grid Security Tech',
      },
      {
        id: 'cyber-fast',
        title: 'Fast, Debt-Smart Tech Path',
        emoji: '⚡',
        level1:
          'Start working in IT in under 1 year with a certificate — or earn a 2-year degree without 4 years of university tuition!',
        level2:
          'Stackable IT certificates and Applied Associate degrees enable rapid tech employment, paid internships, and optional 2+2 university transfer.',
        exampleCareer: 'IT Support Specialist, Junior Security Engineer, Help Desk Lead',
      },
    ],
  },

  'poster-scholarships': {
    id: 'poster-scholarships',
    sceneId: 'uni-scholarships',
    title: 'Scholarships & Financial Aid',
    subtitle: 'Free Money, Smart Grants & Making College Affordable',
    rootTitle: 'Paying for College',
    rootLevel1:
      'Most students do NOT pay the full sticker price! Free grants, scholarships, and campus jobs make college way more affordable.',
    rootLevel2:
      'Financial aid combines non-repayable federal/state grants, merit and need-based scholarships, campus work-study, and transfer pathways to dramatically lower net tuition.',
    accentColor: '#0d9488',
    branches: [
      {
        id: 'schol-free',
        title: 'Scholarships = Free Money',
        emoji: '🌟',
        level1:
          'Scholarships never have to be paid back! You can win them for grades, essays, sports, art, community service, or being first-gen.',
        level2:
          'Merit, need-based, departmental, and local community scholarships can be stacked together to reduce tuition, housing, and textbook costs.',
        exampleCareer: 'Ask local libraries, clubs & school counselors for local awards!',
      },
      {
        id: 'schol-fafsa',
        title: 'FAFSA & Pell Grants',
        emoji: '🔑',
        level1:
          'Filling out the free FAFSA form unlocks federal Pell Grants — free government money for college that you never repay!',
        level2:
          'The Free Application for Federal Student Aid determines eligibility for federal Pell Grants, state grants, institutional aid, and subsidized support.',
        exampleCareer: 'Financial Aid Counselor, College Access Advisor',
      },
      {
        id: 'schol-workstudy',
        title: 'Flexible Work-Study Jobs',
        emoji: '☕',
        level1:
          'Earn money at a friendly campus job — like the library or science lab — with hours built right around your class schedule!',
        level2:
          'Federal Work-Study funds part-time on-campus employment designed to support academic schedules while building early resume experience.',
        exampleCareer: 'Library Assistant, Peer Tutor, Research Lab Helper',
      },
      {
        id: 'schol-netprice',
        title: 'Sticker Price vs. Net Price',
        emoji: '🧮',
        level1:
          'The price on a college website is before discounts! Subtract free grants and scholarships to see your real "net price."',
        level2:
          'Comparing net price calculators — and pairing scholarships with 2+2 community college transfer — helps families graduate with minimal or zero debt.',
        exampleCareer: 'Debt-Smart College Graduate in Any Field!',
      },
    ],
  },

  'poster-literature': {
    id: 'poster-literature',
    sceneId: 'uni-literature',
    title: 'Literature & Creative Writing',
    subtitle: 'Storytelling, Publishing, Media & Persuasive Voices',
    rootTitle: 'Lit & Writing',
    rootLevel1:
      'Read unforgettable books, write your own stories and scripts, and build communication skills every career loves!',
    rootLevel2:
      'Literature and Creative Writing cultivate narrative craft, literary analysis, editorial precision, and persuasive communication across publishing, media, and law.',
    accentColor: '#9333ea',
    branches: [
      {
        id: 'lit-workshop',
        title: 'Creative Writing Workshops',
        emoji: '✍️',
        level1:
          'Write short stories, poetry, comics, or movie scripts and trade friendly ideas around a small seminar table!',
        level2:
          'Small-group workshops train writers in character development, revision, voice, and constructive critique across fiction, poetry, and screenwriting.',
        exampleCareer: 'Novelist, Screenwriter, Podcast Scriptwriter',
      },
      {
        id: 'lit-publishing',
        title: 'Editing & Publishing',
        emoji: '📖',
        level1:
          'Help bring books, magazines, and graphic novels to life — from campus literary journals to major publishers!',
        level2:
          'Editorial and publishing courses teach manuscript evaluation, copyediting, layout design, and literary magazine production.',
        exampleCareer: 'Book Editor, Literary Agent, Magazine Producer',
      },
      {
        id: 'lit-games-media',
        title: 'Game & Media Storytelling',
        emoji: '🎬',
        level1:
          'Craft epic worlds, quest dialogue, and TV storylines for video game studios, streaming shows, and animation teams!',
        level2:
          'Narrative designers and media writers apply classic literary structure to interactive games, film, journalism, and digital brand storytelling.',
        exampleCareer: 'Game Narrative Writer, TV Staff Writer, Journalist',
      },
      {
        id: 'lit-law-comm',
        title: 'Law, Advocacy & Communication',
        emoji: '⚖️',
        level1:
          'Strong readers and clear writers shine in courtrooms, nonprofits, science communication, and leadership roles!',
        level2:
          'Deep reading comprehension and analytical writing make English and Literature majors top candidates for law school, public policy, and executive communications.',
        exampleCareer: 'Attorney, Speechwriter, Science Communicator',
      },
    ],
  },

  'poster-physics': {
    id: 'poster-physics',
    sceneId: 'uni-physics',
    title: 'Physics & Astronomy',
    subtitle: 'From Quantum Lasers to Distant Exoplanets',
    rootTitle: 'Physics & Astro',
    rootLevel1:
      'Explore how the universe works — from invisible atoms and laser beams to black holes, stars, and new planets!',
    rootLevel2:
      'Physics and Astronomy investigate fundamental laws of matter, energy, optics, and cosmology, powering breakthroughs in space exploration, energy, and computing.',
    accentColor: '#0284c7',
    branches: [
      {
        id: 'phys-astro',
        title: 'Astronomy & Exoplanets',
        emoji: '🔭',
        level1:
          'Aim rooftop and space telescopes at the night sky to study Saturn, exploding stars, and planets orbiting other suns!',
        level2:
          'Observational astronomers use spectroscopy, orbital mechanics, and telescope data pipelines to discover exoplanets and map cosmic evolution.',
        exampleCareer: 'Astrophysicist, NASA Mission Scientist, Planetarium Director',
      },
      {
        id: 'phys-optics',
        title: 'Lasers, Light & Quantum Tech',
        emoji: '✨',
        level1:
          'Experiment with mirrors, fiber optics, and super-fast lasers that power the internet and next-gen quantum computers!',
        level2:
          'Optics and quantum physics drive telecommunications, precision medical lasers, semiconductor chips, and quantum information science.',
        exampleCareer: 'Optical Engineer, Quantum Computing Researcher, Laser Physicist',
      },
      {
        id: 'phys-energy',
        title: 'Clean Energy & Materials',
        emoji: '☀️',
        level1:
          'Design better solar panels, fusion reactors, and superconductors that move electricity without wasting energy!',
        level2:
          'Condensed-matter and energy physicists develop high-efficiency photovoltaics, grid-scale storage, and next-generation clean power technologies.',
        exampleCareer: 'Solar Physics Engineer, Energy Researcher, Materials Scientist',
      },
      {
        id: 'phys-medical',
        title: 'Medical Physics & Data',
        emoji: '🧲',
        level1:
          'Use physics to build MRI scanners and precision cancer treatments — or solve big data puzzles for tech teams!',
        level2:
          'Medical physicists and quantitative analysts apply physics modeling, radiation safety, and computational simulation to healthcare and industry.',
        exampleCareer: 'Medical Physicist, MRI Systems Specialist, Data Scientist',
      },
    ],
  },

  'poster-mech': {
    id: 'poster-mech',
    sceneId: 'uni-mech',
    title: 'Mechanical & Aerospace Engineering',
    subtitle: 'Machines That Fly, Spin, Launch & Move the World',
    rootTitle: 'Mech & Aero',
    rootLevel1:
      'Design and test drones, rockets, electric cars, wind turbines, and robotic arms using 3D software and wind tunnels!',
    rootLevel2:
      'Mechanical and Aerospace Engineering apply aerodynamics, thermodynamics, CAD design, and propulsion to create high-performance vehicles and machines.',
    accentColor: '#0369a1',
    branches: [
      {
        id: 'mech-aero',
        title: 'Aerodynamics & Wind Tunnels',
        emoji: '✈️',
        level1:
          'Shape sleek airplane wings and drones, then test how air flows over them inside a real campus wind tunnel!',
        level2:
          'Aerodynamics engineers combine computational fluid dynamics (CFD) with wind-tunnel testing to optimize lift, stability, and fuel efficiency.',
        exampleCareer: 'Aerodynamics Engineer, Flight Test Engineer, Drone Designer',
      },
      {
        id: 'mech-space',
        title: 'Rockets & Space Systems',
        emoji: '🚀',
        level1:
          'Build satellites, Mars rover wheels, and rocket engines that survive the extreme cold and heat of outer space!',
        level2:
          'Astronautical engineering focuses on orbital mechanics, spacecraft propulsion, thermal shielding, and lightweight aerospace composites.',
        exampleCareer: 'Propulsion Engineer, Satellite Systems Engineer, NASA Engineer',
      },
      {
        id: 'mech-cad',
        title: '3D CAD & Rapid Prototyping',
        emoji: '⚙️',
        level1:
          'Sketch parts in 3D on a computer, 3D-print or machine prototypes, and test them until they work like magic!',
        level2:
          'Iterative CAD modeling, finite-element stress analysis, and hands-on machining turn engineering concepts into manufacturable hardware.',
        exampleCareer: 'Mechanical Design Engineer, Product Engineer, Mechatronics Dev',
      },
      {
        id: 'mech-clean',
        title: 'EVs, Robotics & Clean Power',
        emoji: '🌬️',
        level1:
          'Engineer quieter electric cars, giant offshore wind turbines, and nimble robots that help people every day!',
        level2:
          'Thermal-fluid and mechanical systems engineers lead the transition to electric mobility, renewable turbines, and automated robotics.',
        exampleCareer: 'EV Powertrain Engineer, Wind Turbine Designer, Robotics Engineer',
      },
    ],
  },

  'poster-medlab': {
    id: 'poster-medlab',
    sceneId: 'cc-medlab',
    title: 'Medical Lab & Pharmacy Tech',
    subtitle: 'Behind-the-Scenes Healthcare Science in 1 to 2 Years',
    rootTitle: 'Med Lab & Pharm',
    rootLevel1:
      'Love science and helping patients without the chaos of an ER? Run hospital lab tests or prepare life-saving medicines!',
    rootLevel2:
      'Medical Laboratory and Pharmacy Technician programs train precision healthcare specialists in clinical diagnostics, sterile compounding, and patient safety.',
    accentColor: '#db2777',
    branches: [
      {
        id: 'medlab-diagnostics',
        title: 'Medical Lab Diagnostics',
        emoji: '🧪',
        level1:
          'Be a medical detective! Analyze blood samples under microscopes and run high-tech machines that help doctors diagnose illness.',
        level2:
          'Medical Lab Technicians perform hematology, microbiology, and clinical chemistry analyses that inform roughly 70% of physician diagnoses.',
        exampleCareer: 'Medical Lab Technician (MLT), Blood Bank Specialist, Lab Analyst',
      },
      {
        id: 'medlab-pharm',
        title: 'Pharmacy Technician',
        emoji: '💊',
        level1:
          'Work alongside pharmacists measuring safe doses, mixing sterile hospital IVs, and helping families get the right medicine!',
        level2:
          'Pharmacy technicians master pharmacology fundamentals, dosage calculations, sterile compounding, and national certification standards in under a year.',
        exampleCareer: 'Certified Pharmacy Tech (CPhT), Hospital IV Compounding Tech',
      },
      {
        id: 'medlab-phleb',
        title: 'Phlebotomy & Quick Certs',
        emoji: '🩺',
        level1:
          'Earn a Phlebotomy or Pharmacy Tech certificate in just 1–2 semesters and start working in a clinic or hospital fast!',
        level2:
          'Short-term stackable health certificates provide rapid entry into clinical employment with steady schedules, benefits, and employer tuition support.',
        exampleCareer: 'Certified Phlebotomist, Clinical Specimen Tech, Clinic Assistant',
      },
      {
        id: 'medlab-ladder',
        title: 'Earn While You Climb',
        emoji: '📈',
        level1:
          'Start with a 1- or 2-year credential, earn great pay, and transfer later if you ever want to become a Pharmacist or Scientist!',
        level2:
          'Hospital lab and pharmacy roles frequently offer tuition reimbursement for 2+2 university transfer into Clinical Lab Science, Biology, or Pre-Pharmacy.',
        exampleCareer: 'Clinical Lab Scientist (MLS), Pharmacist (PharmD), Biotech Tech',
      },
    ],
  },

  'poster-fab': {
    id: 'poster-fab',
    sceneId: 'cc-fab',
    title: 'Welding, CNC & Robotics Fab',
    subtitle: 'Precision Metalwork, Computer Milling & Industrial Robots',
    rootTitle: 'Welding & CNC',
    rootLevel1:
      'Turn digital blueprints into real metal parts! Master TIG/MIG welding, computer-guided CNC mills, and factory robots.',
    rootLevel2:
      'Advanced manufacturing programs combine precision CNC programming, certified structural welding, and industrial robotics for high-wage aerospace and EV careers.',
    accentColor: '#c2410c',
    branches: [
      {
        id: 'fab-cnc',
        title: 'CNC Precision Machining',
        emoji: '🔧',
        level1:
          'Program high-tech machines to carve solid aluminum and titanium into jet engine parts, medical tools, and EV gears!',
        level2:
          'CNC machinists program CAM toolpaths and operate multi-axis mills and lathes to tolerances measured in thousandths of an inch.',
        exampleCareer: 'CNC Programmer, Aerospace Machinist, Tool & Die Maker',
      },
      {
        id: 'fab-welding',
        title: 'TIG, MIG & Structural Welding',
        emoji: '🔥',
        level1:
          'Fuse steel and aluminum with steady hands and skill — building bridges, ships, rocket frames, and metal art!',
        level2:
          'Certified welders master blueprint reading, metallurgy, and AWS-standard TIG, MIG, and stick welding for construction, energy, and aerospace.',
        exampleCareer: 'AWS Certified Welder, Aerospace Fabricator, Pipefitter',
      },
      {
        id: 'fab-robotics',
        title: 'Industrial Robotics & Automation',
        emoji: '🤖',
        level1:
          'Program and maintain the robotic arms that weld car frames, assemble solar panels, and run modern smart factories!',
        level2:
          'Mechatronics and robotics technicians integrate programmable logic controllers (PLCs), robotic end-effectors, and vision sensors on automated lines.',
        exampleCareer: 'Robotics Technician, Automation Specialist, PLC Programmer',
      },
      {
        id: 'fab-apprentice',
        title: 'Fast Certs & Paid Apprenticeships',
        emoji: '🏅',
        level1:
          'Earn national AWS or NIMS certifications in 1–2 semesters — many employers pay you while you finish training!',
        level2:
          'Industry-recognized credentials and employer-sponsored apprenticeships launch debt-smart careers with strong starting wages and rapid advancement.',
        exampleCareer: 'Manufacturing Lead, Quality Inspector, Custom Fab Shop Owner',
      },
    ],
  },

  'poster-cc-aid': {
    id: 'poster-cc-aid',
    sceneId: 'cc-aid',
    title: 'Financial Aid & Promise Grants',
    subtitle: 'Free Tuition Programs, Pell Grants & Graduating Debt-Free',
    rootTitle: 'Zero-Debt Aid',
    rootLevel1:
      'Community college is built to be affordable! Free Pell Grants and state Promise programs often cover 100% of your tuition.',
    rootLevel2:
      'Combining federal Pell Grants, state College Promise free-tuition programs, and campus emergency support allows many community college students to graduate debt-free.',
    accentColor: '#0d9488',
    branches: [
      {
        id: 'cc-aid-pell',
        title: 'Federal Pell Grants',
        emoji: '🎓',
        level1:
          'Free money from the government based on family income — often pays all your Harborview classes PLUS textbooks!',
        level2:
          'Need-based federal Pell Grants never require repayment and frequently cover full community college tuition with remaining funds for books and supplies.',
        exampleCareer: 'Unlocked automatically by filing the free FAFSA!',
      },
      {
        id: 'cc-aid-promise',
        title: 'State Promise Free Tuition',
        emoji: '🌟',
        level1:
          'Many states and cities pay 100% of your first 2 years of community college tuition right out of high school!',
        level2:
          'State and local College Promise initiatives waive community college tuition for eligible first-time students, creating a debt-free launchpad into careers or transfer.',
        exampleCareer: '2 Years of College Tuition Covered at $0!',
      },
      {
        id: 'cc-aid-nodebt',
        title: 'Graduate With Zero Loans',
        emoji: '💡',
        level1:
          'Finish a career degree without big loans — or save $25,000+ on your first 2 years before transferring to university!',
        level2:
          'Low base tuition paired with stackable grants minimizes borrowing so graduates keep their full starting paycheck or transfer with strong financial footing.',
        exampleCareer: 'Debt-Free Nurse, Tech Specialist, or Transfer Junior',
      },
      {
        id: 'cc-aid-support',
        title: 'Emergency Aid & Campus Support',
        emoji: '🤝',
        level1:
          'Free laptop loans, campus food pantry, bus passes, and emergency micro-grants keep life bumps from stopping your classes!',
        level2:
          'Wraparound student support services — including emergency micro-grants, technology lending, and transit passes — remove non-academic barriers to graduation.',
        exampleCareer: 'Financial Aid Advisor, Student Success Navigator',
      },
    ],
  },

  'poster-cc-career': {
    id: 'poster-cc-career',
    sceneId: 'cc-career',
    title: 'Careers & Paid Apprenticeships',
    subtitle: 'Earn While You Learn & Connect Directly With Local Employers',
    rootTitle: 'Career Launch',
    rootLevel1:
      'Get paid to learn on the job, practice interviews for free, and meet local hospitals and tech firms hiring right on campus!',
    rootLevel2:
      'Community college career centers bridge classroom training and local industry through employer-paid apprenticeships, hiring fairs, and lifelong career coaching.',
    accentColor: '#0284c7',
    branches: [
      {
        id: 'cc-car-apprentice',
        title: 'Employer-Paid Apprenticeships',
        emoji: '🔧',
        level1:
          'Work alongside pros for a real hourly paycheck while your employer helps pay your Harborview tuition!',
        level2:
          'Registered apprenticeships combine paid, mentored on-the-job training with related technical instruction, leading to portable industry credentials and full-time roles.',
        exampleCareer: 'Electrical Apprentice, Marine Tech, IT Support Apprentice',
      },
      {
        id: 'cc-car-pipelines',
        title: 'Local Employer Hiring Pipelines',
        emoji: '🏥',
        level1:
          'Nearby hospitals, tech companies, and marinas help design our classes and recruit Harborview grads first!',
        level2:
          'Industry advisory boards align coursework with regional workforce demand, giving students direct access to clinical placements, externships, and campus job fairs.',
        exampleCareer: 'Hospital RN, Cybersecurity Analyst, CNC Machinist',
      },
      {
        id: 'cc-car-coaching',
        title: 'Free Resumes & Mock Interviews',
        emoji: '💼',
        level1:
          'Never had a job before? Advisors help build your resume, practice interview questions, and lend out free interview clothes!',
        level2:
          'Career centers provide complimentary resume workshops, mock technical interviews, LinkedIn reviews, and professional attire closets for all students and alumni.',
        exampleCareer: 'Career Coach, Workforce Coordinator, Recruiter',
      },
      {
        id: 'cc-car-changers',
        title: 'Flexible Paths for Every Age',
        emoji: '🔄',
        level1:
          'Whether you\'re 18 right out of high school or 35 switching into a brand-new career, evening and weekend classes fit your life!',
        level2:
          'Modular certificates, evening/hybrid schedules, and credit-for-prior-learning policies support both recent grads and adult career changers reskilling for growth fields.',
        exampleCareer: 'Career-Changer in Cyber, Healthcare, or Clean Energy',
      },
    ],
  },

  'poster-cc-culinary': {
    id: 'poster-cc-culinary',
    sceneId: 'cc-culinary',
    title: 'Culinary Arts & Hospitality',
    subtitle: 'Real Kitchens, Pastry Ovens & Running the Harbour Café',
    rootTitle: 'Culinary Arts',
    rootLevel1:
      'Cook, bake, and run a real waterfront café on campus — earning culinary credentials without $60,000 private school debt!',
    rootLevel2:
      'Community college culinary and hospitality programs deliver commercial kitchen mastery, food safety certification, and restaurant business training at a fraction of private institute costs.',
    accentColor: '#d97706',
    branches: [
      {
        id: 'cul-cafe',
        title: 'Student-Run Harbour Café',
        emoji: '☕',
        level1:
          'Prep real seasonal menus, steam lattes, and serve hungry students and coastal visitors right in our teaching café!',
        level2:
          'Live-service café operations give students daily experience in high-volume prep, espresso craft, point-of-sale budgeting, and guest hospitality.',
        exampleCareer: 'Café Manager, Barista Trainer, Restaurant Shift Lead',
      },
      {
        id: 'cul-baking',
        title: 'Baking, Pastry & Food Science',
        emoji: '🥐',
        level1:
          'Master artisan sourdough, chocolate work, and pastry chemistry in real commercial deck ovens!',
        level2:
          'Baking and pastry tracks teach fermentation science, laminated doughs, allergen-safe baking, and commercial production scaling.',
        exampleCareer: 'Pastry Chef, Artisan Baker, Bakery Business Owner',
      },
      {
        id: 'cul-management',
        title: 'Restaurant & Hotel Management',
        emoji: '🍽️',
        level1:
          'Learn how to price menus, lead kitchen teams, plan big coastal events, and even launch your own food truck!',
        level2:
          'Hospitality management coursework covers cost control, supply-chain sourcing, ServSafe compliance, and entrepreneurship for restaurants and resorts.',
        exampleCareer: 'Executive Chef, Food Truck Owner, Hotel Event Director',
      },
      {
        id: 'cul-debtfree',
        title: 'Skip the $60k Culinary Debt',
        emoji: '💡',
        level1:
          'Learn the exact same pro knife skills and chef certifications for a fraction of the price — save your money for your own dream kitchen!',
        level2:
          'Accredited community college culinary degrees provide identical ServSafe and ACF-aligned training without the heavy student debt of for-profit culinary schools.',
        exampleCareer: 'Test-Kitchen Developer, Private Chef, Catering Founder',
      },
    ],
  },

  'poster-cc-marine': {
    id: 'poster-cc-marine',
    sceneId: 'cc-marine',
    title: 'Marine Tech & Coastal Science',
    subtitle: 'Engines, Boatbuilding, Water Quality & Ocean Careers',
    rootTitle: 'Marine & Coastal',
    rootLevel1:
      'Work right on the harbour! Repair marine engines, build wooden boats, test bay water quality, and launch an outdoor maritime career.',
    rootLevel2:
      'Marine Technology and Coastal Science unite hands-on maritime mechanics, boatbuilding craft, and environmental bay monitoring for high-demand waterfront careers.',
    accentColor: '#0369a1',
    branches: [
      {
        id: 'mar-engines',
        title: 'Marine Diesel & Outboard Repair',
        emoji: '⚙️',
        level1:
          'Diagnose and rebuild powerful boat engines, propellers, and waterproof marine electrical systems right in the boathouse!',
        level2:
          'ABYC-aligned marine propulsion training covers diesel and outboard diagnostics, corrosion control, radar/sonar wiring, and safe vessel maintenance.',
        exampleCareer: 'Certified Marine Mechanic, Ferry Engineer, Marina Tech',
      },
      {
        id: 'mar-boatbuilding',
        title: 'Boatbuilding & Hull Craft',
        emoji: '⛵',
        level1:
          'Shape curved wooden planks and high-tech fiberglass composites to build and restore real seaworthy boats!',
        level2:
          'Boatbuilding labs teach marine woodworking, lofting blueprints, epoxy composite lamination, and structural hull repair for commercial and custom shipyards.',
        exampleCareer: 'Shipwright, Composite Boatbuilder, Yacht Restoration Tech',
      },
      {
        id: 'mar-science',
        title: 'Coastal Water & Bay Monitoring',
        emoji: '🌊',
        level1:
          'Head out on the harbour skiff to test ocean oxygen, track tides, protect kelp forests, and study marine wildlife!',
        level2:
          'Coastal science fieldwork trains students in water-quality sensors, estuarine ecology, and environmental sampling — with 2+2 transfer into Marine Biology.',
        exampleCareer: 'Coastal Science Tech, Water Quality Monitor, Marine Biologist',
      },
      {
        id: 'mar-aquaculture',
        title: 'Aquaculture & Maritime Careers',
        emoji: '⚓',
        level1:
          'Explore sustainable oyster & kelp farming, harbor patrol, and paid marina apprenticeships right on the water!',
        level2:
          'Blue-economy pathways connect graduates to sustainable shellfish/seaweed aquaculture, port logistics, Coast Guard trades, and commercial maritime operations.',
        exampleCareer: 'Aquaculture Specialist, Harbor Patrol Tech, Merchant Mariner',
      },
    ],
  },
};
