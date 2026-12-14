import type { SceneId } from '../types/game';

export interface TourStopInfo {
  sceneId: SceneId;
  stopNumber: number;
  title: string;
  guidePos: [number, number, number];
  waypointsFromPrev: [number, number][];
  arrivalPitch: string;
  insideHint: string;
  postExitIncompletePitch: string;
}

export const TOUR_START_POS: [number, number, number] = [2.2, 0, 52.5];

export const UNI_TOUR_OPENING_SPIEL =
  "Hey there, glad you made it off the shuttle! I'm Sam, a senior here at Maplewood University, and these folks are on today's campus tour with you. We'll walk together from the Student Center all the way to the Rec Center — at each building I'll introduce the space, you can head inside to meet the professors and try the labs, and we'll wait right outside for you. Ready to roll?";

export const TOUR_STOPS: TourStopInfo[] = [
  {
    sceneId: 'uni-student-center',
    stopNumber: 1,
    title: 'Maplewood Student Center',
    guidePos: [-9.2, 0, 43.2],
    waypointsFromPrev: [
      [0, 46],
      [-8.5, 44.5],
      [-9.2, 43.2],
    ],
    arrivalPitch:
      "Stop 1: Welcome to the Maplewood Student Center! Inside you'll meet Maya Chen (for how universities work), Rosa Delgado (for scholarships & financial aid), and our interactive Orientation Poster. Head on in!",
    insideHint:
      'Talk to Maya Chen & Rosa Delgado, and check out the "How a University Works" Poster!',
    postExitIncompletePitch:
      "Nice peek inside! Whenever you're ready, you can finish chatting with Maya & Rosa and inspect the poster — or click 'Next Stop' to keep the tour moving!",
  },
  {
    sceneId: 'uni-philosophy',
    stopNumber: 2,
    title: 'Humanities Hall (Philosophy)',
    guidePos: [-14.2, 0, -3.5],
    waypointsFromPrev: [
      [-6, 44.5],
      [0, 44.5],
      [0, 12],
      [-10, -2],
      [-14.2, -3.5],
    ],
    arrivalPitch:
      "Stop 2: Humanities Hall! Inside the Philosophy Seminar Room you'll meet Dr. Elena Vance — a PhD researcher in logic and ethics — and try the Silly Syllogisms puzzle!",
    insideHint:
      'Talk to Dr. Elena Vance, explore the Philosophy & Humanities Poster, and try Silly Syllogisms!',
    postExitIncompletePitch:
      "You've still got a task or two left in Humanities Hall if you want to pop back in — or we can head straight to the Rotunda Library!",
  },
  {
    sceneId: 'uni-library',
    stopNumber: 3,
    title: 'Maplewood Rotunda Library',
    guidePos: [2.2, 0, -15.8],
    waypointsFromPrev: [
      [-10, -2],
      [0, -2],
      [0, -14],
      [2.2, -15.8],
    ],
    arrivalPitch:
      "Stop 3: Maplewood Rotunda Library — the domed research heart of campus! Step inside to see the sunlit skylight, wooden reading tables, and our Campus Glossary Archive.",
    insideHint:
      'Look around the reading hall and click the Campus Glossary Archive podium if you want to browse college terms!',
    postExitIncompletePitch:
      "Hope you liked the Rotunda Library! Ready to head across the Quad to Science Hall?",
  },
  {
    sceneId: 'uni-biology',
    stopNumber: 4,
    title: 'Science Hall (Biology Lab)',
    guidePos: [14.2, 0, -3.5],
    waypointsFromPrev: [
      [0, -14],
      [0, -2],
      [11, -2],
      [14.2, -3.5],
    ],
    arrivalPitch:
      "Stop 4: Science Hall! Inside the Cellular Biology Lab you'll meet Dr. Marcus Okafor, explore Life Sciences careers, and focus a real virtual microscope on living cells!",
    insideHint:
      'Talk to Dr. Marcus Okafor, inspect the Biology Poster, and complete the Microscope Focus Lab!',
    postExitIncompletePitch:
      "Still have a microscope slide or question waiting in Science Hall? Feel free to hop back in, or let's roll on to Engineering Hall!",
  },
  {
    sceneId: 'uni-engineering',
    stopNumber: 5,
    title: 'Engineering Hall',
    guidePos: [12.5, 0, 10.2],
    waypointsFromPrev: [
      [10, -2],
      [8, 12],
      [12.5, 10.2],
    ],
    arrivalPitch:
      "Stop 5: Engineering Hall! Step inside to meet Dr. Priya Nair, explore Engineering fields, and stress-test bridge designs against a 20-ton truck!",
    insideHint:
      'Talk to Dr. Priya Nair, explore the Engineering Poster, and pass the Bridge Load Test!',
    postExitIncompletePitch:
      "Want to finish testing bridges with Dr. Nair, or head over to our final stop — the Athletics & Rec Center?",
  },
  {
    sceneId: 'uni-rec-center',
    stopNumber: 6,
    title: 'Maplewood Athletics & Rec Center',
    guidePos: [33.8, 0, 28.8],
    waypointsFromPrev: [
      [8, 12],
      [12, 26],
      [27, 26],
      [33.8, 28.8],
    ],
    arrivalPitch:
      "Stop 6 — our grand finale! Welcome to the Maplewood Athletics & Rec Center. Meet Coach Jordan Alvarez inside to learn about Varsity scholarships, Intramural sports anyone can play, and careers in Kinesiology!",
    insideHint:
      'Talk to Coach Jordan Alvarez and explore the "College Sports, Rec & Wellness" Poster!',
    postExitIncompletePitch:
      "Coach Alvarez and the Sports & Rec Poster are still waiting inside if you'd like to wrap up — or you can finish the tour anytime!",
  },
];

export const TOUR_COMPLETE_PITCH =
  "You finished the Maplewood University Guided Tour — awesome work! Next, walk down to the Campus Shuttle outside the front gates to visit Harborview Community College and compare 2-year degrees, skilled trades, and the 2+2 Transfer Path!";
