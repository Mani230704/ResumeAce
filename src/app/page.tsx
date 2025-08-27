"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ResumeData, Message, WorkExperience, Education } from '@/lib/types';
import { conversationFlow, getStepById, getStepIndexById } from '@/lib/conversation';
import { getFollowUpQuestion, getPolishedDescription } from '@/app/actions';
import ChatInterface from '@/components/chat-interface';
import ResumePreview from '@/components/resume-preview';
import { useSpeech } from '@/hooks/use-speech';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';

const initialResumeData: ResumeData = {
  personalInfo: { name: '', email: '', phone: '', address: '' },
  workExperience: [],
  skills: [],
  education: [],
  languages: [],
};

type ConversationStatus = 
  | 'CONVERSING'
  | 'DETAILING_DESCRIPTION'
  | 'AWAITING_WORK_CONFIRM'
  | 'AWAITING_EDU_CONFIRM'
  | 'FINISHED';

export default function Home() {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [status, setStatus] = useState<ConversationStatus>('CONVERSING');

  // Pointers for current array entries being edited
  const [currentWorkExperienceIndex, setCurrentWorkExperienceIndex] = useState<number | null>(null);
  const [currentEducationIndex, setCurrentEducationIndex] = useState<number | null>(null);
  
  const { speak, transcript, isListening, startListening, stopListening, isSpeaking } = useSpeech();

  const addMessage = useCallback((sender: 'user' | 'ai' | 'system', text: string) => {
    setMessages(prev => [...prev, { sender, text }]);
    if (sender === 'ai') {
      speak(text);
    }
  }, [speak]);

  useEffect(() => {
    addMessage('ai', conversationFlow[0].question);
  }, [addMessage]);
  
  const nextStep = useCallback((stepIndex?: number) => {
    const newIndex = stepIndex !== undefined ? stepIndex : currentStepIndex + 1;
    
    if (newIndex < conversationFlow.length) {
      setCurrentStepIndex(newIndex);
      const nextQuestion = conversationFlow[newIndex].question;
      if(nextQuestion) addMessage('ai', nextQuestion);

      const nextStepId = conversationFlow[newIndex].id;
      if (nextStepId === 'work_add_another') setStatus('AWAITING_WORK_CONFIRM');
      if (nextStepId === 'edu_add_another') setStatus('AWAITING_EDU_CONFIRM');
      if (nextStepId === 'end') setStatus('FINISHED');

    } else {
      setStatus('FINISHED');
    }
  }, [currentStepIndex, addMessage]);

  const handleUserInput = useCallback(async (text: string) => {
    if (!text.trim()) return;
    addMessage('user', text);
    setIsAiThinking(true);

    try {
      if (status === 'AWAITING_WORK_CONFIRM') {
        if (text.toLowerCase().includes('yes')) {
          setCurrentWorkExperienceIndex(null);
          nextStep(getStepIndexById('work_jobTitle'));
        } else {
          nextStep(getStepIndexById('skills_intro'));
        }
        setStatus('CONVERSING');
        return;
      }
      
      if (status === 'AWAITING_EDU_CONFIRM') {
        if (text.toLowerCase().includes('yes')) {
          setCurrentEducationIndex(null);
          nextStep(getStepIndexById('edu_degree'));
        } else {
          nextStep(getStepIndexById('languages_intro'));
        }
        setStatus('CONVERSING');
        return;
      }

      if (status === 'DETAILING_DESCRIPTION' && currentWorkExperienceIndex !== null) {
        // Append details to the current work experience description
        const newDescription = resumeData.workExperience[currentWorkExperienceIndex].description + '\n- ' + text;
        updateWorkExperience(currentWorkExperienceIndex, 'description', newDescription);
        
        const currentQuestion = messages.filter(m => m.sender === 'ai').slice(-1)[0]?.text || '';
        const jobTitle = resumeData.workExperience[currentWorkExperienceIndex]?.jobTitle;

        const { followUpQuestion } = await getFollowUpQuestion({ userInput: text, currentQuestion, jobTitle });

        if (followUpQuestion.toLowerCase().includes('done')) {
          addMessage('system', 'Polishing description...');
          const finalDescription = resumeData.workExperience[currentWorkExperienceIndex].description;
          const { polishedDescription } = await getPolishedDescription({ description: finalDescription });
          updateWorkExperience(currentWorkExperienceIndex, 'polishedDescription', polishedDescription);
          
          setStatus('AWAITING_WORK_CONFIRM');
          nextStep(getStepIndexById('work_done'));
        } else {
          addMessage('ai', followUpQuestion);
        }
        return;
      }

      // Default CONVERSING status
      const currentStep = conversationFlow[currentStepIndex];

      if (currentStep.section !== 'system') {
        const { section, field } = currentStep;
        
        if (section === 'personalInfo') {
          setResumeData(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: text } }));
        } else if (section === 'skills' || section === 'languages') {
          const items = text.split(',').map(s => s.trim()).filter(Boolean);
          setResumeData(prev => ({ ...prev, [section]: [...(prev as any)[section], ...items] }));
        } else if (section === 'workExperience') {
            let currentIndex = currentWorkExperienceIndex;
            if (currentIndex === null) {
              const newIndex = resumeData.workExperience.length;
              const newWorkExperience: WorkExperience = { jobTitle: '', company: '', date: '', description: '' };
              setResumeData(prev => ({ ...prev, workExperience: [...prev.workExperience, newWorkExperience] }));
              setCurrentWorkExperienceIndex(newIndex);
              currentIndex = newIndex;
            }
            updateWorkExperience(currentIndex, field as keyof WorkExperience, text);
        } else if (section === 'education') {
            let currentIndex = currentEducationIndex;
            if(currentIndex === null) {
              const newIndex = resumeData.education.length;
              const newEducation: Education = { degree: '', school: '', year: '' };
              setResumeData(prev => ({ ...prev, education: [...prev.education, newEducation] }));
              setCurrentEducationIndex(newIndex);
              currentIndex = newIndex;
            }
            updateEducation(currentIndex, field as keyof Education, text);
        }
      }

      if (currentStep.id === 'work_description_intro' && currentWorkExperienceIndex !== null) {
        setStatus('DETAILING_DESCRIPTION');
        const { followUpQuestion } = await getFollowUpQuestion({ userInput: text, currentQuestion: currentStep.question, jobTitle: resumeData.workExperience[currentWorkExperienceIndex].jobTitle });

        if (followUpQuestion.toLowerCase().includes('done')) {
           // AI decided one sentence was enough
           addMessage('system', 'Polishing description...');
           const finalDescription = resumeData.workExperience[currentWorkExperienceIndex].description;
           const { polishedDescription } = await getPolishedDescription({ description: finalDescription });
           updateWorkExperience(currentWorkExperienceIndex, 'polishedDescription', polishedDescription);
           setStatus('AWAITING_WORK_CONFIRM');
           nextStep(getStepIndexById('work_done'));
        } else {
           addMessage('ai', followUpQuestion);
        }
      } else {
        nextStep();
      }

    } catch (error) {
        console.error("AI interaction failed:", error);
        addMessage('system', "Sorry, I had trouble processing that. Let's try moving on.");
        nextStep();
    } finally {
        setIsAiThinking(false);
    }
  }, [status, currentStepIndex, resumeData, currentWorkExperienceIndex, currentEducationIndex, addMessage, nextStep, messages]);
  
  const updateWorkExperience = (index: number, field: keyof WorkExperience, value: string) => {
    setResumeData(prev => {
        const updatedExperience = [...prev.workExperience];
        updatedExperience[index] = { ...updatedExperience[index], [field]: value };
        return { ...prev, workExperience: updatedExperience };
    });
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    setResumeData(prev => {
        const updatedEducation = [...prev.education];
        updatedEducation[index] = { ...updatedEducation[index], [field]: value };
        return { ...prev, education: updatedEducation };
    });
  };

  const handleSend = (inputValue: string) => {
    if(isListening) {
      stopListening();
    }
    handleUserInput(inputValue);
  };
  
  useEffect(() => {
    if (!isListening && transcript) {
      handleUserInput(transcript);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening, transcript]); // handleUserInput is intentionally omitted to prevent re-triggering on its change


  return (
    <main className="min-h-screen bg-background dark:bg-background p-4 sm:p-6 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        <div className="flex flex-col gap-4 print:hidden">
            <header className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-primary">ResumeAce</h1>
                <Button variant="outline" onClick={() => window.print()} className="print:hidden">
                    <Printer className="mr-2 h-4 w-4" />
                    Download PDF
                </Button>
            </header>
            <ChatInterface
              messages={messages}
              onSend={handleSend}
              isAiThinking={isAiThinking}
              isListening={isListening}
              isSpeaking={isSpeaking}
              startListening={startListening}
              stopListening={stopListening}
              isFinished={status === 'FINISHED'}
            />
        </div>
        <div className="lg:mt-16">
          <ResumePreview resumeData={resumeData} />
        </div>
      </div>
    </main>
  );
}
