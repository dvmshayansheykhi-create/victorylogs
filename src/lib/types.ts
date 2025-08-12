

import { z } from 'zod';

export type Currency = 'points' | 'coins';
export type TimeOfDay = 'صبح' | 'ظهر' | 'عصر' | 'شب';
export type ReviewDirection = 'en-fa' | 'fa-en';


export interface PointHistoryEntry {
    id: string;
    date: string;
    change: number;
    reason: string;
    newTotal: number;
    taskId?: string;
    taskTitle?: string;
    taskCategory?: string;
    [key: string]: any; // For additional metadata
}

export interface Task {
  id: string;
  title: string;
  category: string;
  timeOfDay: TimeOfDay;
  points: number;
  originalPoints?: number;
  dueDate: string; // YYYY-MM-DD
  isCompleted: boolean;
  estimatedTime?: number; // in minutes
  isReview?: boolean;
  isPostponed?: boolean;
  isFromRoutine?: boolean;
  originalTaskId?: string;
  vocabularyBatchIds?: string[]; // Links a review task to a batch of vocab items
  isExamStudy?: boolean;
  isExamReview?: boolean;
  examId?: string;
  subjectId?: string;
  chapterId?: string;
}

export interface Routine {
    id: string;
    title: string;
    category: string;
    timeOfDay: TimeOfDay;
    points: number;
    estimatedTime?: number;
}


export interface ProcessedVocabularyItem {
    word: string;
    translation: string;
}

export interface VocabularyItem extends ProcessedVocabularyItem {
    id: string;
    addedDate: string; // YYYY-MM-DD
    batchId: string; // Groups items added at the same time
    color?: string;
    reviewHistory: { date: string, status: 'known' | 'forgot' }[];
    isMastered: boolean;
    isStarred: boolean;
    successfulReviews?: number;
}

export interface ReviewSession {
    batchId: string;
    itemsToReview: VocabularyItem[];
    direction: ReviewDirection;
}

export type ReviewInterval = '1-3-7-16' | '1-3-7-16-30' | '1-3-7-16-30-60';

// Deprecated: No longer needed as we use a simple string array for subjects
export interface Chapter {
    id: string;
    title: string; // e.g., "فصل ۱"
    studyDate: string;
}

// Deprecated: No longer needed as we use a simple string array for subjects
export interface Subject {
    id: string;
    name: string;
    chapters: Chapter[];
}

export interface Exam {
    id: string;
    name: string;
    subjects: string[]; // A simple list of study unit names, e.g., ["آناتومی - گردن", "آناتومی - دست"]
    subjectsPerDay: number;
    reviewInterval: ReviewInterval;
    createdAt: string;
}


export interface Rank {
  name: string;
  threshold: number;
  image: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  pricePoints?: number;
  priceCoins?: number;
  image: string;
  createdAt: string;
}

export interface Purchase {
  id:string;
  itemId: string;
  date: string;
  currency: Currency;
  priceAtPurchase: number;
  itemName: string;
  itemImage: string;
}

export interface HabitChallenge {
    id: string;
    title: string;
    duration: number; // in days
    dailyBasePoints: number;
    startDate: string; // YYYY-MM-DD
    isActive: boolean;
    log: { day: number; date: string }[];
}

export interface Modifier {
    type: 'incentive' | 'penalty' | 'none';
    percentage: number;
    endDate: string | null;
}

export interface RewardCode {
    code: string;
    amount: number;
    currency: Currency;
    isRedeemed: boolean;
}

// This is now deprecated as the feature is removed.
export interface EnergyPackSettings {
    price: number;
    currency: Currency;
    durationDays: number;
    multiplier: number;
}

export interface SuperProject {
    id: string;
    title: string;
    description: string;
    points: number;
    isCompleted: boolean;
    createdAt: string;
    deadline: string;
    penalty: number;
    creationCostPoints?: number;
    creationCostCoins?: number;
    durationDays: number;
}

export interface ShowcaseSlot {
    id: string;
    size: 'sm' | 'md-h' | 'md-v' | 'lg';
    price: number;
    isPurchased: boolean;
    imageDataUri: string | null;
}

export interface Loan {
    id: string;
    amountBorrowed: number;
    repaymentAmount: number;
    penaltyAmount: number;
    dueDate: string;
    isActive: boolean;
}


export interface Settings {
  theme: 'light' | 'dark' | 'system';
  rankImages: Record<string, string>;
  countdown: {
    title: string;
    date: string;
  } | null;
  modifier: Modifier;
  rewardCodes: RewardCode[];
  energyPackSettings: EnergyPackSettings; // Deprecated
  showMotivationalQuote: boolean;
}

export interface VictoryLogData {
  tasks: Task[];
  routines: Routine[];
  vocabulary: VocabularyItem[];
  superProjects: SuperProject[];
  exams: Exam[];
  points: number;
  maxPoints: number;
  coins: number;
  habitChallenge: HabitChallenge | null;
  shopItems: ShopItem[];
  purchases: Purchase[];
  showcaseSlots: ShowcaseSlot[];
  settings: Settings;
  onLeaveUntil?: string | null;
  pointHistory: PointHistoryEntry[];
  activeLoan: Loan | null;
  motivationalQuotes: string[];
}
