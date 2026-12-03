export type AssignmentCategory = 'code' | 'essay' | 'lab' | 'math' | 'reading' | 'general';

export type LanguageMode = 'en' | 'roman-ur' | 'ur';
export type EnergyLevel = 'low' | 'balanced' | 'focus';
export type WorkspaceTab = 'roadmap' | 'starter' | 'digest' | 'coach';

export interface Course {
  id: string;
  name: string;
  section?: string;
  room?: string;
  instructor?: string;
  descriptionHeading?: string;
  alternateLink?: string;
  courseState?: string;
  accentColor?: string;
  isLiveClassroom?: boolean;
}

export interface Assignment {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  description: string;
  dueDate?: string;
  dueTime?: string;
  maxPoints?: number;
  alternateLink?: string;
  category: AssignmentCategory;
  materials?: Array<{ title?: string; link?: string }>;
  isSubmitted?: boolean;
}

export interface Announcement {
  id: string;
  courseId: string;
  courseName: string;
  text: string;
  updateTime: string;
  alternateLink?: string;
  materials?: Array<{ title?: string; link?: string }>;
}

export interface QuickWin {
  title: string;
  durationMinutes: number;
  instruction: string;
  whyItMatters: string;
}

export interface MicroTask {
  id: string;
  stepNumber: number;
  title: string;
  durationMinutes: number;
  category: 'setup' | 'research' | 'draft' | 'refine' | 'check';
  actionableTip: string;
  deliverableCheck: string;
  completed?: boolean;
}

export interface AssignmentScaffold {
  assignmentId: string;
  title: string;
  plainReframing: string;
  encouragement: string;
  estimatedTotalMinutes: number;
  quickWin: QuickWin;
  microTasks: MicroTask[];
}

export interface StarterBase {
  language: string;
  filename: string;
  content: string;
  explanation: string;
  starterTips: string[];
}

export interface DigestResult {
  oneSentenceSummary: string;
  keyTakeaways: string[];
  actionItems: string[];
  commonPitfalls: string[];
  estimatedReadSeconds: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
