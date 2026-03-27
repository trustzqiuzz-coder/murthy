'use client';

import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { CourseCard } from '@/components/CourseCard';
import { GPABadge } from '@/components/GPABadge';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import { Course, calculateGPA, calculateCGPA, getLevelGPAs, groupCoursesByLevel, preprocessStudentData } from '@/lib/gpa';
// Icon imports removed - using text alternatives

export default function DashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [gpa, setGPA] = useState(0);
  const [cgpa, setCGPA] = useState(0);
  const [levelGPAs, setLevelGPAs] = useState<Array<{ level: string; gpa: number; courses: Course[] }>>([]);
  const [pageLoading, setPageLoading] = useState(true);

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
      setGPA(calculateGPA(coursesData));
      setCGPA(calculateCGPA(coursesData));
      setLevelGPAs(getLevelGPAs(coursesData));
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

  if (!loading && !user) {
    return null;
  }

  const studentData =
    userProfile && courses.length > 0
      ? preprocessStudentData(
          userProfile.name,
          userProfile.level,
          userProfile.department,
          courses
        )
      : null;

  const handleAnalysis = () => {
    if (!studentData) return;
    sessionStorage.setItem('studentData', JSON.stringify(studentData));
    sessionStorage.setItem('analysisType', 'analysis');
    router.push('/results');
  };

  const handleReadingPlan = () => {
    if (!studentData) return;
    sessionStorage.setItem('studentData', JSON.stringify(studentData));
    sessionStorage.setItem('analysisType', 'plan');
    router.push('/results');
  };

  const handleGPAImprovement = () => {
    if (!studentData) return;
    sessionStorage.setItem('studentData', JSON.stringify(studentData));
    sessionStorage.setItem('analysisType', 'gpa');
    router.push('/results');
  };

  return (
    <>
      <Navbar title="Dashboard" />
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8 animate-fadeIn">
            <h2 className="text-4xl font-bold text-text-primary mb-2">
              Welcome back, {userProfile?.name || 'Student'}! 👋
            </h2>
            <p className="text-text-secondary">
              {userProfile?.department || 'Department'} • Level {userProfile?.level || 'N/A'}
            </p>
          </div>

          {courses.length === 0 ? (
            // Empty State
            <div className="card text-center py-16">
              <div className="inline-block p-4 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl mb-4">
                <span className="text-4xl">➕</span>
              </div>
              <h3 className="text-2xl font-bold text-text-primary mb-2">No courses yet</h3>
              <p className="text-text-secondary mb-6 max-w-md mx-auto">
                Add your courses to get started with AI-powered academic insights and analysis.
              </p>
              <button
                onClick={() => router.push('/courses')}
                className="btn-primary inline-flex items-center gap-2"
              >
                ➕ Add Your First Course
              </button>
            </div>
          ) : (
            <>
              {/* Stats & GPA Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* CGPA Card */}
                <div className="card flex flex-col items-center justify-center py-8 text-center">
                  <p className="text-text-secondary text-sm mb-3 font-medium uppercase tracking-wide">CGPA</p>
                  <GPABadge gpa={cgpa} size="md" />
                  <p className="text-text-secondary text-xs mt-3">/5.0</p>
                </div>

                {/* Total Courses */}
                <div className="stat-card hover:shadow-md transition">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center mb-3">
                    <span className="text-xl">📚</span>
                  </div>
                  <p className="text-text-secondary text-sm mb-1">Total Courses</p>
                  <p className="text-3xl font-bold text-text-primary">{courses.length}</p>
                </div>

                {/* Strong Courses */}
                <div className="stat-card hover:shadow-md transition">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-50 rounded-lg flex items-center justify-center mb-3">
                    <span className="text-xl">✨</span>
                  </div>
                  <p className="text-text-secondary text-sm mb-1">Strong</p>
                  <p className="text-3xl font-bold text-status-strong">{studentData?.strongCourses.length || 0}</p>
                </div>

                {/* Area for Improvement */}
                <div className="stat-card hover:shadow-md transition">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg flex items-center justify-center mb-3">
                    <span className="text-xl">⚡</span>
                  </div>
                  <p className="text-text-secondary text-sm mb-1">Needs Attention</p>
                  <p className="text-3xl font-bold text-status-weak">{studentData?.weakCourses.length || 0}</p>
                </div>
              </div>

              {/* Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <button
                  onClick={handleAnalysis}
                  className="card group hover:shadow-lg hover:scale-105 transition-all p-6 text-left"
                >
                  <div className="p-3 bg-gradient-to-br from-accent/10 to-primary/10 rounded-lg group-hover:from-accent/20 group-hover:to-primary/20 transition-colors inline-block mb-4">
                    <span className="text-2xl">🔍</span>
                  </div>
                  <h3 className="font-bold text-text-primary text-lg mb-2">Analyze Performance</h3>
                  <p className="text-text-secondary text-sm mb-4">Get detailed insights about your academic performance</p>
                  <div className="flex items-center text-primary font-medium text-sm group-hover:gap-2 transition-all">
                    View Analysis →
                  </div>
                </button>

                <button
                  onClick={handleReadingPlan}
                  className="card group hover:shadow-lg hover:scale-105 transition-all p-6 text-left"
                >
                  <div className="p-3 bg-gradient-to-br from-accent/10 to-primary/10 rounded-lg group-hover:from-accent/20 group-hover:to-primary/20 transition-colors inline-block mb-4">
                    <span className="text-2xl">📅</span>
                  </div>
                  <h3 className="font-bold text-text-primary text-lg mb-2">Reading Plan</h3>
                  <p className="text-text-secondary text-sm mb-4">AI-generated personalized study guide</p>
                  <div className="flex items-center text-primary font-medium text-sm group-hover:gap-2 transition-all">
                    Generate Plan →
                  </div>
                </button>

                <button
                  onClick={handleGPAImprovement}
                  className="card group hover:shadow-lg hover:scale-105 transition-all p-6 text-left"
                >
                  <div className="p-3 bg-gradient-to-br from-accent/10 to-primary/10 rounded-lg group-hover:from-accent/20 group-hover:to-primary/20 transition-colors inline-block mb-4">
                    <span className="text-2xl">📈</span>
                  </div>
                  <h3 className="font-bold text-text-primary text-lg mb-2">GPA Improvement</h3>
                  <p className="text-text-secondary text-sm mb-4">Unlock strategies to boost your GPA</p>
                  <div className="flex items-center text-primary font-medium text-sm group-hover:gap-2 transition-all">
                    Get Strategy →
                  </div>
                </button>
              </div>

              {/* Courses by Level */}
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-text-primary">Your Courses by Level</h3>
                </div>

                {levelGPAs.length > 0 ? (
                  <div className="space-y-8">
                    {levelGPAs.map((levelData) => (
                      <div key={levelData.level} className="mb-8">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-4">
                            <h4 className="text-xl font-bold text-text-primary">Level {levelData.level}</h4>
                            <div className="px-4 py-2 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
                              <p className="text-sm text-text-secondary font-medium">GPA: <span className="font-bold text-primary">{levelData.gpa.toFixed(2)}</span></p>
                            </div>
                          </div>
                          <span className="text-sm text-text-secondary">{levelData.courses.length} courses</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {levelData.courses.map((course) => (
                            <CourseCard key={course.id} course={course} compact={true} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-text-secondary">No courses added yet.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
