import type { TourStopInfo } from './tour';

export const CC_TOUR_START_POS: [number, number, number] = [0, 0, 21.5];

export const CC_TOUR_OPENING_SPIEL =
  "Welcome to Harborview Community College! Feel that ocean breeze off the harbour behind you? Thanks for hopping off the waterfront shuttle — I'm Alex, a student ambassador here. Harborview is all about small classes, hands-on coastal labs, and debt-smart pathways. Follow our group and we'll explore all 5 stops together: Student Success Hall, Health Sciences, Applied Tech, the Harbour Café & Culinary Kitchen, and our Marine Tech Boathouse!";

export const CC_TOUR_STOPS: TourStopInfo[] = [
  {
    sceneId: 'cc-student-center',
    stopNumber: 1,
    title: 'Harborview Student Success Hall',
    guidePos: [2.8, 0, -22.8],
    waypointsFromPrev: [
      [0, 14],
      [5, 2],
      [5, -14],
      [2.8, -22.8],
    ],
    arrivalPitch:
      "Stop 1: Welcome to Harborview Student Success Hall! Step inside to explore 3 advising wings off the lobby — 2+2 Transfer Advising (with Samira Morales), Financial Aid & Promise Grants (with Marcus Bell), and the Career & Apprenticeship Center (with Keiko Tanaka). Head on in!",
    insideHint:
      'Explore all 3 wings inside Student Success Hall: 2+2 Transfer, Financial Aid & Promise Grants, and Career & Apprenticeships!',
    postExitIncompletePitch:
      "Great start! You can pop back into Student Success Hall to check out any remaining advising wings — or click 'Continue tour' to head over to the Health Sciences Building!",
  },
  {
    sceneId: 'cc-health-hall',
    stopNumber: 2,
    title: 'Health Sciences Building',
    guidePos: [-24.2, 0, -8.2],
    waypointsFromPrev: [
      [-4, -20],
      [-14, -12],
      [-24.2, -8.2],
    ],
    arrivalPitch:
      "Stop 2: Our Health Sciences Building! Step inside to find 3 clinical rooms off the middle hallway — the Nursing Simulation Lab (with Prof. Devon Brooks & the Vitals Checkup), Allied Health & EMT, and Medical Lab & Pharmacy Tech!",
    insideHint:
      'Explore all 3 rooms off the Health Sciences hallway: Nursing Lab, EMT & Allied Health, and Medical Lab!',
    postExitIncompletePitch:
      "Still have a room or patient checkup waiting in Health Sciences? Feel free to head back inside, or let's walk across the plaza to the Applied Technology Center!",
  },
  {
    sceneId: 'cc-tech-hall',
    stopNumber: 3,
    title: 'Applied Technology Center',
    guidePos: [24.2, 0, -8.2],
    waypointsFromPrev: [
      [-14, -6],
      [-6, -12],
      [6, -12],
      [16, -6],
      [24.2, -8.2],
    ],
    arrivalPitch:
      "Stop 3: Welcome to the Applied Technology Center! Inside there are 3 hands-on labs — Electrical Trades (with the 40-Amp Circuit Panel), IT & Cybersecurity (with the Cyber Phishing Defense challenge!), and Welding, CNC & Robotics Fab!",
    insideHint:
      'Explore all 3 labs in Applied Tech: Electrical Trades, IT & Cybersecurity (with Cyber Phishing Defense!), and Welding & CNC!',
    postExitIncompletePitch:
      "Still have a workshop lab, circuit panel, or phishing defense challenge to wrap up? Pop back in anytime, or click 'Continue tour' to stroll down to the Harbour Café & Culinary Kitchen!",
  },
  {
    sceneId: 'cc-culinary',
    stopNumber: 4,
    title: 'Harbour Café & Culinary Kitchen',
    guidePos: [-5.8, 0, 19.5],
    waypointsFromPrev: [
      [16, 4],
      [6, 12],
      [-2, 18],
      [-5.8, 19.5],
    ],
    arrivalPitch:
      "Stop 4: Smell that fresh sourdough and espresso? Welcome to the student-run Harbour Café & Culinary Kitchen! Step inside to meet Chef Dante Moretti and learn how culinary students train in a real waterfront restaurant without $60k culinary school debt!",
    insideHint:
      'Talk to Chef Dante Moretti and explore the "Culinary Arts & Hospitality" Poster inside!',
    postExitIncompletePitch:
      "Want to pop back inside Harbour Café to chat with Chef Dante or check the Culinary poster? Otherwise, let's head over to our final stop right on the water — the Harborview Boathouse!",
  },
  {
    sceneId: 'cc-marine',
    stopNumber: 5,
    title: 'Marine Tech & Coastal Science Boathouse',
    guidePos: [20.2, 0, 22.8],
    waypointsFromPrev: [
      [0, 22],
      [12, 24],
      [20.2, 22.8],
    ],
    arrivalPitch:
      "Stop 5 — our final waterfront stop! Welcome to the Harborview Boathouse, home to Marine Tech & Coastal Science. Step inside to meet Capt. Hannah Lindqvist and discover boatbuilding, marine engine repair, and coastal bay science!",
    insideHint:
      'Talk to Capt. Hannah Lindqvist and explore the "Marine Tech & Coastal Science" Poster inside!',
    postExitIncompletePitch:
      "Still want to chat with Capt. Hannah or inspect the Marine Tech poster inside the Boathouse? Go right ahead, or finish the Harborview tour whenever you're ready!",
  },
];

export const CC_TOUR_COMPLETE_PITCH =
  "You finished the Harborview Community College Guided Tour — awesome job! Feel free to stroll out on the wooden pier, chat with students by the dunes, or hop on the Campus Shuttle right here to ride back to Maplewood University and compare both pathways!";
