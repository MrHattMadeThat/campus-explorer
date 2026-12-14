import type { PosterData } from '../types/game';

export const POSTERS: Record<string, PosterData> = {
  'poster-uni-overview': {
    id: 'poster-uni-overview',
    sceneId: 'uni-student-center',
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
    sceneId: 'cc-student-center',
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
};
