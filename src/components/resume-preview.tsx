"use client";

import type { ResumeData } from '@/lib/types';
import { User, Briefcase, Star, GraduationCap, Languages, Mail, Phone, MapPin } from 'lucide-react';

interface ResumePreviewProps {
  resumeData: ResumeData;
}

const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <section className="mb-6">
    <div className="flex items-center mb-2 border-b border-primary/20 pb-1">
      {icon}
      <h2 className="text-lg font-bold tracking-wide uppercase ml-2 text-primary">{title}</h2>
    </div>
    <div className="text-sm">
        {children}
    </div>
  </section>
);

const InfoLine: React.FC<{ icon: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => {
    if (!children) return null;
    return (
        <div className="flex items-center text-xs text-foreground/80">
            {icon}
            <span className="ml-2">{children}</span>
        </div>
    );
};

export default function ResumePreview({ resumeData }: ResumePreviewProps) {
  const { personalInfo, workExperience, skills, education, languages } = resumeData;

  const hasContent = (section: any[] | undefined) => section && section.length > 0;

  return (
    <div className="resume-preview p-2 md:p-4 rounded-lg print:p-0">
      <div className="resume-page aspect-[8.5/11] w-full bg-card text-card-foreground shadow-2xl mx-auto p-8 lg:p-10 overflow-auto origin-top print:shadow-none print:rounded-none">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            {personalInfo.name || 'Your Name'}
          </h1>
          <div className="flex justify-center items-center flex-wrap gap-x-4 gap-y-1 mt-2">
             <InfoLine icon={<Mail className="w-3.5 h-3.5"/>}>{personalInfo.email || 'your.email@example.com'}</InfoLine>
             <InfoLine icon={<Phone className="w-3.5 h-3.5"/>}>{personalInfo.phone || '(555) 123-4567'}</InfoLine>
             <InfoLine icon={<MapPin className="w-3.5 h-3.5"/>}>{personalInfo.address || 'City, State'}</InfoLine>
          </div>
        </header>

        <main className="space-y-6">
          {hasContent(workExperience) && (
            <Section icon={<Briefcase className="w-5 h-5 text-primary" />} title="Work Experience">
              {workExperience.map((exp, index) => (
                <div key={index} className="mb-4 last:mb-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-base font-semibold">{exp.jobTitle || 'Job Title'}</h3>
                    <p className="text-xs text-muted-foreground">{exp.date || 'Start - End Date'}</p>
                  </div>
                  <h4 className="text-sm font-medium text-primary/90">{exp.company || 'Company Name'}</h4>
                  <p className="mt-1 text-sm text-foreground/90 whitespace-pre-wrap">
                    {exp.polishedDescription || exp.description || 'Job description details will appear here...'}
                  </p>
                </div>
              ))}
            </Section>
          )}

          {hasContent(skills) && (
            <Section icon={<Star className="w-5 h-5 text-primary" />} title="Skills">
              <p className="text-sm">
                {skills.join(' · ')}
              </p>
            </Section>
          )}

          {hasContent(education) && (
            <Section icon={<GraduationCap className="w-5 h-5 text-primary" />} title="Education">
              {education.map((edu, index) => (
                 <div key={index} className="mb-2 last:mb-0">
                    <div className="flex justify-between items-baseline">
                       <h3 className="text-base font-semibold">{edu.degree || 'Degree/Certificate'}</h3>
                       <p className="text-xs text-muted-foreground">{edu.year || 'Year'}</p>
                    </div>
                     <h4 className="text-sm font-medium text-primary/90">{edu.school || 'School/Institution'}</h4>
                </div>
              ))}
            </Section>
          )}
          
          {hasContent(languages) && (
            <Section icon={<Languages className="w-5 h-5 text-primary" />} title="Languages">
                <p className="text-sm">{languages.join(', ')}</p>
            </Section>
          )}
        </main>
      </div>
    </div>
  );
}
