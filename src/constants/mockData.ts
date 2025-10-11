import { User, Service, Job, Category, Advertisement, Island } from '../types';

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'home-garden',
    name: 'Home & Garden',
    icon: 'home',
    subcategories: [
      'House Cleaning', 'Spring Cleaning', 'Garden Maintenance', 'Airbnb Tasks',
      'BBQ Help', 'Car Wash', 'Cooking & Baking', 'Health & Wellness',
      'Home Theatre Help', 'House Sitting', 'Landscaping', 'Laundry Services',
      'Lawncare', 'Nutritional Advice', 'Pet Chores', 'Dog Walking',
      'Steam Cleaning', 'Upholstery Cleaning', 'Vacate Cleaning',
      'Wardrobe Organisation', 'Window Cleaning', 'Pool Cleaning',
      'Chef', 'Pet Sitting', 'Home Organisation', 'Oven Cleaning'
    ]
  },
  {
    id: 'tradesman',
    name: 'Tradesman',
    icon: 'build',
    subcategories: [
      'Handyman Services', 'Furniture Assembly', 'Carpentry', 'Appliance Repair',
      'Electrical Installation', 'Plumbing', 'Roofing', 'Painting',
      'Mechanic', 'Lighting Solutions', 'TV Mounting', 'Waste Removal',
      'Whitegoods Installation'
    ]
  },
  {
    id: 'general-help',
    name: 'General Help',
    icon: 'help',
    subcategories: [
      'Personal Assistant', 'Wait in Line', 'Delivery', 'Shopping'
    ]
  },
  {
    id: 'delivery-shopping',
    name: 'Delivery & Shopping',
    icon: 'local-shipping',
    subcategories: [
      'Garbage Disposal', 'Customs Pickup', 'Grocery Shopping', 'Movers',
      'Pickup & Delivery'
    ]
  },
  {
    id: 'events-photography',
    name: 'Events & Photography',
    icon: 'camera-alt',
    subcategories: [
      'Bartending', 'Catering', 'Chef', 'DJ', 'Event Setup & Cleaning',
      'Event Staff', 'Hair & Makeup Artist', 'Models', 'Photo & Video Editing',
      'Photography & Video', 'Promotional Staff', 'Wedding Assistant',
      'Wedding Planning', 'Wedding Photography', 'Product Photography'
    ]
  }
];

export const MOCK_USERS: User[] = [
  {
    id: '1',
    phone: '+1-869-555-0101',
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
    bio: 'Professional cleaner with 5+ years experience. Specializing in residential and commercial cleaning.',
    location: 'st_kitts',
    role: 'provider',
    rating: 4.8,
    totalJobs: 127,
    joinedDate: '2023-01-15'
  },
  {
    id: '2',
    phone: '+1-869-555-0102',
    name: 'Michael Brown',
    email: 'mike.b@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Licensed electrician and handyman. Available for all electrical and general repair work.',
    location: 'nevis',
    role: 'provider',
    rating: 4.9,
    totalJobs: 89,
    joinedDate: '2023-03-22'
  },
  {
    id: '3',
    phone: '+1-869-555-0103',
    name: 'Lisa Williams',
    email: 'lisa.w@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    bio: 'Event planner and photographer. Creating memorable moments for your special occasions.',
    location: 'both',
    role: 'both',
    rating: 4.7,
    totalJobs: 45,
    joinedDate: '2023-05-10'
  },
  {
    id: '4',
    phone: '+1-869-555-0104',
    name: 'David Thompson',
    email: 'david.t@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    bio: 'Looking for reliable services for my home and business needs.',
    location: 'st_kitts',
    role: 'client',
    rating: 4.5,
    totalJobs: 12,
    joinedDate: '2023-07-18'
  },
  {
    id: '5',
    phone: '+1-869-555-0105',
    name: 'Emma Davis',
    email: 'emma.d@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    bio: 'Professional gardener and landscaper. Creating beautiful outdoor spaces.',
    location: 'nevis',
    role: 'provider',
    rating: 4.6,
    totalJobs: 67,
    joinedDate: '2023-02-14'
  },
  {
    id: '6',
    phone: '+1-869-555-0106',
    name: 'James Wilson',
    email: 'james.w@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'Experienced plumber and general contractor. Quality work guaranteed.',
    location: 'both',
    role: 'provider',
    rating: 4.8,
    totalJobs: 94,
    joinedDate: '2023-04-08'
  },
  {
    id: '7',
    phone: '+1-869-555-0107',
    name: 'Maria Garcia',
    email: 'maria.g@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    bio: 'Professional chef and caterer. Delicious meals for any occasion.',
    location: 'st_kitts',
    role: 'provider',
    rating: 4.9,
    totalJobs: 56,
    joinedDate: '2023-06-20'
  },
  {
    id: '8',
    phone: '+1-869-555-0108',
    name: 'Robert Taylor',
    email: 'robert.t@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    bio: 'Looking for home improvement services.',
    location: 'nevis',
    role: 'client',
    rating: 4.3,
    totalJobs: 8,
    joinedDate: '2023-08-12'
  },
  {
    id: '9',
    phone: '+1-869-555-0109',
    name: 'Jennifer Lee',
    email: 'jennifer.l@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150',
    bio: 'Professional photographer specializing in events and portraits.',
    location: 'both',
    role: 'provider',
    rating: 4.7,
    totalJobs: 78,
    joinedDate: '2023-03-05'
  },
  {
    id: '10',
    phone: '+1-869-555-0110',
    name: 'Christopher Moore',
    email: 'chris.m@email.com',
    profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Handyman and furniture assembly specialist. Quick and reliable service.',
    location: 'st_kitts',
    role: 'provider',
    rating: 4.5,
    totalJobs: 43,
    joinedDate: '2023-09-15'
  }
];

