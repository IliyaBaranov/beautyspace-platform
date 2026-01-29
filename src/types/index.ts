export type UserRole = 'guest' | 'master' | 'salon' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Master {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  specialization: string[];
  experience: number;
  phone?: string;
  email?: string;
  instagram?: string;
  telegram?: string;
  bio: string;
  portfolio: string[];
  rating: number;
  reviewsCount: number;
  city: string;
}

export interface Salon {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  website?: string;
  gallery: string[];
  rating: number;
  reviewsCount: number;
  workspacesCount: number;
  amenities: string[];
}

export interface Workspace {
  id: string;
  salonId: string;
  salonName: string;
  title: string;
  description: string;
  type: WorkspaceType;
  rentalType: RentalType;
  price: number;
  priceUnit: 'hour' | 'day' | 'week' | 'month';
  images: string[];
  amenities: string[];
  available: boolean;
  city: string;
}

export type WorkspaceType = 'hairdresser' | 'manicure' | 'makeup' | 'massage' | 'cosmetology' | 'universal';

export type RentalType = 'hourly' | 'daily' | 'weekly' | 'monthly';

export interface Review {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  targetId: string;
  targetType: 'master' | 'salon' | 'workspace';
  rating: number;
  text: string;
  createdAt: string;
}

export interface FilterState {
  city: string;
  workspaceType: WorkspaceType | '';
  rentalType: RentalType | '';
  priceMin: number;
  priceMax: number;
  sortBy: 'price_asc' | 'price_desc' | 'rating' | 'newest';
}
