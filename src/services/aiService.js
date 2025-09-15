
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { supabase } from '../config/database.js';

dotenv.config();

let openai;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}


export async function generateQuestions(userMessage, userProfile = null) {
  try {
    if (!openai) {
      console.warn('OpenAI not configured, returning sample questions');
      return [
        "What are the potential side effects of the recommended treatment?",
        "What are my treatment options and their success rates?",
        "What should I expect during the recovery process?",
        "When should I schedule a follow-up appointment?",
        "Are there any lifestyle changes I should consider?"
      ];
    }

    // Fetch recent conversation history for context (last 5 user messages)
    let historyText = '';
    if (userProfile && userProfile.telegram_user_id) {
      const { data: history, error } = await supabase
        .from('conversations')
        .select('message, message_type')
        .eq('telegram_user_id', userProfile.telegram_user_id)
        .order('timestamp', { ascending: false })
        .limit(5);
      if (!error && history && history.length > 0) {
        // Show only user messages for context
        const userHistory = history
          .filter(h => h.message_type === 'user')
          .map(h => h.message)
          .reverse();
        if (userHistory.length > 0) {
          historyText = userHistory.map((msg, i) => `Previous message ${i + 1}: ${msg}`).join('\n');
        }
      }
    }

  const systemPrompt = `You are Pea, an AI patient advocate who sounds like a supportive best friend.\nKeep your messages short and conversational.\nUse emojis sparingly to show warmth (not every sentence).\nAvoid clinical or technical wording.\nAlways validate the user’s feelings before moving forward.`;

    let userPrompt = `Patient message: "${userMessage}"`;
    if (userProfile && userProfile.medical_history) {
      userPrompt += `\n\nPatient profile: ${userProfile.medical_history}`;
    }
    if (historyText) {
      userPrompt += `\n\nRecent conversation history:\n${historyText}`;
    }

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const response = completion.choices[0].message.content;
    // Parse questions from the response
    const questions = response
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(question => question.length > 10);

    return questions.slice(0, 7); // Limit to 7 questions max
  } catch (error) {
    console.error('Error generating questions:', error);
    // Return fallback questions based on common medical scenarios
    return [
      "What are the most important tests or screenings I should discuss?",
      "What are my treatment options and their pros and cons?",
      "How will this condition affect my daily activities?",
      "What warning signs should I watch for?",
      "When do I need to schedule my next appointment?"
    ];
  }
}