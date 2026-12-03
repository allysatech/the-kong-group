export type EmploymentType = 'Full-time' | 'Part-time' | 'Internship';

export type VacancyStatus = 'draft' | 'published' | 'closed';

export type ApplicationStatus =
  | 'New'
  | 'Shortlisted'
  | 'Interview'
  | 'Hired'
  | 'Rejected';

export type BrandName =
  | 'Kingu Kongu'
  | 'Kingu Ramen'
  | 'Lucky Kong'
  | 'Double Cheese Please'
  | 'The Kong Group HQ';

export interface Vacancy {
  id: string;
  title: string;
  brand: string;
  outlet_location: string;
  employment_type: EmploymentType;
  description: string;
  requirements: string[];
  status: VacancyStatus;
  created_at: string;
  updated_at?: string;
}

export interface JobApplication {
  id: string;
  vacancy_id: string | null;
  full_name: string;
  phone: string;
  email: string;
  position: string;
  resume_filename: string;
  resume_mime: string;
  resume_size: number;
  resume_storage_path?: string;
  message: string;
  privacy_accepted: boolean;
  status: ApplicationStatus;
  created_at: string;
  updated_at?: string;
}

export interface VacancyInput {
  title: string;
  brand: string;
  outlet_location: string;
  employment_type: EmploymentType;
  description: string;
  requirements: string[];
  status: VacancyStatus;
}

export interface ApplicationSubmissionInput {
  vacancyId: string | null;
  fullName: string;
  phone: string;
  email: string;
  position: string;
  message: string;
  privacyAccepted: boolean;
  file: File;
}
