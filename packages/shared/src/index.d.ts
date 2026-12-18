import { z } from 'zod';

export declare const USER_ROLES: readonly ['Customer', 'Worker', 'Admin'];
export type UserRole = (typeof USER_ROLES)[number];

export declare const GIG_STATUSES: readonly ['Open', 'Booked', 'In-Progress', 'Completed', 'Cancelled'];
export type GigStatus = (typeof GIG_STATUSES)[number];

export declare const BOOKING_STATUSES: readonly ['Assigned', 'In-Progress', 'Completed', 'Cancelled'];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export declare const PAYMENT_STATUSES: readonly ['Pending', 'Paid', 'Refunded', 'Failed'];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export declare const URGENCY_LEVELS: readonly ['Low', 'Normal', 'High'];
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

export interface Category {
  name: string;
  icon: string;
  niches: string[];
}
export declare const CATEGORIES: Category[];

export declare const CITIES: Record<string, [number, number]>;
export declare const SKILLS: string[];

export declare const DESIGN_TOKENS: {
  colors: {
    forest: string;
    gold: string;
    deep: string;
    cream: string;
    grey: string;
  };
  shadows: {
    soft: string;
    lift: string;
  };
  radii: {
    card: string;
    pill: string;
  };
};

export declare const DEFAULT_RANKING_WEIGHTS: {
  distance: number;
  skill: number;
  availability: number;
  rating: number;
  experience: number;
};

export declare const RULE_IDS: Record<string, string>;
export declare const ERROR_CODES: Record<string, string>;

export declare function money(n: number | string): string;

export interface ErrorResponse {
  ok: false;
  code: string;
  ruleId: string | null;
  message: string;
}

export interface SuccessResponse<T = Record<string, unknown>> {
  ok: true;
  [key: string]: unknown;
}

export declare function createErrorResponse(code: string, message: string, ruleId?: string | null): ErrorResponse;
export declare function createSuccessResponse<T extends Record<string, unknown>>(data?: T): SuccessResponse<T>;

export declare const SignupSchema: z.ZodObject<any>;
export declare const LoginSchema: z.ZodObject<any>;
export declare const PasswordResetRequestSchema: z.ZodObject<any>;
export declare const PasswordResetConfirmSchema: z.ZodObject<any>;
export declare const WorkerProfileUpdateSchema: z.ZodObject<any>;
export declare const LocationSchema: z.ZodObject<any>;
export declare const GigCreateSchema: z.ZodObject<any>;
export declare const SuggestWageSchema: z.ZodObject<any>;
export declare const BookingCreateSchema: z.ZodObject<any>;
export declare const BookingStatusUpdateSchema: z.ZodObject<any>;
export declare const PaymentStatusUpdateSchema: z.ZodObject<any>;
export declare const RatingCreateSchema: z.ZodObject<any>;
export declare const RuleParameterCreateSchema: z.ZodObject<any>;
