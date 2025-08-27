import type { ConversationStep } from '@/lib/types';

export const conversationFlow: ConversationStep[] = [
  // Personal Info
  { id: 'start', section: 'personalInfo', field: 'name', question: "Welcome to ResumeAce! I'm here to help you build a professional resume. Let's get started. What is your full name?" },
  { id: 'email', section: 'personalInfo', field: 'email', question: "What's your email address?" },
  { id: 'phone', section: 'personalInfo', field: 'phone', question: "What's your phone number?" },
  { id: 'address', section: 'personalInfo', field: 'address', question: "And what's your city and state? (e.g., San Francisco, CA)" },

  // Work Experience Start
  { id: 'work_intro', section: 'system', field: 'system', question: "Great. Now, let's add your work experience. We'll start with your most recent job." },
  { id: 'work_jobTitle', section: 'workExperience', field: 'jobTitle', question: "What was your job title?" },
  { id: 'work_company', section: 'workExperience', field: 'company', question: "What was the company's name?" },
  { id: 'work_date', section: 'workExperience', field: 'date', question: "When did you work there? (e.g., 2020 - 2023, or June 2021 - Present)" },
  { id: 'work_description_intro', section: 'workExperience', field: 'description', question: "Now, tell me about what you did at that job. You can just list your tasks, and I'll help make it sound professional. For example, 'drove a truck' or 'helped customers'." },
  { id: 'work_done', section: 'system', field: 'system', question: "Thanks for the details. I've polished that description for you." },
  { id: 'work_add_another', section: 'system', field: 'system', question: "Do you want to add another job? (yes/no)" },

  // Skills
  { id: 'skills_intro', section: 'system', field: 'system', question: "OK. Let's move on." },
  { id: 'skills_list', section: 'skills', field: 'skills', question: "What are some of your key skills? You can list several, separated by commas (e.g., Forklift Operation, Customer Service, Welding)." },

  // Education
  { id: 'education_intro', section: 'system', field: 'system', question: "Let's add any education or training you have. We'll start with the most recent." },
  { id: 'edu_degree', section: 'education', field: 'degree', question: "What was the degree, certificate, or program?" },
  { id: 'edu_school', section: 'education', field: 'school', question: "What was the name of the school or institution?" },
  { id: 'edu_year', section: 'education', field: 'year', question: "What year did you complete it?" },
  { id: 'edu_add_another', section: 'system', field: 'system', question: "Do you want to add another education entry? (yes/no)" },

  // Languages
  { id: 'languages_intro', section: 'system', field: 'system', question: "Almost done!" },
  { id: 'languages_list', section: 'languages', field: 'languages', question: "What languages do you speak? If more than one, you can separate them with commas." },

  // End
  { id: 'end', section: 'system', field: 'system', question: "That's everything I need! Your resume is ready. You can review it on the right and click 'Download PDF' when you're happy with it." },
];

export const getStepById = (id: string) => conversationFlow.find(step => step.id === id);
export const getStepIndexById = (id: string) => {
    const index = conversationFlow.findIndex(step => step.id === id);
    if (index === -1) {
        console.error(`Conversation step with id "${id}" not found.`);
        return 0; // Fallback to start
    }
    return index;
};
