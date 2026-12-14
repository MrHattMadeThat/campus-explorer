import type { TourStopInfo } from './tour';

export const CC_TOUR_START_POS: [number, number, number] = [-6.2, 0, 8.6];

export const CC_TOUR_OPENING_SPIEL =
  "Welcome to Harborview Community College! Thanks for hopping off the shuttle. I'm Alex, a student ambassador here. Harborview is all about small classes, hands-on labs, and smart pathways — whether you want a 2-year career degree or the 2+2 Transfer Path to university. Follow our group and we'll check out the Transfer Center, Nursing Lab, and Trades Workshop together!";

export const CC_TOUR_STOPS: TourStopInfo[] = [
  {
    sceneId: 'cc-student-center',
    stopNumber: 1,
    title: 'Harborview Student & Transfer Center',
    guidePos: [2.2, 0, -11.2],
    waypointsFromPrev: [
      [-3, 4],
      [0, -6],
      [2.2, -11.2],
    ],
    arrivalPitch:
      "Stop 1: Welcome to the Harborview Student & Transfer Center! Inside you'll meet Advisor Samira Morales to learn how affordable 2-year degrees, career certificates, and the 2+2 Transfer Path work, plus explore our Community College Pathways Poster. Head on in!",
    insideHint:
      'Talk to Advisor Samira Morales and explore the Community College Pathways Poster!',
    postExitIncompletePitch:
      "Great first look! You can pop back in to chat with Samira Morales and check out the Pathways Poster — or click 'Continue tour' to head over to the Nursing Lab!",
  },
  {
    sceneId: 'cc-nursing',
    stopNumber: 2,
    title: 'Health Sciences (Nursing Lab)',
    guidePos: [-12.0, 0, -2.2],
    waypointsFromPrev: [
      [0, -8],
      [-8, -4],
      [-12.0, -2.2],
    ],
    arrivalPitch:
      "Stop 2: Our Health Sciences Building and Clinical Nursing Simulation Lab! Step inside to meet Prof. Devon Brooks, RN, see high-demand healthcare careers, and run a hands-on Nurse Vitals Checkup!",
    insideHint:
      'Talk to Prof. Devon Brooks, RN, inspect the Health & Nursing Careers Poster, and complete the Nurse Vitals Checkup!',
    postExitIncompletePitch:
      "Still have a patient checkup or question waiting with Prof. Brooks? Feel free to head back inside, or let's walk across the courtyard to the Applied Technology Center!",
  },
  {
    sceneId: 'cc-trades',
    stopNumber: 3,
    title: 'Applied Technology Center (Trades)',
    guidePos: [12.0, 0, -2.2],
    waypointsFromPrev: [
      [-8, 0],
      [0, 0],
      [8, -1],
      [12.0, -2.2],
    ],
    arrivalPitch:
      "Stop 3 — our final stop! Welcome to the Applied Technology Center and Trades Workshop. Meet Instructor Carlos Reyes inside to explore skilled trades careers and balance a real 40-amp electrical circuit panel!",
    insideHint:
      'Talk to Instructor Carlos Reyes, explore the Skilled Trades & Tech Poster, and solve the 40-Amp Circuit Panel!',
    postExitIncompletePitch:
      "Instructor Reyes and the 40-Amp Circuit Panel are still ready inside if you want to finish up — or you can wrap up the Harborview tour whenever you're ready!",
  },
];

export const CC_TOUR_COMPLETE_PITCH =
  "You finished the Harborview Community College Guided Tour — awesome job! Feel free to keep exploring our coastal harbour, or hop on the Campus Shuttle right here to ride back to Maplewood University and compare both pathways!";
