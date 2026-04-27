export type LearningChatRole = 'assistant' | 'user' | 'system';

export interface LearningChatMessage {
  id: string;
  role: LearningChatRole;
  text: string;
  timestamp: string;
}

export interface LearningChatHistoryEntry {
  role: Exclude<LearningChatRole, 'system'>;
  content: string;
}

export interface LearningChatRequest {
  student_id: string;
  message: string;
  history: LearningChatHistoryEntry[];
}

export interface LearningChatSuggestion {
  label: string;
  prompt: string;
}

export interface LearningChatContentCard {
  title: string;
  description: string;
  tag: string;
}

export interface LearningChatExchange {
  assistantMessage: string;
  suggestions: LearningChatSuggestion[];
  contentCards: LearningChatContentCard[];
  autonomyScore: number | null;
}