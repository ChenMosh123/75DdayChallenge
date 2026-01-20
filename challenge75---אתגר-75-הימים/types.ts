
export interface GroupMember {
  id: string;
  name: string;
  avatar: string;
  steps: number;
}

export interface UserProfile {
  name: string;
  avatar: string;
  initialWeight: number;
  startDate: string;
  stepTarget?: number;
  isAdmin?: boolean;
}

export interface WeightEntry {
  date: string;
  weight: number;
  imageUrl?: string;
}

export type MealType = 'ארוחת בוקר' | 'נשנוש 1' | 'ארוחת צהריים' | 'נשנוש 2' | 'ארוחת ערב' | 'נשנושים נוספים';

export interface FoodLog {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: MealType;
  name: string;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  hungerBefore: number;
  fullnessAfter: number;
  quantity: number;
  unit: string;
  imageUrl?: string;
  isException?: boolean;
}

export interface WaterLog {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number; // in Liters
  type: 'cup' | 'bottle';
}

export interface WorkoutLog {
  id: string;
  type: string;
  duration: number; // minutes
  caloriesBurned: number;
  date: string; // YYYY-MM-DD
  insight?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
  type: 'manual' | 'badge' | 'workout';
  reactions: { emoji: string; count: number; users: string[] }[];
  comments: { id: string; userName: string; content: string; timestamp: string }[];
}

export enum NavigationTab {
  HOME = 'home',
  BADGES = 'badges',
  CALENDAR = 'calendar',
  MEALS = 'meals'
}
