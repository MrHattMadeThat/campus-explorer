export type CampusId = 'university' | 'community-college';

export type SceneId =
  | 'uni-quad'
  | 'uni-student-center'
  | 'uni-clubs'
  | 'uni-library'
  | 'uni-philosophy'
  | 'uni-history'
  | 'uni-biology'
  | 'uni-chemistry'
  | 'uni-engineering'
  | 'uni-cs'
  | 'uni-rec-center'
  | 'cc-courtyard'
  | 'cc-student-center'
  | 'cc-nursing'
  | 'cc-allied-health'
  | 'cc-trades'
  | 'cc-cyber';

export type DisciplineGroup =
  | 'Orientation'
  | 'Humanities & Social Sciences'
  | 'STEM & Engineering'
  | 'Campus Life & Athletics'
  | 'Health & Skilled Trades';

export type TourPhase =
  | 'idle'
  | 'meet-guide'
  | 'opening'
  | 'walking'
  | 'arrived'
  | 'inside'
  | 'post-exit'
  | 'complete';

export type PauseTab = 'checklist' | 'map' | 'glossary' | 'controls';

export type TaskType = 'talk' | 'poster' | 'activity';

export type MinigameId =
  | 'syllogisms'
  | 'microscope'
  | 'bridge'
  | 'vitals'
  | 'circuit';

export type ReadingLevel = 'level1' | 'level2';

export interface LocationTask {
  id: string;
  type: TaskType;
  label: string;
  npcId?: string;
}

export interface LocationInfo {
  id: SceneId;
  campus: CampusId;
  name: string;
  shortName: string;
  buildingName: string;
  disciplineGroup: DisciplineGroup;
  description: string;
  isOutdoor?: boolean;
  /** If this room is a secondary wing inside a parent building (e.g. uni-history inside uni-philosophy's Humanities Hall). */
  parentBuildingId?: SceneId;
  /** Connected interior wing rooms accessible via interior hallway doors from this room. */
  connectedRooms?: SceneId[];
  color: string;
  icon: string;
  npcId?: string;
  secondaryNpcId?: string;
  posterId?: string;
  minigameId?: MinigameId;
  tasks: LocationTask[];
  exteriorDoorPos?: [number, number, number];
  exteriorExitPos?: [number, number, number];
  exteriorExitYaw?: number;
  spawnPos: [number, number, number];
  spawnYaw?: number;
}

export interface DialogueQA {
  id: string;
  question: string;
  answer: string;
  unlocksGlossary?: string[];
}

export interface NpcData {
  id: string;
  name: string;
  title: string;
  roleBadge: string;
  campus: CampusId;
  sceneId: SceneId;
  introGreeting: string;
  outfitColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
  hasGlasses?: boolean;
  /** Optional stylized cast model ID from public/models/cast/ (e.g. 'ped_adult_a', 'ped_elder_a', 'char_pilot'). */
  castModel?: string;
  qa: DialogueQA[];
  unlocksGlossary?: string[];
}

export interface PosterNode {
  id: string;
  title: string;
  emoji: string;
  level1: string;
  level2: string;
  exampleCareer: string;
}

export interface PosterData {
  id: string;
  sceneId: SceneId;
  title: string;
  subtitle: string;
  rootTitle: string;
  rootLevel1: string;
  rootLevel2: string;
  accentColor: string;
  branches: PosterNode[];
}

export interface SyllogismQuestion {
  id: string;
  premise1: string;
  premise2: string;
  conclusion: string;
  isValid: boolean;
  fallacyName?: string;
  explanation: string;
}

export interface MicroscopeSpecimen {
  id: string;
  name: string;
  subtitle: string;
  specimenType: 'plant-cell' | 'amoeba' | 'bacteria';
  optimalFocus: number;
  tolerance: number;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  discoveryFact: string;
  question: string;
  options: string[];
  correctIndex: number;
  correctFeedback: string;
}

export interface BridgeOption {
  id: string;
  name: string;
  designType: 'beam' | 'arch' | 'truss';
  material: 'wood' | 'steel';
  maxLoadTons: number;
  truckLoadTons: number;
  costLabel: string;
  passes: boolean;
  summary: string;
  engineeringExplanation: string;
  stressOutcome: 'collapses' | 'bends-and-cracks' | 'holds-steady';
}

export interface VitalsActionOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface VitalsCase {
  id: string;
  patientName: string;
  age: number;
  avatarEmoji: string;
  heartRateBpm: number;
  tempFahrenheit: number;
  spo2Percent: number;
  symptoms: string;
  normalRangesHint: string;
  options: VitalsActionOption[];
}

export interface CircuitBreakerItem {
  id: string;
  name: string;
  emoji: string;
  amps: number;
  description: string;
  requiredForTask?: boolean;
}

export interface CircuitChallenge {
  id: string;
  title: string;
  instructions: string;
  maxAmps: number;
  targetScenario: string;
  requiredCircuitIds: string[];
  circuits: CircuitBreakerItem[];
  successExplanation: string;
  overloadMessage: string;
}

export type GlossaryCategory = 'Degrees' | 'People' | 'Campus Life' | 'Pathways';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDef: string;
  fullDef: string;
  category: GlossaryCategory;
}

export interface CasualStudentData {
  id: string;
  name: string;
  majorOrYear: string;
  campus: CampusId;
  position: [number, number, number];
  rotationY: number;
  outfitColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  accentColor: string;
  hasGlasses?: boolean;
  openingLine: string;
  replyPrompt: string;
  followUpLine: string;
  vibeTag: string;
}

export interface CampusFlyerItem {
  title: string;
  when: string;
  blurb: string;
  color: string;
}
