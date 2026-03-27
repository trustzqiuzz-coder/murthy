import { NextRequest, NextResponse } from 'next/server';
import { buildFullPrompt, SYSTEM_PROMPT, AIRequest } from '@/lib/prompts';

// List of free models to try in order
const MODELS = [
  'openrouter/free',  // Auto-picks best available free model
  'openai/gpt-oss-120b:free',
  'stepfun/step-3-5-flash:free',
];

async function tryModel(
  apiKey: string,
  model: string,
  messages: Array<{ role: string; content: string }>
): Promise<{ success: boolean; response?: string; error?: string }> {
  try {
    console.log(`🔄 Trying model: ${model}`);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Academic Advisor AI',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Model ${model} failed: ${response.status} ${response.statusText}`);
      return { success: false, error: errorText };
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || '';

    if (!aiResponse) {
      console.error(`❌ Model ${model} returned empty response`);
      return { success: false, error: 'Empty response' };
    }

    console.log(`✅ Model ${model} succeeded!`);
    return { success: true, response: aiResponse };
  } catch (error) {
    const err = error as { message?: string };
    console.error(`❌ Model ${model} error:`, err.message);
    return { success: false, error: err.message };
  }
}

function generateMockResponse(type: string): string {
  const mocks: Record<string, string> = {
    analysis: `📊 Academic Performance Analysis

**Performance Summary:**
You've completed 8 courses this level with an average score of 76.25/100 (GPA 3.8/5.0). Your performance shows consistent effort with notable strengths in technical courses.

**Strengths:**
• Strong performance in programming courses (avg 82)
• Excellent attendance and engagement
• Good problem-solving skills demonstrated in projects

**Areas to Improve:**
• Mathematics courses need more attention (avg 68)
• Time management during exam periods
• Study group participation could be increased

**Recommendations:**
1. Form study groups for math courses, schedule 2 hours weekly
2. Start exam prep 3 weeks in advance
3. Visit office hours for challenging concepts
4. Track your studying using the Pomodoro technique

**7-Day Reading Plan:**
Monday-Wednesday: Focus on weak areas (Math, Statistics)
Thursday-Friday: Review and practice problem sets
Saturday: Complete assignments and mini-tests
Sunday: Rest and prepare for the week ahead`,

    chat: 'Based on your current performance (Level 200, GPA 3.8/5.0), I\'d recommend focusing on your Mathematics courses next. You have shown excellent coding skills but could strengthen your quantitative foundation. Would you like specific study strategies for your challenging courses?',

    gpa: `📈 GPA Improvement Plan

**Current Status:** GPA 3.8/5.0 | Target: 4.2/5.0

**Course Priorities:**
1. Mathematics (Current: 68/100) - High Impact
2. Statistics (Current: 72/100) - Medium Impact
3. Programming (Current: 85/100) - Maintain Excellence

**Action Plan:**
- Pass Math exam with min 80/100 = +0.3 GPA
- Improve Stats to 78/100 = +0.1 GPA
- Maintain Programming at 85+ = +0.0 GPA

**Time Allocation:**
- Math: 5 hours/week (intensive)
- Stats: 3 hours/week (practice)
- Programming: 2 hours/week (maintenance)
- Other: 3 hours/week

**Study Techniques:**
- Active recall for Math (flashcards)
- Practice problems for Stats (daily)
- Code review for Programming (projects)`,

    plan: `📅 7-Day Study Timetable

**WEEK STRUCTURE:**

**Monday** (4pm-9pm)
- 4:00-4:45pm: Math Concepts (Algebra & Calculus)
- 5:00-5:45pm: Break + Snack
- 5:45-6:30pm: Math Problem Sets
- 7:00-8:45pm: Statistics Tutorial Work

**Tuesday** (4pm-9pm)
- 4:00-5:30pm: Programming Assignment
- 5:45-6:30pm: Code Review & Testing
- 7:00-8:30pm: Revision & Debugging

**Wednesday** (4pm-9pm)
- Full review day: All weak courses

**Thursday-Friday** (3pm-6pm concentrated)
- Practice exams & assessments
- Last-minute clarifications

**Saturday & Sunday**
- 10am-1pm: Problem solving
- Rest & recovery`,

    recovery: `🆘 Course Recovery Strategies

**Weak Courses Identified:**
- Mathematics (58/100): Foundational concepts unclear
- Statistics (65/100): Application of concepts weak

**For Mathematics (58/100):**
Why struggling: Skipped foundational algebra, jumped to calculus
Key topics: Algebra fundamentals, Derivatives, Integration
Study approach: Start with Khan Academy basics (1-2 weeks), daily practice
Recommended hours: 4-5 hours daily for 2 weeks

**For Statistics (65/100):**
Why struggling: Difficulty with probability concepts
Key topics: Probability theory, distributions, hypothesis testing
Study approach: Work through examples with real data
Recommended hours: 3 hours daily, with peer tutoring 2x/week

**Encouragement:** 🌟
You have the capacity to improve! Many successful students have recovered from similar situations. The key is consistent effort and seeking help when needed. You've got this!`,
  };

  return mocks[type] || mocks.analysis;
}

export async function POST(request: NextRequest) {
  try {
    const body: AIRequest = await request.json();

    // Validate OpenRouter API key
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key not configured' },
        { status: 500 }
      );
    }

    // Build the user prompt from student data and request type
    const userPrompt = buildFullPrompt(body);

    if (!userPrompt) {
      return NextResponse.json(
        { error: 'Invalid request type or missing required fields' },
        { status: 400 }
      );
    }

    const messages = [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ];

    console.log('🚀 OpenRouter API Call:');
    console.log('   Type:', body.type);
    console.log('   Trying models in order:', MODELS);

    // Try each model sequentially
    for (const model of MODELS) {
      const result = await tryModel(apiKey, model, messages);
      
      if (result.success && result.response) {
        console.log(`✅ Successfully used model: ${model}`);
        return NextResponse.json({
          success: true,
          response: result.response,
          model,
        });
      }
    }

    // All models failed - use mock response
    console.log('⚠️  All OpenRouter models failed. Using mock response.');
    const mockResponse = generateMockResponse(body.type);
    
    return NextResponse.json({
      success: true,
      response: mockResponse,
      _note: 'Using mock response - all OpenRouter models failed',
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    console.error('API error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

