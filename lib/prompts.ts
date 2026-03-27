import { StudentData, formatCoursesForPrompt, formatWeakCoursesForPrompt, formatStrongCoursesForPrompt } from './gpa';

export const SYSTEM_PROMPT = `You are an intelligent, personalized academic advisor AI built for Nigerian university students.
GPA is on a 5.0 scale. Scores are out of 100.
Be specific, practical, and always refer to the student's actual courses and scores.
Never give generic advice. Be supportive but honest about poor performance.
Do not repeat raw data back to the student. Use bullet points for clarity.`;

/**
 * ANALYSIS PROMPT - Full academic analysis with 5 sections
 */
export function buildAnalysisPrompt(studentData: StudentData): string {
  const coursesFormatted = formatCoursesForPrompt(studentData.courses);
  const weakFormatted = formatWeakCoursesForPrompt(studentData.courses);
  const strongFormatted = formatStrongCoursesForPrompt(studentData.courses);

  return `STUDENT DATA:
Name: ${studentData.name}, Level: ${studentData.level}, Department: ${studentData.department}
GPA: ${studentData.gpa}/5.0
Weak courses: ${weakFormatted}
Strong courses: ${strongFormatted}
Courses: ${coursesFormatted}

TASK: Perform a full academic analysis.
Output sections: Performance Summary, Strengths, Weak Areas, Recommendations, 7-Day Reading Plan`;
}

/**
 * CHAT PROMPT - Conversational response based on student data
 */
export function buildChatPrompt(
  studentData: StudentData,
  chatHistory: Array<{ role: string; content: string }>,
  userMessage: string
): string {
  const condensedData = `Name: ${studentData.name}, Level: ${studentData.level}, Department: ${studentData.department}, GPA: ${studentData.gpa}/5.0, Weak Courses: ${studentData.weakCourses.join(', ') || 'None'}`;

  let historyText = '';
  if (chatHistory.length > 0) {
    historyText = 'CHAT HISTORY:\n';
    for (const msg of chatHistory.slice(-5)) {
      historyText += `${msg.role === 'user' ? 'You' : 'AI'}: ${msg.content}\n`;
    }
  }

  return `STUDENT DATA: ${condensedData}
${historyText ? historyText : ''}
STUDENT QUESTION: ${userMessage}
Answer using the student's actual data. Be personalized and practical.`;
}

/**
 * GPA IMPROVEMENT PROMPT - Plan to improve GPA
 */
export function buildGPAPrompt(studentData: StudentData, targetGpa: number): string {
  const coursesFormatted = formatCoursesForPrompt(studentData.courses);
  const weakFormatted = formatWeakCoursesForPrompt(studentData.courses);

  return `STUDENT DATA: ${coursesFormatted}
Current GPA: ${studentData.gpa}/5.0
Weak Courses: ${weakFormatted}
TARGET GPA: ${targetGpa}

TASK: Create a GPA improvement plan with course priorities, minimum scores needed,
time allocation strategy, and study techniques per course type.`;
}

/**
 * RECOVERY PROMPT - Help for weak courses
 */
export function buildRecoveryPrompt(studentData: StudentData): string {
  const weakCourses = studentData.courses
    .filter((c) => c.score < 50)
    .map((c) => `${c.code}: ${c.score}/100`)
    .join(', ');

  const weakCoursesData = weakCourses || 'None';

  return `STUDENT DATA (Weak Courses): ${weakCoursesData}

TASK: For each weak course: explain why the student may be struggling,
list key topics to focus on, recommend a study approach, and suggest daily hours.
End with encouragement.`;
}

/**
 * PLAN PROMPT - 7-day study timetable
 */
export function buildPlanPrompt(studentData: StudentData): string {
  const coursesFormatted = formatCoursesForPrompt(studentData.courses);

  return `STUDENT DATA (All courses): ${coursesFormatted}

TASK: Generate a 7-day study timetable.
Rules: prioritize weak courses, assume lectures 8am–2pm weekdays,
study sessions 4pm–9pm + weekends, include Pomodoro breaks (45 min study / 15 min break).`;
}

/**
 * Build the full prompt for OpenRouter API
 */
export interface AIRequest {
  type: 'analysis' | 'chat' | 'gpa' | 'recovery' | 'plan';
  studentData: StudentData;
  message?: string;
  chatHistory?: Array<{ role: string; content: string }>;
  targetGpa?: number;
}

export function buildFullPrompt(request: AIRequest): string {
  switch (request.type) {
    case 'analysis':
      return buildAnalysisPrompt(request.studentData);
    case 'chat':
      return buildChatPrompt(
        request.studentData,
        request.chatHistory || [],
        request.message || ''
      );
    case 'gpa':
      return buildGPAPrompt(request.studentData, request.targetGpa || 4.0);
    case 'recovery':
      return buildRecoveryPrompt(request.studentData);
    case 'plan':
      return buildPlanPrompt(request.studentData);
    default:
      return '';
  }
}
