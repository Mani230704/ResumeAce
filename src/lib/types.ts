export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface WorkExperience {
  jobTitle: string;
  company: string;
  date: string;
  description: string;
  polishedDescription?: string;
}

export interface Education {
  degree: string;
  school: string;
  year: string;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  workExperience: WorkExperience[];
  skills: string[];
  education: Education[];
  languages: string[];
}

export interface Message {
  sender: 'user' | 'ai' | 'system';
  text: string;
}

export interface ConversationStep {
  id: string;
  section: keyof ResumeData | 'system';
  field: keyof PersonalInfo | keyof WorkExperience | keyof Education | 'skills' | 'languages' | 'system';
  question: string;
}
