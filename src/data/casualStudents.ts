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
