"use client";

import { useState, useRef, useEffect } from 'react';
import { Bot, User, Mic, Send, Headphones } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Logo } from '@/components/icons/logo';

interface ChatInterfaceProps {
  messages: Message[];
  onSend: (message: string) => void;
  isAiThinking: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  startListening: () => void;
  stopListening: () => void;
  isFinished: boolean;
}

export default function ChatInterface({
  messages,
  onSend,
  isAiThinking,
  isListening,
  isSpeaking,
  startListening,
  stopListening,
  isFinished,
}: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollViewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (scrollViewport) {
        scrollViewport.scrollTop = scrollViewport.scrollHeight;
      }
    }
  }, [messages]);
  
  const handleSendClick = () => {
    if (inputValue.trim()) {
      onSend(inputValue);
      setInputValue('');
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const isDisabled = isAiThinking || isFinished;

  return (
    <div className="flex flex-col h-[80vh] bg-card dark:bg-card rounded-lg border shadow-lg overflow-hidden">
      <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  'flex items-start gap-3',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.sender === 'ai' && (
                  <Avatar className="w-8 h-8">
                    <div className="flex items-center justify-center w-full h-full rounded-full bg-primary text-primary-foreground">
                        <Logo className="w-5 h-5" />
                    </div>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-sm rounded-lg px-4 py-2 shadow-sm',
                     message.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground dark:bg-secondary'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                </div>
                {message.sender === 'user' && (
                  <Avatar className="w-8 h-8">
                     <AvatarFallback><User/></AvatarFallback>
                  </Avatar>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {isAiThinking && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-start gap-3 justify-start"
            >
              <Avatar className="w-8 h-8">
                 <div className="flex items-center justify-center w-full h-full rounded-full bg-primary text-primary-foreground">
                    <Logo className="w-5 h-5" />
                </div>
              </Avatar>
              <div className="bg-secondary dark:bg-secondary text-secondary-foreground rounded-lg px-4 py-2">
                <div className="flex items-center space-x-1">
                  <span className="typing-dot animate-bounce">.</span>
                  <span className="typing-dot animate-bounce delay-150">.</span>
                  <span className="typing-dot animate-bounce delay-300">.</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-card dark:bg-card">
        <div className="relative flex items-center gap-2">
          <Input
            type="text"
            placeholder={
              isListening ? "Listening..."
              : isDisabled ? "Conversation finished."
              : "Type your answer or use the mic"
            }
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendClick()}
            disabled={isDisabled}
            className="flex-grow"
          />
          <Button
            size="icon"
            onClick={handleMicClick}
            variant={isListening ? 'destructive' : 'outline'}
            disabled={isDisabled}
            aria-label="Use microphone"
          >
            <Mic className="h-5 w-5" />
          </Button>
          <Button size="icon" onClick={handleSendClick} disabled={isDisabled || !inputValue.trim()} aria-label="Send message">
            <Send className="h-5 w-5" />
          </Button>
           {isSpeaking && <Headphones className="h-5 w-5 text-primary animate-pulse absolute -top-8 right-0" />}
        </div>
      </div>
      <style jsx>{`
        .typing-dot {
          animation-duration: 1.2s;
          animation-iteration-count: infinite;
        }
      `}</style>
    </div>
  );
}
