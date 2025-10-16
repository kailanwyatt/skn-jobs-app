export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  avatar_url: string;
  roles: string[];
  registered_date: string;
  bio: string;
  phone: string;
  location: Island;
  total_jobs: number;
  account_status?: 'active' | 'inactive';
}

export interface Service {
  id: string;
  title: string;
  description: string;
  excerpt?: string;
  price: number;
  price_type: 'fixed' | 'hourly' | 'negotiable';
  provider: {
    id: number;
    name: string;
    avatar: string;
  };
  location: Island;
  images: string[];
  availability: 'available' | 'booked' | 'custom';
  categories: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  locations: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  excerpt?: string;
  budget: string | number;
  budget_type: 'fixed' | 'hourly' | 'negotiable';
  client: {
    id: number;
    name: string;
    avatar: string;
    profilePhoto?: string;
    jobs_count?: number;
    joined_date?: string;
  };
  location: Island;
  images: string[];
  deadline?: string;
  urgency: 'low' | 'medium' | 'high' | 'urgent';
  applications_count: number;
  categories: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  locations: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  created_at: string;
  updated_at: string;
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
  id: number;
  name: string;
  slug: string;
  description?: string;
  count?: number;
}

export interface Advertisement {
  id: string;
  title: string;
  image: string;
  link?: string;
  featured: boolean;
}

export type Island = 'both' | 'st_kitts' | 'nevis';
