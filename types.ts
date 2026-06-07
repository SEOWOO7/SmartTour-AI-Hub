/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Route optimization types for AI SmartTour "即游"

export type POICategory = 'food' | 'attraction' | 'hotel' | 'cafe' | 'entertainment';

export interface POIReview {
  author: string;
  comment: string;
  rating: number;
}

export interface MeituanCoupon {
  id: string;
  title: string;
  originalPrice: number;
  dealPrice: number;
  countSold: string;
}

export interface POIData {
  id: string;
  name: string;
  category: POICategory;
  subCategory: string;
  rating: number;
  avgPrice: number;
  crowdBusterRating: number; // 1-5 rating on how queue-friendly it is. 5 = no lines, 1 = super crowded.
  waitMeals: number; // Current queuing tables (e.g., 18 tables)
  estimatedWaitMinutes: number; // Estimated queuing time in mins
  location: {
    lat: number;
    lng: number;
  };
  introduction: string;
  address: string;
  ugcKeywords: string[];
  reviews: POIReview[];
  meituanCoupon?: MeituanCoupon;
  carbonSavedKg?: number; // low-carbon indicator for traveling here
}

export interface RouteSegment {
  fromPOIId: string;
  toPOIId: string;
  transportMode: 'walk' | 'bike' | 'taxi' | 'subway';
  durationMins: number;
  distanceKm: number;
  costEstimate: number;
  carbonSavedKg: number;
}

export interface RouteStep {
  poiId: string;
  poi: POIData;
  scheduledTime: string; // e.g., "10:00 - 11:30"
  activityDescription: string;
  nextSegment?: RouteSegment; // null for the last destination
}

export interface RoutePlan {
  id: string;
  title: string;
  tagline: string;
  costType: 'budget' | 'balanced' | 'premium';
  timeIntensity: 'relaxed' | 'moderate' | 'packed';
  totalCostEstimate: number;
  totalDurationMins: number;
  totalDistanceKm: number;
  lowCarbonScoreKg: number; // total carbon saved
  steps: RouteStep[];
  isFallback?: boolean;
}

export interface RouteQuery {
  city: string;
  theme: string; // e.g., "Citywalk", "吃货圣地", "阖家出游", "历史底蕴"
  userIntents: string; // Free-text input like "不排队、吃得好、时间少"
  budgetType: 'budget' | 'balanced' | 'premium';
  intensityType: 'relaxed' | 'moderate' | 'packed';
  avoidQueue: boolean;
  useLowCarbon: boolean;
  historyPreference?: string[]; // history favorite tags
}

export interface QueueTicket {
  ticketId: string;
  poiId: string;
  poiName: string;
  number: string; // e.g., "A32"
  aheadCount: number;
  approxWaitTimeMins: number;
  status: 'queuing' | 'called' | 'cancelled';
  createdTime: string;
}
