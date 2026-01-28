// User Types
export interface User {
  id: number;
  phone?: string;
  email?: string;
  nickname: string;
  avatar?: string;
  bio?: string;
  hometownRegion?: Region;
  role: 'user' | 'reviewer' | 'admin';
  level: number;
  points: number;
  entryCount: number;
  editCount: number;
  createdAt: string;
}

// Region Types
export interface Region {
  id: number;
  parentId?: number;
  name: string;
  level: number;
  code?: string;
  fullPath?: string;
  children?: Region[];
}

// Solar Term Types
export interface SolarTerm {
  id: number;
  name: string;
  order: number;
  description?: string;
  typicalDate?: string;
}

// Category Types
export interface Category {
  id: number;
  parentId?: number;
  name: string;
  level: number;
  description?: string;
  children?: Category[];
}

// Time Type Enum
export type TimeType = 'solar_term' | 'lunar_date' | 'gregorian' | 'seasonal' | 'anytime';

// Entry Types
export interface Entry {
  id: number;
  title: string;
  aliases?: string[];
  summary?: string;
  
  // Time dimension
  timeType?: TimeType;
  solarTerm?: SolarTerm;
  lunarDate?: string;
  gregorianDate?: string;
  duration?: string;
  frequency?: string;
  
  region?: {
    provinceId?: number;
    provinceName?: string;
    cityId?: number;
    cityName?: string;
    countyId?: number;
    countyName?: string;
    townId?: number;
    townName?: string;
    path?: string;
  };
  latitude?: number;
  longitude?: number;
  
  category?: Category;
  subCategory?: Category;
  
  description?: string;
  process?: { step: number; title: string; content: string }[];
  culturalMeaning?: string;
  historicalOrigin?: string;
  relatedLegends?: string;
  taboos?: string;
  
  sources?: { type: string; content: string }[];
  
  heritageStatus?: 'active' | 'endangered' | 'extinct' | 'reviving';
  lastHeldYear?: number;
  participantScale?: string;
  protectionLevel?: 'national' | 'provincial' | 'city' | 'county' | 'none';
  
  coverImage?: string;
  images?: Media[];
  videos?: Media[];
  
  tags?: string[];
  
  author?: User;
  
  viewCount: number;
  upvoteCount: number;
  downvoteCount: number;
  approvalRate: number;
  heatScore: number;
  favoriteCount: number;
  commentCount: number;
  
  userVote?: 1 | -1 | null;
  userFavorited?: boolean;
  
  version: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Media Types
export interface Media {
  id: number;
  url: string;
  thumbnailUrl?: string;
  title?: string;
  description?: string;
  type: 'image' | 'video' | 'audio';
  duration?: number;
}

// Comment Types
export interface Comment {
  id: number;
  content: string;
  user: User;
  likeCount: number;
  isFeatured: boolean;
  userLiked: boolean;
  replies?: Comment[];
  replyCount: number;
  replyToUser?: User;
  createdAt: string;
}

// Notification Types
export interface Notification {
  id: number;
  type: string;
  title: string;
  content?: string;
  referenceType?: string;
  referenceId?: number;
  isRead: boolean;
  createdAt: string;
}

// Auth Types
export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RegisterRequest {
  phone: string;
  password: string;
  nickname: string;
  email?: string;
}

export interface AuthResponse {
  id: number;
  phone: string;
  email?: string;
  nickname: string;
  avatar?: string;
  role: string;
  level?: number;
  points?: number;
  token: string;
  expiresIn: number;
}
