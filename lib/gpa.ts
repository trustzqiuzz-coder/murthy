export interface Course {
  id: string;
  code: string;
  score: number;
  units: number;
  level: string; // e.g., "100", "200", "300", "400"
  createdAt: string;
}

export interface LevelGPA {
  level: string;
  gpa: number;
  courses: Course[];
}

export interface StudentData {
  name: string;
  level: string;
  department: string;
  courses: Course[];
  gpa: number;
  cgpa: number; // Cumulative GPA across all levels
  levelGPAs: LevelGPA[];
  weakCourses: string[];
  strongCourses: string[];
  averageCourses: string[];
}

// Grade point scale: 70+ = 5.0, 60–69 = 4.0, 50–59 = 3.0, 45–49 = 2.0, 40–44 = 1.0, below 40 = 0.0
export function scoreToGradePoint(score: number): number {
  if (score >= 70) return 5.0;
  if (score >= 60) return 4.0;
  if (score >= 50) return 3.0;
  if (score >= 45) return 2.0;
  if (score >= 40) return 1.0;
  return 0.0;
}

/**
 * Group courses by level
 */
export function groupCoursesByLevel(courses: Course[]): Record<string, Course[]> {
  const grouped: Record<string, Course[]> = {};
  
  for (const course of courses) {
    if (!grouped[course.level]) {
      grouped[course.level] = [];
    }
    grouped[course.level].push(course);
  }
  
  return grouped;
}

/**
 * Calculate GPA for a specific level
 */
export function calculateLevelGPA(courses: Course[]): number {
  if (courses.length === 0) return 0;

  let totalWeightedPoints = 0;
  let totalUnits = 0;

  for (const course of courses) {
    const gradePoint = scoreToGradePoint(course.score);
    totalWeightedPoints += gradePoint * course.units;
    totalUnits += course.units;
  }

  if (totalUnits === 0) return 0;
  return parseFloat((totalWeightedPoints / totalUnits).toFixed(2));
}

/**
 * Calculate overall CGPA (average across all levels)
 */
export function calculateCGPA(courses: Course[]): number {
  if (courses.length === 0) return 0;
  
  const grouped = groupCoursesByLevel(courses);
  const levels = Object.keys(grouped).sort();
  
  let totalCGPA = 0;
  for (const level of levels) {
    const levelGPA = calculateLevelGPA(grouped[level]);
    totalCGPA += levelGPA;
  }
  
  return parseFloat((totalCGPA / levels.length).toFixed(2));
}

/**
 * Get GPA data for all levels
 */
export function getLevelGPAs(courses: Course[]): LevelGPA[] {
  const grouped = groupCoursesByLevel(courses);
  const levels = Object.keys(grouped).sort();
  
  return levels.map((level) => ({
    level,
    gpa: calculateLevelGPA(grouped[level]),
    courses: grouped[level],
  }));
}

/**
 * Calculate overall GPA (for backward compatibility - same as calculateLevelGPA for all courses)
 */
export function calculateGPA(courses: Course[]): number {
  if (courses.length === 0) return 0;

  let totalWeightedPoints = 0;
  let totalUnits = 0;

  for (const course of courses) {
    const gradePoint = scoreToGradePoint(course.score);
    totalWeightedPoints += gradePoint * course.units;
    totalUnits += course.units;
  }

  if (totalUnits === 0) return 0;
  return parseFloat((totalWeightedPoints / totalUnits).toFixed(2));
}

/**
 * Tag courses based on performance
 */
export function tagCourses(courses: Course[]) {
  const weak: string[] = [];
  const average: string[] = [];
  const strong: string[] = [];

  for (const course of courses) {
    if (course.score < 50) {
      weak.push(course.code);
    } else if (course.score >= 70) {
      strong.push(course.code);
    } else {
      average.push(course.code);
    }
  }

  return { weak, average, strong };
}

/**
 * Pre-process student data for AI (including GPA and tags)
 */
export function preprocessStudentData(
  name: string,
  level: string,
  department: string,
  courses: Course[]
): StudentData {
  const gpa = calculateGPA(courses);
  const cgpa = calculateCGPA(courses);
  const levelGPAs = getLevelGPAs(courses);
  const { weak, average, strong } = tagCourses(courses);

  return {
    name,
    level,
    department,
    courses,
    gpa,
    cgpa,
    levelGPAs,
    weakCourses: weak,
    strongCourses: strong,
    averageCourses: average,
  };
}

/**
 * Format courses for AI prompt
 */
export function formatCoursesForPrompt(courses: Course[]): string {
  return courses
    .map((c) => `${c.code}: ${c.score}/100 (${c.units} units)`)
    .join(', ');
}

/**
 * Format weak courses for AI prompt
 */
export function formatWeakCoursesForPrompt(courses: Course[]): string {
  const weakCourses = courses.filter((c) => c.score < 50);
  if (weakCourses.length === 0) return 'None';
  return weakCourses
    .map((c) => `${c.code} (${c.score}/100)`)
    .join(', ');
}

/**
 * Format strong courses for AI prompt
 */
export function formatStrongCoursesForPrompt(courses: Course[]): string {
  const strongCourses = courses.filter((c) => c.score >= 70);
  if (strongCourses.length === 0) return 'None';
  return strongCourses
    .map((c) => `${c.code} (${c.score}/100)`)
    .join(', ');
}
