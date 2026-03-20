
export enum TargetRole {
  PRODUCT_MANAGER = 'Product Manager (PM)',
  SENIOR_PRODUCT_MANAGER = 'Senior / Lead Product Manager',
  PRODUCT_OWNER = 'Product Owner (PO)',
  SCRUM_MASTER = 'Scrum Master',
  PM_SCRUM_HYBRID = 'PM + Scrum Master Hybrid',
  PM_PO_HYBRID = 'PM + Product Owner Hybrid',
  FULL_STACK_LEADERSHIP = 'PM + Scrum + PO Hybrid (Full Product Leadership Stack)',
  GENERIC_PRODUCT_LEADERSHIP = '🚀 GENERIC PRODUCT LEADERSHIP',
  PROJECT_MANAGER = 'Project Manager',
  RTE = 'Release Train Engineer (RTE)',
  BUSINESS_ANALYST = 'Business Analyst',
  SERVICENOW_ADMIN = 'ServiceNow Administrator',
  CLOUD_ENGINEER = 'Cloud Engineer'
}

export interface WorkExperience {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface ResumeData {
  name: string;
  contact: {
    location: string;
    email: string;
    phone: string;
    linkedin: string;
  };
  summary: string;
  skills: string[];
  certifications: string[];
  education: string[];
  experience: WorkExperience[];
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface TailoredResume {
  summary: string;
  skills: string[];
  certifications: string[];
  education: string[];
  experience: WorkExperience[];
  analysis: {
    matchScore: number;
    keywordsUsed: string[];
    toneNotes: string;
  };
  sources?: GroundingSource[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  targetRole: TargetRole;
  jobDescription: string;
  jobLink?: string;
  tailoredResume: TailoredResume;
}