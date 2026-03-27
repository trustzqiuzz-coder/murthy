'use client';

import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { ChatBubble } from '@/components/ChatBubble';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import { Course, preprocessStudentData } from '@/lib/gpa';
// Icon imports removed - using text alternatives

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

export default function ChatPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [pageLoading, setPageLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchCourses = useCallback(async () => {
    if (!user) return;
    try {
      const coursesCollectionRef = collection(db, 'users', user.uid, 'courses');
      const q = query(coursesCollectionRef);
      const snapshot = await getDocs(q);
      const coursesData: Course[] = [];

      snapshot.forEach((doc) => {
        coursesData.push({
          id: doc.id,
          ...doc.data(),
        } as Course);
      });

      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setPageLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchCourses();
    }
  }, [user, loading, router, fetchCourses]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !userProfile) return;

    const userMessage = input;
    setInput('');

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
    };
    setMessages((prev) => [...prev, userMsg]);

    setSending(true);

    try {
      if (!userProfile) {
        throw new Error('User profile not loaded');
      }

      const studentData = preprocessStudentData(
        userProfile.name,
        userProfile.level,
        userProfile.department,
        courses
      );

      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'chat',
          studentData,
          message: userMessage,
          chatHistory: messages.map((m) => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      if (!data.response) {
        throw new Error('No response from AI');
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: data.response,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: 'Sorry, I could not process your message. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  };

  if (!loading && !user) {
    return null;
  }

  return (
    <>
      <Navbar title="Chat" />
      <div className="min-h-screen bg-background flex flex-col">
        <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col overflow-hidden">
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="inline-block p-4 bg-gradient-to-r from-accent/10 to-primary/10 rounded-2xl mb-4">
                  <span className="text-4xl">💬</span>
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">Chat with Your AI Advisor</h2>
                <p className="text-text-secondary max-w-md">
                  Ask me anything about your courses, grades, study strategies, or academic planning. I&apos;m here to help you succeed.
                </p>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <ChatBubble key={msg.id} role={msg.role} content={msg.content} />
                ))}
                {sending && <ChatBubble role="ai" content="" isLoading={true} />}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t border-neutral-200 bg-card-bg p-4 sm:p-6">
            {!userProfile ? (
              <div className="text-center text-text-secondary text-sm py-2">
                Loading your profile...
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me about your studies, grades, or study strategies..."
                  disabled={sending}
                  className="input-base flex-1 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sending}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <span>📤</span>
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
