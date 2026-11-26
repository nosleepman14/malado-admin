import type { StaffUser, UserRole } from '@/stores/useAuthStore';

export type LoyaltyTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export interface PaginatedUsersResponse {
  items: StaffUser[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    staffCount?: number;
    activeCount?: number;
  };
}

export interface UsersQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | '';
  isActive?: boolean;
  loyaltyTier?: LoyaltyTier | '';
}

export interface AdminUpdateUserPayload {
  role?: UserRole;
  isActive?: boolean;
  loyaltyPoints?: number;
  loyaltyTier?: LoyaltyTier;
}

export interface UpdateMyProfilePayload {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  gender?: 'MALE' | 'FEMALE';
  address?: string;
  city?: string;
  country?: string;
  avatarUrl?: string;
  language?: 'FR' | 'EN';
  marketingOptIn?: boolean;
}
