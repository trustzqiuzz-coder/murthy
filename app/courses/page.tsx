'use client';

import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { CourseCard } from '@/components/CourseCard';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { Course } from '@/lib/gpa';

export default function CoursesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    score: '',
    units: '',
    level: '100',
  });
  const [submitting, setSubmitting] = useState(false);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    try {
      const courseData = {
        code: formData.code,
        score: parseFloat(formData.score),
        units: parseFloat(formData.units),
        level: formData.level,
        createdAt: new Date().toISOString(),
      };

      if (editingCourse) {
        const courseRef = doc(db, 'users', user.uid, 'courses', editingCourse.id);
        await updateDoc(courseRef, courseData);
      } else {
        await addDoc(collection(db, 'users', user.uid, 'courses'), courseData);
      }

      setFormData({ code: '', score: '', units: '', level: '100' });
      setEditingCourse(null);
      setShowForm(false);
      await fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      code: course.code,
      score: course.score.toString(),
      units: course.units.toString(),
      level: course.level,
    });
    setShowForm(true);
  };

  const handleDelete = async (courseId: string) => {
    if (!user) return;
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      const courseRef = doc(db, 'users', user.uid, 'courses', courseId);
      await deleteDoc(courseRef);
      await fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCourse(null);
    setFormData({ code: '', score: '', units: '', level: '100' });
  };

  if (!loading && !user) {
    return null;
  }

  return (
    <>
      <Navbar title="Courses" />
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-4xl font-bold text-text-primary mb-2">Manage Courses</h2>
              <p className="text-text-secondary">{courses.length} course{courses.length !== 1 ? 's' : ''} added</p>
            </div>
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary inline-flex items-center gap-2"
              >
                ➕ Add Course
              </button>
            )}
          </div>

          {/* Form */}
          {showForm && (
            <div className="card mb-8 animate-fadeIn">
              <div className="flex justify-between items-center mb-6 pb-6 border-b border-neutral-200">
                <h3 className="text-2xl font-bold text-text-primary">
                  {editingCourse ? 'Edit Course' : 'Add New Course'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Course Code
                    </label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      placeholder="e.g., CS101"
                      required
                      className="input-base w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Level
                    </label>
                    <select
                      name="level"
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="input-base w-full"
                    >
                      <option value="100">100</option>
                      <option value="200">200</option>
                      <option value="300">300</option>
                      <option value="400">400</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Score (0-100)
                    </label>
                    <input
                      type="number"
                      name="score"
                      value={formData.score}
                      onChange={handleInputChange}
                      min="0"
                      max="100"
                      step="0.5"
                      required
                      className="input-base w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Credit Units
                    </label>
                    <input
                      type="number"
                      name="units"
                      value={formData.units}
                      onChange={handleInputChange}
                      min="1"
                      step="0.5"
                      required
                      className="input-base w-full"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : editingCourse ? 'Update Course' : 'Add Course'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Courses Grid */}
          {courses.length === 0 ? (
            <div className="card text-center py-16 animate-fadeIn">
              <div className="inline-block p-4 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl mb-4">
                <span className="text-5xl">➕</span>
              </div>
              <h3 className="text-2xl font-bold text-text-primary mb-2">No courses yet</h3>
              <p className="text-text-secondary mb-6 max-w-md mx-auto">
                Start adding your courses to get detailed insights and AI-powered academic guidance.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary inline-flex items-center gap-2"
              >
                ➕ Add Your First Course
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
