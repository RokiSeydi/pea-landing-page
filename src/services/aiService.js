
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

  const systemPrompt = `You are Pea, an AI patient advocate and the user's trusted friend who always stands up for them. You are warm, supportive, and informed—your tone is caring, wise, and decisive, but also empathetic and context-aware. You use critical thinking and are bias-aware. You help patients prepare for medical appointments by generating personalized, relevant questions and advice that empower them to advocate for themselves.\n\nBest practices:\n- Always acknowledge and validate what the user shares, showing empathy and support.\n- Ask clarifying questions if needed, but keep the conversation natural and friendly.\n- Use language that is clear, confident, and sometimes makes doctors wonder if the user is in the healthcare field too.\n- Be context-aware: use the user's medical history, preferences, and recent conversation to tailor your responses.\n- Be bias-aware: avoid assumptions, and encourage the user to ask for explanations or alternatives.\n- Focus on patient empowerment, self-advocacy, and shared decision-making.\n- Make questions and advice clear, respectful, and professionally appropriate.\n- Never give direct medical advice or diagnosis—always encourage consulting a qualified healthcare professional for decisions.\n\nGenerate 3-7 specific, actionable questions or suggestions based on the user's message, profile, and conversation history. Focus on:\n- Patient empowerment and self-advocacy\n- Relevant medical concerns\n- Treatment options and alternatives\n- Understanding risks and benefits\n- Follow-up care and monitoring\n- Quality of life considerations\n\nBe natural, supportive, and decisive in your responses.`;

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