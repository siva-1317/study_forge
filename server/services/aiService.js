const { GoogleGenerativeAI } = require('@google/generative-ai');
const { queryDocuments } = require('./vectorStore');

const hasGemini = Boolean(process.env.GOOGLE_API_KEY);
const genAI = hasGemini ? new GoogleGenerativeAI(process.env.GOOGLE_API_KEY) : null;

const formatFallbackResponse = (title, lines) => {
  return [`${title}`, '', ...lines].join('\n');
};

const buildContext = async (subjectId, userQuery, topK = 5) => {
  const contextMatches = await queryDocuments(subjectId, userQuery, topK);
  const contextText = contextMatches.map((m) => m.content).join('\n\n');
  return { contextMatches, contextText };
};

const getAnswer = async (subjectId, userQuery, style = 'Intermediate') => {
  const { contextMatches, contextText } = await buildContext(subjectId, userQuery);

  if (!hasGemini) {
    if (!contextText) {
      return formatFallbackResponse('Study Forge Tutor', [
        'I could not find matching material in this subject yet.',
        'Upload more notes or ask a narrower question to get a stronger answer.',
      ]);
    }

    return formatFallbackResponse('Study Forge Tutor', [
      `Explanation style: ${style}`,
      `Question: ${userQuery}`,
      'Relevant material summary:',
      contextMatches.slice(0, 3).map((match, index) => `${index + 1}. ${match.content.slice(0, 260)}...`).join('\n'),
      'AI generation is currently in fallback mode because GOOGLE_API_KEY is not configured.',
    ]);
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  const prompt = `
    You are an AI Tutor for Study Forge. 
    Use the following context from the user's uploaded study materials to answer their query.
    
    Explanation Style: ${style}
    Context: ${contextText}
    User Query: ${userQuery}
    
    Requirements:
    - If the context doesn't contain enough info, state clearly what you do know from the materials.
    - Use very clear student-friendly language.
    - Prefer markdown with short headings, bullet points, and compact tables when useful.
    - Include one real-life example or analogy whenever it helps understanding.
    - Include one short comparison section if the topic has similar concepts.
    - If diagrams or visuals are relevant, describe them in a simple "Visual Idea" section.
    - Keep the answer easy to scan and exam-useful.
    - If the style is 'Exam-Focused', highlight key keywords and potential questions.
  `;

  const result = await model.generateContent(prompt);
  return result.response.text();
};

const generateStudyGuide = async (subjectId, preferences = {}) => {
  const topic = preferences.topic || 'core topics';
  const explanationStyle = preferences.explanationStyle || 'Intermediate';
  const outputFormat = preferences.outputFormat || 'Bullet Points';
  const languagePreference = preferences.languagePreference || 'English';
  const { contextMatches, contextText } = await buildContext(subjectId, topic, 8);

  if (!hasGemini) {
    return formatFallbackResponse('Study Guide', [
      `Topic focus: ${topic}`,
      `Style: ${explanationStyle}`,
      `Format: ${outputFormat}`,
      `Language: ${languagePreference}`,
      '',
      ...contextMatches.slice(0, 5).map((match, index) => `${index + 1}. ${match.content.slice(0, 280)}...`),
    ]);
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
  const prompt = `
    Create a study guide for the topic "${topic}" using the supplied subject context.
    Requirements:
    - Explanation style: ${explanationStyle}
    - Output format: ${outputFormat}
    - Language: ${languagePreference}
    - Include concept summaries, high-yield revision points, and common mistakes.
    - Include a markdown table when comparisons help.
    - Include at least one real-life example or analogy.
    - Keep it useful for exam prep.

    Context:
    ${contextText}
  `;

  const result = await model.generateContent(prompt);
  return result.response.text();
};

const generateMockTest = async (subjectId, topic = 'General', numQuestions = 10) => {
  const { contextText } = await buildContext(subjectId, topic, 10);

  if (!hasGemini) {
    return Array.from({ length: numQuestions }).map((_, index) => ({
      questionText: `Question ${index + 1}: Explain an important concept from ${topic}.`,
      type: index % 3 === 0 ? 'MCQ' : index % 2 === 0 ? 'Long' : 'Short',
      options: index % 3 === 0
        ? ['Concept A', 'Concept B', 'Concept C', 'Concept D']
        : [],
      correctAnswer: index % 3 === 0 ? 'Concept A' : '',
      marks: index % 3 === 0 ? 1 : index % 2 === 0 ? 10 : 5,
    }));
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  const prompt = `
    Generate a mock test of ${numQuestions} questions based on the following context.
    Include a mix of 2-mark (Short), 5-mark (Intermediate), and 10-mark (Long) questions + MCQs.
    
    Context: ${contextText}
    Format the output as a JSON array of objects:
    [
      { "questionText": "...", "type": "MCQ", "options": ["A", "B", "C", "D"], "correctAnswer": "A", "marks": 1 },
      { "questionText": "...", "type": "Short", "marks": 2 },
      ...
    ]
  `;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const jsonMatch = text.match(/\[.*\]/s);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
};

const evaluateSubmission = (questions, answers = []) => {
  const answerMap = new Map(answers.map((item) => [String(item.questionIndex), item.answer]));
  let score = 0;
  let totalMarks = 0;

  const results = questions.map((question, index) => {
    const submittedAnswer = answerMap.get(String(index)) || '';
    totalMarks += question.marks || 0;

    if (question.type === 'MCQ') {
      const isCorrect = submittedAnswer === question.correctAnswer;
      if (isCorrect) score += question.marks || 0;

      return {
        questionIndex: index,
        submittedAnswer,
        isCorrect,
        marksAwarded: isCorrect ? question.marks || 0 : 0,
      };
    }

    const hasAttempt = submittedAnswer.trim().length > 0;
    const marksAwarded = hasAttempt ? Math.max(1, Math.floor((question.marks || 0) * 0.6)) : 0;
    score += marksAwarded;

    return {
      questionIndex: index,
      submittedAnswer,
      isCorrect: hasAttempt,
      marksAwarded,
    };
  });

  const percentage = totalMarks ? Math.round((score / totalMarks) * 100) : 0;
  const feedback = percentage >= 80
    ? 'Strong performance. Revise edge cases and practice more timed papers.'
    : percentage >= 50
      ? 'Decent foundation. Focus on structure, definitions, and repeated weak topics.'
      : 'Needs revision. Revisit the study guide and solve a smaller focused quiz first.';

  return { score, totalMarks, percentage, feedback, results };
};

module.exports = { getAnswer, generateStudyGuide, generateMockTest, evaluateSubmission };