export const MOCK_SERVICES: Service[] = [
  {
    id: '1',
    title: 'Professional House Cleaning',
    description: 'Complete residential cleaning service including dusting, vacuuming, mopping, and bathroom sanitization. Eco-friendly products used.',
    category: 'home-garden',
    subcategory: 'House Cleaning',
    price: 80,
    priceType: 'fixed',
    provider: MOCK_USERS[0],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
      'https://images.unsplash.com/photo-1581578731548-c6a0c3f2f6c6?w=400'
    ],
    availability: 'available',
    rating: 4.8,
    reviewsCount: 23,
    featured: true,
    createdAt: '2023-12-01'
  },
  {
    id: '2',
    title: 'Electrical Installation & Repair',
    description: 'Licensed electrician offering installation, repair, and maintenance services for residential and commercial properties.',
    category: 'tradesman',
    subcategory: 'Electrical Installation',
    price: 60,
    priceType: 'hourly',
    provider: MOCK_USERS[1],
    location: 'nevis',
    images: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400',
      'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400'
    ],
    availability: 'available',
    rating: 4.9,
    reviewsCount: 18,
    featured: true,
    createdAt: '2023-11-28'
  },
  {
    id: '3',
    title: 'Wedding Photography & Planning',
    description: 'Complete wedding services including photography, videography, and event planning. Creating beautiful memories for your special day.',
    category: 'events-photography',
    subcategory: 'Wedding Photography',
    price: 1200,
    priceType: 'fixed',
    provider: MOCK_USERS[2],
    location: 'both',
    images: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
      'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=400'
    ],
    availability: 'available',
    rating: 4.7,
    reviewsCount: 15,
    featured: false,
    createdAt: '2023-12-05'
  },
  {
    id: '4',
    title: 'Garden Maintenance & Landscaping',
    description: 'Professional landscaping services including lawn care, garden design, tree trimming, and seasonal maintenance.',
    category: 'home-garden',
    subcategory: 'Landscaping',
    price: 45,
    priceType: 'hourly',
    provider: MOCK_USERS[4],
    location: 'nevis',
    images: [
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400',
      'https://images.unsplash.com/photo-1585320806297-7484baaeb358?w=400'
    ],
    availability: 'available',
    rating: 4.6,
    reviewsCount: 12,
    featured: false,
    createdAt: '2023-11-30'
  },
  {
    id: '5',
    title: 'Plumbing Services',
    description: 'Expert plumbing services for repairs, installations, and maintenance. Available 24/7 for emergencies.',
    category: 'tradesman',
    subcategory: 'Plumbing',
    price: 75,
    priceType: 'hourly',
    provider: MOCK_USERS[5],
    location: 'both',
    images: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400'
    ],
    availability: 'available',
    rating: 4.8,
    reviewsCount: 31,
    featured: true,
    createdAt: '2023-12-02'
  },
  {
    id: '6',
    title: 'Professional Catering',
    description: 'Delicious catering services for events, parties, and special occasions. Custom menus available.',
    category: 'events-photography',
    subcategory: 'Catering',
    price: 25,
    priceType: 'per_person',
    provider: MOCK_USERS[6],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400'
    ],
    availability: 'available',
    rating: 4.9,
    reviewsCount: 42,
    featured: true,
    createdAt: '2023-11-25'
  },
  {
    id: '7',
    title: 'Event Photography',
    description: 'Professional event photography for corporate events, parties, and special occasions.',
    category: 'events-photography',
    subcategory: 'Photography & Video',
    price: 200,
    priceType: 'fixed',
    provider: MOCK_USERS[8],
    location: 'both',
    images: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=400'
    ],
    availability: 'available',
    rating: 4.7,
    reviewsCount: 28,
    featured: false,
    createdAt: '2023-12-03'
  },
  {
    id: '8',
    title: 'Furniture Assembly',
    description: 'Professional furniture assembly service. IKEA, Wayfair, and all major brands. Quick and reliable.',
    category: 'tradesman',
    subcategory: 'Furniture Assembly',
    price: 40,
    priceType: 'hourly',
    provider: MOCK_USERS[9],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400'
    ],
    availability: 'available',
    rating: 4.5,
    reviewsCount: 19,
    featured: false,
    createdAt: '2023-12-07'
  },
  {
    id: '9',
    title: 'Spring Cleaning Service',
    description: 'Deep spring cleaning service including windows, carpets, and detailed sanitization.',
    category: 'home-garden',
    subcategory: 'Spring Cleaning',
    price: 150,
    priceType: 'fixed',
    provider: MOCK_USERS[0],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
    ],
    availability: 'available',
    rating: 4.8,
    reviewsCount: 15,
    featured: false,
    createdAt: '2023-12-08'
  },
  {
    id: '10',
    title: 'Handyman Services',
    description: 'General handyman services for home repairs, installations, and maintenance tasks.',
    category: 'tradesman',
    subcategory: 'Handyman Services',
    price: 50,
    priceType: 'hourly',
    provider: MOCK_USERS[9],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400'
    ],
    availability: 'available',
    rating: 4.6,
    reviewsCount: 24,
    featured: false,
    createdAt: '2023-12-09'
  }
];

