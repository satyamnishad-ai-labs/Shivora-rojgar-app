export interface User {
  id: number;
  role: 'labor' | 'contractor';
  name: string;
  mobile: string;
  nationality?: string;
  location_lat?: number;
  location_lng?: number;
  location_name?: string;
  skills?: string;
  experience?: string;
  company?: string;
  photo?: string;
  availability?: 'available_today' | 'available_tomorrow' | 'not_available';
  created_at: string;
}

export interface Job {
  id: number;
  contractor_id: number;
  job_type: string;
  workers_needed: number;
  location_lat?: number;
  location_lng?: number;
  location_name?: string;
  wage: string;
  duration: string;
  start_date: string;
  description?: string;
  created_at: string;
  contractor_name?: string;
  contractor_mobile?: string;
}

export type AppState = 'language' | 'role' | 'register' | 'dashboard' | 'job_listings' | 'worker_listings' | 'post_job' | 'profile' | 'settings';
