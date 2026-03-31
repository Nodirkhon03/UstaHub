export type UserRole = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';
export type UiRoleMode = 'customer' | 'provider';
export type JobStatus = 'OPEN' | 'OFFER_ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type OfferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export type Review = {
  id: string;
  jobId?: string;
  customerId: string;
  providerId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  customer?: {
    id: string;
    name: string;
  };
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

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  bio?: string | null;
  district?: string | null;
  profilePhoto?: string | null;
  rating?: number | null;
  createdAt?: string;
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
  preferredDate?: string | null;
  photos: string[];
  status: JobStatus;
  createdAt: string;
  category?: Category | null;
  customer?: Pick<User, 'id' | 'name' | 'phone' | 'district' | 'profilePhoto'>;
  reviews?: Review[];
  offersCount?: number;
  matchScore?: number;
  matchExplanation?: string;
};

export type ProviderRecommendation = {
  id: string;
  name: string;
  phone?: string | null;
  district?: string | null;
  profilePhoto?: string | null;
  matchScore: number;
  matchExplanation: string;
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  responseTimeLabel: string;
  categories: Category[];
};

export type Offer = {
  id: string;
  jobId?: string;
  price: number;
  message: string;
  status: OfferStatus;
  createdAt: string;
  provider?: {
    id: string;
    name: string;
    phone?: string | null;
    profilePhoto?: string | null;
    district?: string | null;
  };
  job?: Job;
};

export type ChatPreview = {
  id: string;
  jobId: string;
  jobTitle: string;
  latestMessage: string;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  jobId: string;
  senderId: string;
  receiverId: string;
  message: string;
  imageUrl?: string | null;
  createdAt: string;
  sender?: {
    id: string;
    name: string;
    profilePhoto?: string | null;
  };
  receiver?: {
    id: string;
    name: string;
    profilePhoto?: string | null;
  };
};

export type Notification = {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type ProviderDashboard = {
  newJobRequests: number;
  activeJobs: number;
  offersSent: number;
  jobsWon: number;
  completedJobs: number;
  averageRating: number;
  earnings: number;
  profile: {
    displayName: string;
    experienceYears: number;
    rating: number;
    reviewCount: number;
    completedJobs: number;
    responseTimeHours: number | null;
    responseTimeLabel: string;
    isVerified: boolean;
    categories: Category[];
  };
  availableJobs: Job[];
  recommendedJobs: Job[];
  myOffers: Offer[];
  activeJobList: Job[];
  completedJobList: Job[];
};

export type JobsQuery = {
  search?: string;
  category?: string;
  district?: string;
  status?: JobStatus | '';
  budgetMin?: string;
  budgetMax?: string;
  page?: number;
  pageSize?: number;
};

export type CreateJobInput = {
  title: string;
  description: string;
  categoryId: string;
  budget: number;
  district: string;
  preferredDate?: string;
  photos: string[];
};

export type CreateOfferInput = {
  jobId: string;
  price: number;
  message: string;
};

export type CreateReviewInput = {
  jobId: string;
  rating: number;
  comment?: string;
};