export const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'Need House Cleaning for Airbnb',
    description: 'Looking for reliable house cleaning service for my Airbnb property. Need weekly cleaning including bathroom, kitchen, and living areas.',
    category: 'home-garden',
    subcategory: 'House Cleaning',
    budget: 100,
    budgetType: 'fixed',
    client: MOCK_USERS[3],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'
    ],
    status: 'open',
    applicationsCount: 3,
    createdAt: '2023-12-10',
    deadline: '2023-12-20'
  },
  {
    id: '2',
    title: 'Electrical Work Needed',
    description: 'Need electrical installation for new outdoor lighting and outlet installation in kitchen. Must be licensed and insured.',
    category: 'tradesman',
    subcategory: 'Electrical Installation',
    budget: 200,
    budgetType: 'fixed',
    client: MOCK_USERS[3],
    location: 'nevis',
    images: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400'
    ],
    status: 'open',
    applicationsCount: 1,
    createdAt: '2023-12-08',
    deadline: '2023-12-25'
  },
  {
    id: '3',
    title: 'Wedding Photography Needed',
    description: 'Looking for professional wedding photographer for ceremony and reception. Date: January 15th, 2024. Budget negotiable.',
    category: 'events-photography',
    subcategory: 'Wedding Photography',
    budget: 800,
    budgetType: 'fixed',
    client: MOCK_USERS[3],
    location: 'both',
    images: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=400'
    ],
    status: 'open',
    applicationsCount: 2,
    createdAt: '2023-12-12'
  },
  {
    id: '4',
    title: 'Garden Landscaping Project',
    description: 'Need professional landscaper to redesign backyard garden. Includes planting, mulching, and irrigation setup.',
    category: 'home-garden',
    subcategory: 'Landscaping',
    budget: 500,
    budgetType: 'fixed',
    client: MOCK_USERS[7],
    location: 'nevis',
    images: [
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400'
    ],
    status: 'open',
    applicationsCount: 4,
    createdAt: '2023-12-11'
  },
  {
    id: '5',
    title: 'Plumbing Emergency Repair',
    description: 'Urgent plumbing repair needed for burst pipe. Need immediate attention and professional repair service.',
    category: 'tradesman',
    subcategory: 'Plumbing',
    budget: 150,
    budgetType: 'fixed',
    client: MOCK_USERS[7],
    location: 'both',
    images: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400'
    ],
    status: 'open',
    applicationsCount: 2,
    createdAt: '2023-12-13'
  },
  {
    id: '6',
    title: 'Event Catering Required',
    description: 'Need catering service for corporate event with 50 guests. Looking for professional catering with diverse menu options.',
    category: 'events-photography',
    subcategory: 'Catering',
    budget: 1200,
    budgetType: 'fixed',
    client: MOCK_USERS[3],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400'
    ],
    status: 'open',
    applicationsCount: 3,
    createdAt: '2023-12-09'
  },
  {
    id: '7',
    title: 'Furniture Assembly Help',
    description: 'Need help assembling IKEA furniture including bed frame, dresser, and desk. Tools provided.',
    category: 'tradesman',
    subcategory: 'Furniture Assembly',
    budget: 80,
    budgetType: 'fixed',
    client: MOCK_USERS[7],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400'
    ],
    status: 'open',
    applicationsCount: 1,
    createdAt: '2023-12-14'
  },
  {
    id: '8',
    title: 'Spring Cleaning Service',
    description: 'Looking for comprehensive spring cleaning service for 3-bedroom house. Include deep cleaning of all areas.',
    category: 'home-garden',
    subcategory: 'Spring Cleaning',
    budget: 200,
    budgetType: 'fixed',
    client: MOCK_USERS[3],
    location: 'nevis',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
    ],
    status: 'open',
    applicationsCount: 5,
    createdAt: '2023-12-06'
  },
  {
    id: '9',
    title: 'Handyman for Home Repairs',
    description: 'Multiple small repairs needed around the house including door adjustments, cabinet fixes, and minor installations.',
    category: 'tradesman',
    subcategory: 'Handyman Services',
    budget: 120,
    budgetType: 'fixed',
    client: MOCK_USERS[7],
    location: 'both',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400'
    ],
    status: 'open',
    applicationsCount: 2,
    createdAt: '2023-12-15'
  },
  {
    id: '10',
    title: 'Event Photography Needed',
    description: 'Need professional photographer for birthday party event. Looking for candid and posed shots.',
    category: 'events-photography',
    subcategory: 'Photography & Video',
    budget: 300,
    budgetType: 'fixed',
    client: MOCK_USERS[3],
    location: 'st_kitts',
    images: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=400'
    ],
    status: 'open',
    applicationsCount: 3,
    createdAt: '2023-12-16'
  }
];

export const MOCK_ADVERTISEMENTS: Advertisement[] = [
  {
    id: '1',
    title: 'Premium Cleaning Services',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    link: '/services/1',
    featured: true
  },
  {
    id: '2',
    title: 'Professional Electrical Work',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400',
    link: '/services/2',
    featured: true
  },
  {
    id: '3',
    title: 'Wedding Photography Special',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
    link: '/services/3',
    featured: false
  }
];

export const ISLAND_OPTIONS = [
  { value: 'both', label: 'Both Islands' },
  { value: 'st_kitts', label: 'St. Kitts' },
  { value: 'nevis', label: 'Nevis' }
] as const;
