import type { CampusFlyerItem, CasualStudentData } from '../types/game';

export const BULLETIN_BOARD_ID = 'uni-bulletin-board';

export const CASUAL_STUDENTS: CasualStudentData[] = [
  // ============ MAPLEWOOD UNIVERSITY STUDENTS ============
  {
    id: 'student-toby',
    name: 'Toby',
    majorOrYear: 'Sophomore · Communications',
    campus: 'university',
    position: [-6.8, 0, 42.6],
    rotationY: 0.4,
    outfitColor: '#f59e0b',
    pantsColor: '#1e293b',
    hairColor: '#78350f',
    skinColor: '#f3cfb3',
    accentColor: '#fef3c7',
    vibeTag: 'Clubs & Campus Events',
    openingLine:
      "Hey! Are you checking out the Student Center? Wait till you see the Club Fair out here in the fall — there are over 80 clubs, from Photography to Dungeons & Dragons!",
    replyPrompt: "What's your favorite Student Center tradition?",
    followUpLine:
      "Definitely the Late-Night Pancake Breakfast during finals week! The professors literally wear aprons and flip pancakes for us at 10 PM while we take a study break. College is way friendlier than movies make it look!",
  },
  {
    id: 'student-aisha',
    name: 'Aisha',
    majorOrYear: 'Junior · History & Pre-Law',
    campus: 'university',
    position: [-4.2, 0, -15.5],
    rotationY: 0.5,
    outfitColor: '#0f766e',
    pantsColor: '#334155',
    hairColor: '#111827',
    skinColor: '#8d5524',
    accentColor: '#ccfbf1',
    hasGlasses: true,
    vibeTag: 'Library & Office Hours',
    openingLine:
      "I basically live on the third floor of the Rotunda Library — it's the quiet reading floor with giant skylights where I can finish a whole essay without getting distracted!",
    replyPrompt: 'What helped you most when classes got tough?',
    followUpLine:
      "Going to my professor's Office Hours! My freshman year I was super nervous to knock on her door, but she walked me through my paper step-by-step and even recommended a paid research internship. Never be shy to drop in!",
  },
  {
    id: 'student-leo',
    name: 'Leo',
    majorOrYear: 'Freshman · Kinesiology',
    campus: 'university',
    position: [30.5, 0, -8.5],
    rotationY: -1.2,
    outfitColor: '#dc2626',
    pantsColor: '#1f2937',
    hairColor: '#27170d',
    skinColor: '#d9a077',
    accentColor: '#fee2e2',
    vibeTag: 'Intramurals & Fitness',
    openingLine:
      "Just catching my breath after a few laps! One of the coolest things about college is that you get a break between lectures — sometimes I jog out here or shoot hoops at the Rec Center before my afternoon class.",
    replyPrompt: 'Do you have to be a star athlete to play sports here?',
    followUpLine:
      "No way! I play in the intramural soccer league with kids from my dorm hallway. Half of us had never even played soccer before — we named our team 'The Maplewood Mudslides' and just play for fun every Thursday night!",
  },
  {
    id: 'student-mei',
    name: 'Mei',
    majorOrYear: 'Freshman · Psychology',
    campus: 'university',
    position: [-31.5, 0, 3.0],
    rotationY: 1.4,
    outfitColor: '#7c3aed',
    pantsColor: '#1e293b',
    hairColor: '#0f172a',
    skinColor: '#f5d5bc',
    accentColor: '#ede9fe',
    vibeTag: 'Dorm Life & Roommates',
    openingLine:
      "This pond is my secret study spot! Whenever my dorm hall gets loud with people playing Mario Kart, I grab my flashcards and come sit by the water.",
    replyPrompt: "What's it actually like living in a college dorm?",
    followUpLine:
      "Honestly, way more fun than I expected! My roommate and I made a simple 'roommate agreement' on day one about bedtime and headphones, so we get along great. Plus the dining hall is a two-minute walk — no dishes to wash!",
  },
  {
    id: 'student-devon',
    name: 'Devon',
    majorOrYear: 'Sophomore · Mechanical Engineering',
    campus: 'university',
    position: [10.5, 0, 8.5],
    rotationY: -1.1,
    outfitColor: '#2563eb',
    pantsColor: '#334155',
    hairColor: '#18181b',
    skinColor: '#6f4226',
    accentColor: '#dbeafe',
    hasGlasses: true,
    vibeTag: 'Robotics & Maker Clubs',
    openingLine:
      "Heading over to Engineering Hall for Robotics Club! We're building a rover that can pick up tennis balls autonomously for a spring competition.",
    replyPrompt: 'Did you already know how to code before college?',
    followUpLine:
      "Zero coding experience! I joined the club my very first week just because the robot looked cool. The seniors taught me how to solder wires and write my first Python script from scratch — college clubs love beginners!",
  },

  // ============ HARBORVIEW COMMUNITY COLLEGE STUDENTS ============
  {
    id: 'student-hannah',
    name: 'Hannah',
    majorOrYear: '2nd Year · Nursing (ADN)',
    campus: 'community-college',
    position: [-7.5, 0, -6.5],
    rotationY: 0.6,
    outfitColor: '#0f766e',
    pantsColor: '#115e59',
    hairColor: '#451a03',
    skinColor: '#f3cfb3',
    accentColor: '#fecdd3',
    vibeTag: 'Work & Study Balance',
    openingLine:
      "Hey! Welcome to Harborview! I just finished my morning anatomy lab and I'm grabbing lunch before my afternoon shift at the neighborhood clinic.",
    replyPrompt: 'How do you balance a job with college classes?',
    followUpLine:
      "Harborview makes it super doable because they offer morning, evening, and hybrid classes! Lots of students here work part-time or help their families while taking nursing prereqs, and the instructors totally get it.",
  },
  {
    id: 'student-mateo',
    name: 'Mateo',
    majorOrYear: '2nd Year · 2+2 Engineering Transfer',
    campus: 'community-college',
    position: [7.5, 0, -6.5],
    rotationY: -0.6,
    outfitColor: '#0284c7',
    pantsColor: '#1e293b',
    hairColor: '#1c1917',
    skinColor: '#c68652',
    accentColor: '#e0f2fe',
    vibeTag: '2+2 Transfer Path',
    openingLine:
      "I'm wrapping up my second year here at Harborview — next fall I'm transferring straight into Maplewood University as a junior in Engineering!",
    replyPrompt: 'Why did you start at community college first?',
    followUpLine:
      "My classes only have 18 students so I got tons of help in Calculus and Physics, AND I saved over $25,000 compared to starting at a 4-year school! When I graduate from Maplewood, my Bachelor's diploma will be 100% identical.",
  },

  // ============ INDOOR HALLWAY STUDENTS (2 PER BUILDING LOBBY) ============

  // --- Humanities Hall Lobby ---
  {
    id: 'student-zoe',
    name: 'Zoe',
    majorOrYear: 'Junior · Fine Arts & History',
    campus: 'university',
    sceneId: 'uni-humanities-hall',
    position: [-4.6, 0, 4.6],
    rotationY: 1.35,
    outfitColor: '#9333ea',
    pantsColor: '#1e293b',
    hairColor: '#451a03',
    skinColor: '#f3cfb3',
    accentColor: '#f3e8ff',
    vibeTag: 'Sketching & Museum Curation',
    openingLine:
      "Hey! I love snagging this lobby couch between classes to sketch historic artifacts from Dr. Kim's archive — Humanities Hall has the best quiet light on campus.",
    replyPrompt: 'How do Fine Arts and History fit together?',
    followUpLine:
      "I'm designing visual layouts for a real local museum exhibit this semester! Combining art with historical research lets me turn centuries-old stories into displays people can actually walk through.",
  },
  {
    id: 'student-marcus',
    name: 'Marcus',
    majorOrYear: 'Sophomore · Creative Writing & Philosophy Minor',
    campus: 'university',
    sceneId: 'uni-humanities-hall',
    position: [4.6, 0, 5.8],
    rotationY: -1.45,
    outfitColor: '#b45309',
    pantsColor: '#334155',
    hairColor: '#18181b',
    skinColor: '#7c4a2d',
    accentColor: '#fef3c7',
    hasGlasses: true,
    vibeTag: 'Seminar Discussions',
    openingLine:
      "Just came out of Prof. Beaumont's Creative Writing workshop and heading to Philosophy next! The best part of Humanities classes is sitting around a table trading wild ideas.",
    replyPrompt: 'Are college seminar discussions intimidating?',
    followUpLine:
      "Not at all — it's way more like a really good podcast conversation than a quiz! Nobody expects you to have all the answers; professors literally love when you ask a curious question.",
  },

  // --- Science Hall Lobby ---
  {
    id: 'student-priya',
    name: 'Priya',
    majorOrYear: 'Junior · Pre-Med Biology',
    campus: 'university',
    sceneId: 'uni-science-hall',
    position: [-4.6, 0, 4.5],
    rotationY: 1.3,
    outfitColor: '#059669',
    pantsColor: '#1e293b',
    hairColor: '#0f172a',
    skinColor: '#b97a56',
    accentColor: '#d1fae5',
    vibeTag: 'Lab Partners & Pre-Med',
    openingLine:
      "Waiting for my Biology lab partner to grab coffee before our afternoon microscope session! Science Hall is basically our second home.",
    replyPrompt: 'Is it hard to keep up with college science labs?',
    followUpLine:
      "Having a lab partner makes a huge difference! You split up the measurements, double-check each other's slides, and study for exams together — some of my closest friends started out as random lab partners.",
  },
  {
    id: 'student-eli',
    name: 'Eli',
    majorOrYear: 'Sophomore · Astronomy & Physics',
    campus: 'university',
    sceneId: 'uni-science-hall',
    position: [4.6, 0, 5.6],
    rotationY: -1.4,
    outfitColor: '#0284c7',
    pantsColor: '#1f2937',
    hairColor: '#78350f',
    skinColor: '#f5d0b5',
    accentColor: '#e0f2fe',
    hasGlasses: true,
    vibeTag: 'Rooftop Telescope Nights',
    openingLine:
      "If you're ever on campus on a clear Friday night, check out the Science Hall roof! Dr. Haddad lets us aim the observatory telescope at Jupiter's moons and distant nebulae.",
    replyPrompt: 'Do you have to be a Physics major to visit the telescope?',
    followUpLine:
      "Nope! Half the people who show up are Music, History, or Nursing students just grabbing hot cocoa and looking at Saturn's rings. Science here is way more hands-on than people expect!",
  },

  // --- Engineering Hall Lobby ---
  {
    id: 'student-samir',
    name: 'Samir',
    majorOrYear: 'Junior · Computer Science',
    campus: 'university',
    sceneId: 'uni-engineering-hall',
    position: [-4.6, 0, 4.8],
    rotationY: 1.4,
    outfitColor: '#4f46e5',
    pantsColor: '#1e293b',
    hairColor: '#111827',
    skinColor: '#c68652',
    accentColor: '#e0e7ff',
    hasGlasses: true,
    vibeTag: 'Weekend Hackathons',
    openingLine:
      "Recovering from Maplewood's 24-hour Hackathon! My team built a campus bus-tracker app in one weekend — fueled mostly by pizza and Whiteboard brainstorming right here in Engineering Hall.",
    replyPrompt: 'What is a college hackathon like?',
    followUpLine:
      "It's basically a giant creative invention party! You team up with coders, designers, and total beginners to build a cool project from scratch, and local tech mentors walk around helping whenever you get stuck.",
  },
  {
    id: 'student-chloe',
    name: 'Chloe',
    majorOrYear: 'Sophomore · Aerospace Engineering',
    campus: 'university',
    sceneId: 'uni-engineering-hall',
    position: [4.6, 0, 5.5],
    rotationY: -1.35,
    outfitColor: '#0369a1',
    pantsColor: '#334155',
    hairColor: '#5c3a21',
    skinColor: '#f3cfb3',
    accentColor: '#bae6fd',
    vibeTag: 'Wind-Tunnel Drone Tests',
    openingLine:
      "We're about to run our 3D-printed rescue drone wing in Dr. Park's wind tunnel! Nothing beats seeing a design you sketched on a laptop actually lift off.",
    replyPrompt: 'What happens if a prototype breaks during testing?',
    followUpLine:
      "Everyone cheers and takes notes! In engineering, breaking a prototype in the lab is how you figure out how to make version two twice as strong and half as heavy.",
  },

  // --- Student Center Lobby ---
  {
    id: 'student-jordan',
    name: 'Jordan',
    majorOrYear: 'Freshman · Undecided Major',
    campus: 'university',
    sceneId: 'uni-student-center',
    position: [-4.6, 0, 4.4],
    rotationY: 1.35,
    outfitColor: '#d97706',
    pantsColor: '#1e293b',
    hairColor: '#27170d',
    skinColor: '#8d5524',
    accentColor: '#fef3c7',
    vibeTag: 'Exploring Majors & Aid',
    openingLine:
      "I walked into the Student Center my first week totally stressed because I hadn't picked a major yet — turns out tons of freshmen start out Undecided!",
    replyPrompt: 'How did the Student Center help you settle in?',
    followUpLine:
      "Maya showed me how to try different intro classes, Rosa helped me find a local first-gen scholarship I didn't know existed, and I joined Hiking Club in the right wing. Definitely check out all three doors!",
  },
  {
    id: 'student-lina',
    name: 'Lina',
    majorOrYear: 'Senior · Global Studies (Study Abroad Returnee)',
    campus: 'university',
    sceneId: 'uni-student-center',
    position: [4.6, 0, 5.7],
    rotationY: -1.4,
    outfitColor: '#f59e0b',
    pantsColor: '#1f2937',
    hairColor: '#18181b',
    skinColor: '#d9a077',
    accentColor: '#ffedd5',
    vibeTag: 'Semester in Spain',
    openingLine:
      "Just got back from studying abroad for a whole semester in Seville, Spain! I still can't believe I earned real college credits while exploring plazas and practicing Spanish every day.",
    replyPrompt: 'How did you afford to study in another country?',
    followUpLine:
      "Nadia in the Clubs & Abroad Lounge helped me apply for the Gilman Scholarship, and my regular Pell Grant carried right over! It ended up costing almost the exact same as a normal semester here.",
  },

  // --- Health Sciences Building Lobby ---
  {
    id: 'student-brianna',
    name: 'Brianna',
    majorOrYear: '2nd Year · Clinical Nursing (ADN)',
    campus: 'community-college',
    sceneId: 'cc-health-hall',
    position: [-4.6, 0, 4.6],
    rotationY: 1.35,
    outfitColor: '#e11d48',
    pantsColor: '#1e293b',
    hairColor: '#18181b',
    skinColor: '#7c4a2d',
    accentColor: '#ffe4e6',
    vibeTag: 'Hospital Clinical Rotations',
    openingLine:
      "Just got back from my morning clinical rotation at Harborview General Hospital! Practicing in Prof. Brooks's simulation lab first made caring for real patients feel so natural.",
    replyPrompt: 'What is a hospital clinical rotation like?',
    followUpLine:
      "You're teamed up with a small group of classmates and your instructor right on the hospital floor — taking vitals, comforting patients, and learning from real nurses. I already have two hospitals asking me to apply when I graduate!",
  },
  {
    id: 'student-omar',
    name: 'Omar',
    majorOrYear: '1st Year · EMT & Med Lab Track',
    campus: 'community-college',
    sceneId: 'cc-health-hall',
    position: [4.6, 0, 5.6],
    rotationY: -1.4,
    outfitColor: '#db2777',
    pantsColor: '#334155',
    hairColor: '#111827',
    skinColor: '#c68652',
    accentColor: '#fce7f3',
    hasGlasses: true,
    vibeTag: 'Hands-On Healthcare',
    openingLine:
      "I earned my EMT certificate in one semester with Luis, and now I'm taking Med Lab classes with Instructor Zhou! Health Sciences lets you train with real equipment from week one.",
    replyPrompt: 'What surprised you most about community college health programs?',
    followUpLine:
      "How fast you start doing real work! Instead of waiting three years to touch a lab analyzer or ambulance gear, you're practicing hands-on skills immediately — and our instructors know every single student by name.",
  },

  // --- Applied Technology Center Lobby ---
  {
    id: 'student-derek',
    name: 'Derek',
    majorOrYear: '2nd Year · Electrical Apprentice',
    campus: 'community-college',
    sceneId: 'cc-tech-hall',
    position: [-4.6, 0, 4.5],
    rotationY: 1.3,
    outfitColor: '#ea580c',
    pantsColor: '#1e293b',
    hairColor: '#451a03',
    skinColor: '#f5d0b5',
    accentColor: '#ffedd5',
    vibeTag: 'Earn While You Learn',
    openingLine:
      "Heading into Instructor Reyes's shop for my evening electrical code class! During the day I work on a real solar-panel crew as a paid apprentice.",
    replyPrompt: 'Wait — you get paid while going to college?',
    followUpLine:
      "Yep! My apprenticeship pays a real hourly wage while Harborview teaches me the theory and blueprint math. I'll finish my 2-year credential with zero student loans and two years of work experience already on my resume!",
  },
  {
    id: 'student-kira',
    name: 'Kira',
    majorOrYear: '2nd Year · Cybersecurity & CNC Tech',
    campus: 'community-college',
    sceneId: 'cc-tech-hall',
    position: [4.6, 0, 5.8],
    rotationY: -1.45,
    outfitColor: '#0284c7',
    pantsColor: '#1f2937',
    hairColor: '#18181b',
    skinColor: '#f3cfb3',
    accentColor: '#e0f2fe',
    hasGlasses: true,
    vibeTag: 'Cyber Capture-the-Flag',
    openingLine:
      "Our Harborview Cyber team just took second place in a regional Capture-the-Flag defense competition! Between Tanya's Cyber Lab and Ray's CNC bay, this building is a tech playground.",
    replyPrompt: 'What is a Capture-the-Flag cyber competition?',
    followUpLine:
      "It's like a digital escape room where teams race to spot fake hacker attacks, patch servers, and lock down passwords! Employers literally scout those competitions and offer internships on the spot.",
  },
];

