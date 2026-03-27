'use client';

import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { AnalysisCard } from '@/components/AnalysisCard';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import { Course, preprocessStudentData, StudentData } from '@/lib/gpa';
// Icon imports removed - using text alternatives
import { cleanMarkdown } from '@/lib/markdown-utils';

interface AnalysisResult {
  performanceSummary: string;
  strengths: string;
  weakAreas: string;
  recommendations: string;
  readingPlan: string;
}

export default function ResultsPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisType, setAnalysisType] = useState<string>('analysis');

  const generateAnalysis = useCallback(async (type: string, studentData: StudentData) => {
    setAnalyzing(true);
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: type === 'gpa' ? 'gpa' : type === 'plan' ? 'plan' : 'analysis',
          studentData,
          targetGpa: 4.0,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate analysis');
      }

      const data = await response.json();
      const parsedAnalysis = parseAnalysisResponse(data.response, type);
      setAnalysis(parsedAnalysis);
    } catch (error) {
      console.error('Error generating analysis:', error);
      setAnalysis({
        performanceSummary: 'Error generating analysis',
        strengths: '',
        weakAreas: '',
        recommendations: '',
        readingPlan: '',
      });
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const fetchCoursesAndAnalyze = useCallback(async (type: string) => {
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

      if (userProfile) {
        const studentData = preprocessStudentData(
          userProfile.name,
          userProfile.level,
          userProfile.department,
          coursesData
        );
        await generateAnalysis(type, studentData);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setPageLoading(false);
    }
  }, [user, userProfile, generateAnalysis]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (user && userProfile) {
      const storedType = sessionStorage.getItem('analysisType') || 'analysis';
      setAnalysisType(storedType);
      fetchCoursesAndAnalyze(storedType);
    }
  }, [user, loading, userProfile, router, fetchCoursesAndAnalyze]);

  const parseAnalysisResponse = (response: string, type: string): AnalysisResult => {
    // Improved parsing that handles various markdown formats
    const lines = response.split('\n');
    
    let currentSection = 'general';
    let sections: Record<string, string[]> = {
      performanceSummary: [],
      strengths: [],
      weakAreas: [],
      recommendations: [],
      readingPlan: [],
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // Detect section headers (with various patterns)
      const headerPatterns = [
        /^(?:\d+\.?\s+)?(?:###?\s+)?(?:\*\*)?(?:Performance|Summary)/i,
        /^(?:\d+\.?\s+)?(?:###?\s+)?(?:\*\*)?Strength/i,
        /^(?:\d+\.?\s+)?(?:###?\s+)?(?:\*\*)?(?:Weak|Area)/i,
        /^(?:\d+\.?\s+)?(?:###?\s+)?(?:\*\*)?Recommendation/i,
        /^(?:\d+\.?\s+)?(?:###?\s+)?(?:\*\*)?(?:Reading|Study|Plan|Timetable|Day\s+\d)/i,
      ];

      let foundSection = false;
      if (headerPatterns[0].test(trimmed)) {
        currentSection = 'performanceSummary';
        foundSection = true;
      } else if (headerPatterns[1].test(trimmed)) {
        currentSection = 'strengths';
        foundSection = true;
      } else if (headerPatterns[2].test(trimmed)) {
        currentSection = 'weakAreas';
        foundSection = true;
      } else if (headerPatterns[3].test(trimmed)) {
        currentSection = 'recommendations';
        foundSection = true;
      } else if (headerPatterns[4].test(trimmed)) {
        currentSection = 'readingPlan';
        foundSection = true;
      }

      // Skip the header line itself
      if (foundSection) continue;

      // Add cleaned content to current section
      const cleaned = cleanMarkdown(trimmed);
      if (cleaned && currentSection in sections) {
        sections[currentSection as keyof typeof sections].push(cleaned);
      }
    }

    // Join sections and clean up
    const result: AnalysisResult = {
      performanceSummary: sections.performanceSummary.join('\n') || response,
      strengths: sections.strengths.join('\n'),
      weakAreas: sections.weakAreas.join('\n'),
      recommendations: sections.recommendations.join('\n'),
      readingPlan: sections.readingPlan.join('\n'),
    };

    return result;
  };

  const handleRegenerate = () => {
    if (userProfile) {
      const studentData = preprocessStudentData(
        userProfile.name,
        userProfile.level,
        userProfile.department,
        courses
      );
      generateAnalysis(analysisType, studentData);
    }
  };

  const handleOpenChat = () => {
    sessionStorage.setItem('studentData', JSON.stringify(preprocessStudentData(
      userProfile!.name,
      userProfile!.level,
      userProfile!.department,
      courses
    )));
    router.push('/chat');
  };

  if (!loading && !user) {
    return null;
  }

  const typeLabel = {
    'analysis': 'Performance Analysis',
    'plan': '7-Day Reading Plan',
    'gpa': 'GPA Improvement Plan',
  }[analysisType] || 'Analysis';

  const typeIcon = {
    'analysis': '📊',
    'plan': '📅',
    'gpa': '📈',
  }[analysisType] || '📋';

  const typeDescription = {
    'analysis': 'A comprehensive analysis of your academic performance with actionable insights',
    'plan': 'Your personalized 7-day study schedule to maximize learning',
    'gpa': 'Strategic recommendations to improve your GPA',
  }[analysisType] || 'Your analysis results';

  return (
    <>
      <Navbar title="Results" />
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8 animate-fadeIn">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-4xl">{typeIcon}</span>
              <h2 className="text-4xl font-bold text-text-primary">{typeLabel}</h2>
            </div>
            <p className="text-text-secondary">{typeDescription}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <button
              onClick={handleRegenerate}
              disabled={analyzing}
              className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              🔄 {analyzing ? 'Regenerating...' : 'Regenerate'}
            </button>
            <button
              onClick={handleOpenChat}
              className="btn-secondary inline-flex items-center justify-center gap-2"
            >
              💬 Ask AI About This
            </button>
          </div>

          {/* Analysis Content */}
          {analysis ? (
            <div className="space-y-4">
              {analysis.performanceSummary && (
                <AnalysisCard
                  title="Performance Summary"
                  content={analysis.performanceSummary}
                />
              )}
              {analysis.strengths && (
                <AnalysisCard title="Your Strengths" content={analysis.strengths} />
              )}
              {analysis.weakAreas && (
                <AnalysisCard title="Areas to Improve" content={analysis.weakAreas} />
              )}
              {analysis.recommendations && (
                <AnalysisCard
                  title="Recommendations"
                  content={analysis.recommendations}
                />
              )}
              {analysis.readingPlan && (
                <AnalysisCard
                  title="Study Plan"
                  content={analysis.readingPlan}
                />
              )}
            </div>
          ) : analyzing ? (
            <div className="card text-center py-16">
              <div className="inline-block text-6xl animate-spin">⏳</div>
              <p className="text-text-secondary mt-4 font-medium">Analyzing your academic performance...</p>
              <p className="text-text-secondary text-sm mt-2">This may take a few moments</p>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

