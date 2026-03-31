import type {
  AuthResponse,
  Category,
  ChatMessage,
  ChatPreview,
  Job,
  Notification,
  Offer,
  PaginatedResponse,
  ProviderRecommendation,
  User,
} from '../types';

type DecimalValue = number | string;

export type AuthResponseDto = AuthResponse;

export type CategoryDto = Category;

export type JobDto = Omit<Job, 'budget'> & {
  budget: DecimalValue;
};

export type OfferDto = Omit<Offer, 'price' | 'job'> & {
  price: DecimalValue;
  job?: JobDto & {
    customerId?: string;
  };
};

export type ChatPreviewDto = ChatPreview;
export type ChatMessageDto = ChatMessage;
export type NotificationDto = Notification;
export type ProviderRecommendationDto = ProviderRecommendation;
export type UserDto = User;

export type PaginatedJobsDto = PaginatedResponse<JobDto>;

export function normalizeJob(dto: JobDto): Job {
  return {
    ...dto,
    budget: Number(dto.budget),
    photos: dto.photos ?? [],
  };
}

export function normalizeOffer(dto: OfferDto): Offer {
  return {
    ...dto,
    price: Number(dto.price),
    job: dto.job ? normalizeJob(dto.job) : undefined,
  };
}