export const CASUAL_STUDENTS_BY_ID: Record<string, CasualStudentData> = Object.fromEntries(
  CASUAL_STUDENTS.map((s) => [s.id, s])
);

export const CAMPUS_FLYERS: CampusFlyerItem[] = [
  {
    title: 'Fall Club & Activities Fair',
    when: 'Friday · 11:00 AM – 3:00 PM · Main Quad',
    blurb:
      'Meet 80+ student clubs — Robotics, Anime, Mariachi, Outdoors, Debate & Esports! Free snow cones for anyone who signs up.',
    color: '#d97706',
  },
  {
    title: 'Free Drop-In Peer Tutoring',
    when: 'Mon–Thu · 2:00 PM – 8:00 PM · Rotunda Library 2F',
    blurb:
      'Stuck on Algebra, Biology, or writing your first college essay? Friendly student tutors help for FREE — no appointment needed!',
    color: '#0f766e',
  },
  {
    title: 'Intramural Ultimate Frisbee Sign-Ups',
    when: 'Games Every Thursday · 6:00 PM · Rec Center Turf',
    blurb:
      'All skill levels welcome! Sign up with friends or as a "free agent" and we\'ll match you with a welcoming team.',
    color: '#dc2626',
  },
  {
    title: 'Scholarship & FAFSA Essay Workshop',
    when: 'Wednesday · 4:00 PM · Student Center Aid Desk',
    blurb:
      'Bring a draft or just an idea! Rosa Delgado & peer mentors will help you find local scholarships and polish your story.',
    color: '#0d9488',
  },
  {
    title: 'Midnight Study Pancakes',
    when: 'Finals Week Tuesday · 10:00 PM · Student Center',
    blurb:
      'Take a study break! Professors and campus staff serve free hot pancakes, fruit, and cocoa to cheer you on through exams.',
    color: '#7c3aed',
  },
];
