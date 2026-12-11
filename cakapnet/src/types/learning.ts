export type NodeKind = 'materi' | 'simulasi' | 'misteri' | 'kasus' | 'evaluasi';

export interface WebNodeDefinition {
  id: number;
  code: string;
  realmName: string;
  missionTitle: string;
  shortLabel: string;
  kind: NodeKind;
  kindLabel: string;
  durationMinutes: number;
  timeRange: string;
  teaser: string;
  objective: string;
  position: [number, number]; // [x, z] on the 3D orb web
  accentHex: number;
}

export interface PillarItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  focus: string;
  image: string;
  imageAlt: string;
  practices: Array<{
    situation: string;
    unwise: string;
    wise: string;
  }>;
  keyHabit: string;
}

export type PermissionId = 'camera' | 'mic' | 'location' | 'contacts' | 'notifications';
export type RiskLevel = 'safe' | 'warn' | 'danger';

export interface PermissionItem {
  id: PermissionId;
  label: string;
  dataCaptured: string;
  footprintType: 'Aktif' | 'Pasif';
}

export interface AppPermissionScenario {
  id: string;
  name: string;
  category: string;
  purpose: string;
  defaultEnabled: PermissionId[];
  assessment: Record<
    PermissionId,
    {
      level: RiskLevel;
      reason: string;
    }
  >;
}

export interface FootprintSortItem {
  id: string;
  statement: string;
  answer: 'Aktif' | 'Pasif';
  explanation: string;
}

export type ClueId = 'source' | 'tone' | 'fact';

export interface HoaxCase {
  id: string;
  channel: string;
  sender: string;
  timestamp: string;
  headline: string;
  body: string;
  sourceLine: string;
  verdict: 'fakta' | 'hoaks';
  clues: Record<ClueId, string>;
  explanation: string;
}

export interface UrlSegment {
  label: string;
  value: string;
  note: string;
  suspicious: boolean;
}

export interface PhishingCase {
  id: string;
  context: string;
  sender: string;
  message: string;
  fullUrl: string;
  verdict: 'aman' | 'phishing';
  segments: UrlSegment[];
  explanation: string;
}

export type ThinkKey = 'T' | 'H' | 'I' | 'N' | 'K';

export interface EthicsOption {
  id: string;
  text: string;
  rating: 'bijak' | 'kurang' | 'buruk';
  ratingLabel: string;
  outcome: string;
  replyReaction: string;
  thinkPass: ThinkKey[];
}

export interface EthicsScenario {
  id: string;
  groupName: string;
  context: string;
  messages: Array<{
    sender: string;
    time: string;
    text: string;
  }>;
  options: EthicsOption[];
}

export interface CaseStudyStep {
  id: string;
  stageNumber: string;
  timestamp: string;
  title: string;
  situation: string;
  evidence: string;
  options: Array<{
    id: string;
    label: string;
    quality: 'tepat' | 'sebagian' | 'berisiko';
    qualityLabel: string;
    consequence: string;
  }>;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DewOrbItem {
  id: string;
  position: [number, number];
  tip: string;
}

export interface BugSpawnSpec {
  id: string;
  name: string;
  orbitRadius: number;
  startAngle: number;
  speed: number;
}

export interface PillarMatchItem {
  id: string;
  scenario: string;
  pillarId: 'cakap' | 'aman' | 'budaya' | 'etis';
  feedback: string;
}

export interface ArcadeGateItem {
  id: string;
  category: 'Izin' | 'Jejak';
  prompt: string;
  leftLabel: string;
  rightLabel: string;
  answer: 'left' | 'right';
  reason: string;
}

export interface LearningProgress {
  studentName: string;
  studentClass: string;
  xp: number;
  collectedDewIds: string[];
  caughtBugIds: string[];
  understoodPillars: string[];
  pillarMatchResults: Record<string, boolean>;
  footprintSortResults: Record<string, boolean>;
  arcadeBestScore: number;
  hoaxResults: Record<string, boolean>;
  hoaxCluesFound: number;
  phishingResults: Record<string, boolean>;
  strongPasswordForged: boolean;
  ethicsCompleted: string[];
  netiquetteDraft: string;
  netiquetteSent: boolean;
  portalOpened: boolean;
  portalReactions: string[];
  portalDetections: string[];
  portalRiskNote: string;
  portalReflection: string;
  caseStudyChoices: Record<string, string>;
  quizAnswers: Record<string, number>;
}
