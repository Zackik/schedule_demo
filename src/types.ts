export type Category = "Study" | "Work" | "Personal" | "Health" | "Other";
export type Priority = "Low" | "Medium" | "High";
export type PomodoroState = "Stopped" | "Working" | "ShortBreak" | "LongBreak";
export type SyncStatus = "synced" | "unsynced" | "syncing" | "error";

export interface ScheduleEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  startTime: string; // ISO string YYYY-MM-DDTHH:mm:ss
  endTime: string;   // ISO string YYYY-MM-DDTHH:mm:ss
  category: Category;
  priority: Priority;
  cost: number;
  isNotified?: boolean;
  isSyncedGoogle?: boolean;
  googleEventId?: string;
  syncStatus?: SyncStatus;
  lastSyncTime?: string;
  syncError?: string;
  studyMethodId?: string;
  reminderMinutesBefore?: number; // e.g. 15
  notified15m?: boolean;
  notifiedStart?: boolean;
}

export interface UpcomingReminder {
  eventId: string;
  title: string;
  startTime: string;
  minutesRemaining: number;
  category: Category;
  studyMethodId?: string;
  location?: string;
}

export interface SyncHealthInfo {
  isConnected: boolean;
  isSyncing: boolean;
  lastSyncTime: string | null;
  lastError: string | null;
  syncedCount: number;
  unsyncedCount: number;
  errorCount: number;
  syncingCount: number;
  latencyMs: number;
  autoSyncEnabled: boolean;
  accountEmail: string;
}

export interface AiBriefingResponse {
  briefing: string;
}

export interface SmartParseResponse {
  explanation: string;
  events: ScheduleEvent[];
}

export type LogType = "AI" | "CALENDAR" | "GOOGLE_SYNC" | "POMODORO" | "SYSTEM";
export type LogStatus = "success" | "pending" | "error" | "info";

export interface InteractionLog {
  id: string;
  timestamp: string;
  type: LogType;
  action: string;
  details?: string;
  status: LogStatus;
  meta?: Record<string, any>;
}

export interface InteractionNodeMetric {
  id: string;
  name: string;
  type: LogType;
  description: string;
  successCount: number;
  errorCount: number;
  lastActive: string;
  avgLatencyMs: number;
  status: "healthy" | "warning" | "error" | "idle";
}

// -------------------------------------------------------------
// SƠ ĐỒ HỌC TẬP TRI THỨC (LEARNING FLOWCHART, PACKAGES, QUIZZES)
// -------------------------------------------------------------

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  hint?: string;
  difficulty?: "Easy" | "Medium" | "Hard";
  userSelectedAnswer?: number;
  isCorrect?: boolean;
}

export interface StudyPackage {
  id: string;
  title: string;
  subject: string; // e.g. "Toán Học & Thuật Toán", "Lập Trình Qt6/C++", "Khoa Học Dữ Liệu", "Ngoại Ngữ"
  description: string;
  color: string; // Tailwind color class or hex
  icon?: string;
  tags: string[];
  totalNodes: number;
  completedNodes: number;
}

export type StudyNodeType = "event" | "concept" | "note" | "quiz" | "method";
export type StudyNodeStatus = "not_started" | "in_progress" | "mastered";

export interface StudyNode {
  id: string;
  title: string;
  type: StudyNodeType;
  packageId: string;
  category: Category;
  description: string;
  noteContent?: string;
  studyMethodId?: string;
  eventId?: string;
  quizQuestions?: QuizQuestion[];
  quizScore?: {
    correct: number;
    total: number;
    lastAttemptTime?: string;
  };
  x: number;
  y: number;
  status: StudyNodeStatus;
  estimatedMinutes?: number;
}

export type StudyLinkRelation =
  | "requires"        // Tiền đề cần nắm
  | "relates_to"       // Liên hệ kiến thức
  | "tests"            // Trắc nghiệm kiểm tra
  | "practices"        // Bài tập thực hành
  | "applies_method";  // Áp dụng phương pháp học (Feynman, SQ3R...)

export interface StudyLink {
  id: string;
  source: string; // Node ID
  target: string; // Node ID
  label?: string;
  relation: StudyLinkRelation;
  packageId?: string;
}

export interface GeneratedQuizResponse {
  topic: string;
  summary: string;
  keyConcepts: string[];
  quizQuestions: QuizQuestion[];
}

