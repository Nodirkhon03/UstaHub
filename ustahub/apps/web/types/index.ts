export type UserRole = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';

export type User = {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  bio?: string | null;
  district?: string | null;
  profilePhoto?: string | null;
  rating?: number | null;
  suspendedAt?: string | null;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
};

export type Job = {
  id: string;
  title: string;
  description: string;
  budget: number;
  district: string;
  status: string;
  createdAt: string;
  preferredDate?: string | null;
  photos?: string[];
  category?: {
    id: string;
    name: string;
    icon: string;
  } | null;
  customer?: Pick<User, 'id' | 'name' | 'phone' | 'email' | 'district' | 'profilePhoto'>;
};

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type PaginatedResponse<T> = {
  items: T[];
  pagination: Pagination;
};

export type Notification = {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type ChatPreview = {
  id: string;
  jobId: string;
  jobTitle: string;
  latestMessage: string;
  updatedAt: string;
};

export type ProviderDashboard = {
  activeJobs: number;
  offersSent: number;
  completedJobs: number;
  averageRating: number;
  recommendedJobs: Job[];
};

export type AdminUser = User & {
  createdAt: string;
  providerProfile?: {
    displayName: string;
    experienceYears: number;
    rating: number | string;
    reviewCount: number;
    completedJobs: number;
  } | null;
};

export type AdminReview = {
  id: string;
  providerId: string;
  customerId: string;
  rating: number;
  createdAt: string;
};

export type AdminJob = Job & {
  offers?: Array<{
    id: string;
    providerId: string;
    status: string;
    price: number | string;
    createdAt: string;
  }>;
  reviews?: AdminReview[];
};
