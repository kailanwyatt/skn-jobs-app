export interface User {
  id: string;
  phone: string;
  password?: string;
  name: string;
  email?: string;
  profilePhoto?: string;
  bio?: string;
  location: Island;
  role: 'client' | 'provider' | 'both';
  rating?: number;
  totalJobs?: number;
  joinedDate: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  priceType: 'fixed' | 'hourly';
  provider: User;
  location: Island;
  images: string[];
  availability: 'available' | 'booked' | 'custom';
  rating: number;
  reviewsCount: number;
  featured: boolean;
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  budget: number;
  budgetType: 'fixed' | 'hourly';
  client: User;
  location: Island;
  images: string[];
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  applicationsCount: number;
  createdAt: string;
  deadline?: string;
}

export interface Application {
  id: string;
  jobId: string;
  providerId: string;
  provider: User;
  coverMessage: string;
  proposedPrice?: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Review {
  id: string;
  serviceId?: string;
  jobId?: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  subcategories?: string[];
}

export interface Advertisement {
  id: string;
  title: string;
  image: string;
  link?: string;
  featured: boolean;
}

export type Island = 'both' | 'st_kitts' | 'nevis';
export type UserPreference = 'looking' | 'offering';
