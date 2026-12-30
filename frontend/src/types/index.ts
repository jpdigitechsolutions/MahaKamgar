export type Language = 'mr' | 'hi' | 'en';

export type UserRole = 'worker' | 'customer' | 'contractor' | 'admin' | 'superadmin';

export interface User {
  id: number;
  name: string;
  mobile: string;
  email?: string | null;
  role: UserRole;
  customer_type?: 'individual' | 'contractor' | 'business' | null;
  business_name?: string | null;
  preferred_language: Language;
  status: 'active' | 'inactive' | 'suspended' | 'pending_verification';
  profile_photo_path?: string | null;
  worker_profile?: WorkerProfile;
  created_at?: string;
}

export interface District {
  id: number;
  name: string;
  marathi_name: string;
  code?: string;
  talukas_count?: number;
}

export interface Taluka {
  id: number;
  district_id: number;
  name: string;
  marathi_name: string;
}

export interface Skill {
  id: number;
  category_id: number;
  name: string;
  marathi_name: string;
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  marathi_name: string;
  slug: string;
  skills?: Skill[];
}

export interface Category {
  id: number;
  name: string;
  marathi_name: string;
  slug: string;
  icon: string;
  display_order: number;
  is_active?: boolean;
  subcategories?: Subcategory[];
  skills?: Skill[];
}

export interface WorkerDocument {
  id: number;
  worker_profile_id: number;
  document_type: 'aadhaar' | 'voter_id' | 'driving_license' | 'pan' | 'trade_certificate';
  document_number?: string;
  file_path: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  rejection_notes?: string;
  created_at: string;
}

export interface WorkerPortfolio {
  id: number;
  worker_profile_id: number;
  title?: string;
  image_path: string;
  display_order: number;
}

export interface WorkerProfile {
  id: number;
  user_id: number;
  category_id: number;
  subcategory_id?: number | null;
  experience_years: number;
  about_me?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  daily_wage: number | string;
  hourly_wage?: number | string | null;
  monthly_wage?: number | string | null;
  is_wage_negotiable: boolean;
  working_radius_km: number;
  state_id: number;
  district_id: number;
  taluka_id: number;
  village_city: string;
  pin_code: string;
  availability_status: 'available_now' | 'available_from_date' | 'currently_working' | 'temporarily_unavailable';
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  rejection_reason?: string | null;
  verified_at?: string | null;
  average_rating: number | string;
  total_reviews: number;
  profile_completion_percentage: number;
  user?: User;
  category?: Category;
  district?: District;
  taluka?: Taluka;
  skills?: Skill[];
  portfolios?: WorkerPortfolio[];
  documents?: WorkerDocument[];
}

export interface BookingStatusHistory {
  id: number;
  booking_id: number;
  from_status?: string | null;
  to_status: string;
  changed_by: number;
  comment?: string | null;
  created_at: string;
  user?: User;
}

export interface Review {
  id: number;
  booking_id: number;
  customer_id: number;
  worker_id: number;
  rating: number;
  review_text?: string | null;
  created_at: string;
  customer?: User;
}

export interface Booking {
  id: number;
  booking_number: string;
  hiring_request_id?: number | null;
  customer_id: number;
  worker_id: number;
  work_title: string;
  start_date: string;
  duration_days: number;
  daily_wage: number | string;
  total_estimated_amount: number | string;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  cancel_reason?: string | null;
  completed_at?: string | null;
  created_at: string;
  customer?: User;
  worker?: User;
  status_history?: BookingStatusHistory[];
  review?: Review;
}

export interface BookingApplication {
  id: number;
  hiring_request_id: number;
  worker_id: number;
  proposed_wage?: number | string | null;
  notes?: string | null;
  status: 'applied' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn';
  created_at: string;
  worker?: User;
}

export interface HiringRequest {
  id: number;
  request_type: 'individual' | 'group';
  customer_id: number;
  category_id: number;
  title: string;
  description: string;
  district_id: number;
  taluka_id: number;
  work_address: string;
  pin_code?: string | null;
  start_date: string;
  duration_days: number;
  offered_wage: number | string;
  wage_type: 'daily' | 'hourly' | 'fixed_contract';
  workers_needed: number;
  workers_confirmed: number;
  status: 'open' | 'filled' | 'cancelled' | 'expired';
  created_at: string;
  customer?: User;
  category?: Category;
  district?: District;
  taluka?: Taluka;
  applications_count?: number;
  applications?: BookingApplication[];
}

export interface Complaint {
  id: number;
  ticket_number: string;
  booking_id?: number | null;
  raised_by: number;
  accused_user_id?: number | null;
  complaint_category: string;
  description: string;
  status: 'open' | 'under_review' | 'waiting_info' | 'resolved' | 'closed';
  resolution_notes?: string | null;
  created_at: string;
  reporter?: User;
  accused?: User;
  booking?: Booking;
}
