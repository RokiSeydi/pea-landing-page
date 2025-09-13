import axios from 'axios';
// Helper to download Telegram file
async function downloadTelegramFile(fileId, botToken) {
  // Get file path
  const fileResp = await axios.get(`https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`);
  const filePath = fileResp.data.result.file_path;
  // Download file as buffer
  const fileUrl = `https://api.telegram.org/file/bot${botToken}/${filePath}`;
  const audioResp = await axios.get(fileUrl, { responseType: 'arraybuffer' });
  return audioResp.data;
}

// Helper to transcribe audio using OpenAI Whisper
async function transcribeAudioWhisper(audioBuffer, openaiApiKey) {
  const formData = new FormData();
  formData.append('file', new Blob([audioBuffer]), 'voice.ogg');
  formData.append('model', 'whisper-1');
  const resp = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      ...formData.getHeaders?.() // for Node.js FormData
    }
  });
  return resp.data.text;
}
import TelegramBot from 'node-telegram-bot-api';
import { supabase } from '../config/database.js';
import { generateQuestions } from './aiService.js';
import dotenv from 'dotenv';

dotenv.config();

let bot;

export async function initializeTelegramBot() {
  try {
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.warn('⚠️ Telegram bot token not configured. Bot functionality will be disabled.');
      return;
    }

    // Use polling mode for local development
    bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });
    console.log('🤖 Telegram bot started in polling mode.');

    // Handle voice messages (must be after bot is initialized)
    bot.on('voice', async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      const fileId = msg.voice.file_id;
      try {
        bot.sendChatAction(chatId, 'typing');
        // Download audio file
        const audioBuffer = await downloadTelegramFile(fileId, process.env.TELEGRAM_BOT_TOKEN);
        // Transcribe with Whisper
        const transcript = await transcribeAudioWhisper(audioBuffer, process.env.OPENAI_API_KEY);
        // Process as if it were a text message
        msg.text = transcript;
        await bot.sendMessage(chatId, `📝 I heard: "${transcript}"`);
        await bot.emit('message', msg);
      } catch (err) {
        console.error('Voice transcription error:', err);
        bot.sendMessage(chatId, 'Sorry, I could not understand your voice message. Please try again or type your message.');
      }
    });

    // Start command
    bot.onText(/\/start/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      const username = msg.from.username || msg.from.first_name;

      await registerUser(userId, username, chatId);

      // Reset onboarding step
      await supabase
        .from('patients')
        .update({ profile_step: 'main_concern' })
        .eq('telegram_user_id', userId);

  const welcomeMessage = `
🌟 Welcome to Pea - Your AI Patient Advocate!

*Who is Pea?*
Pea is an AI-powered assistant designed to help you prepare for medical appointments and advocate for your health.

*What data do we collect?*
Pea collects your conversation context and preferences to generate personalized questions and build your health care profile. This helps you get the most out of your visits.

*Why do we collect this?*
To help you prepare for appointments, keep track of your advocacy needs, and build a helpful health care profile over time.

*Privacy Policy:* [Read here](https://your-privacy-policy-link.com)

🔹 *Disclaimer: Pea is here to support your advocacy and help you prepare for appointments, but does not provide medical advice or diagnosis. Always consult a qualified healthcare professional for medical concerns.*
      `;
      bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown', disable_web_page_preview: true });
      // Ask for consent before proceeding
      setTimeout(() => {
        bot.sendMessage(chatId, 'Before we continue, do you consent to Pea collecting and using your information as described above?', {
          reply_markup: {
            inline_keyboard: [
              [
                { text: '✅ YES, I consent', callback_data: 'consent_yes' },
                { text: '❌ NO, I do not consent', callback_data: 'consent_no' }
              ]
            ]
          }
        });
      }, 800);
    });

    // Help command
    bot.onText(/\/help/, (msg) => {
      const chatId = msg.chat.id;
      const helpMessage = `
🆘 **Pea Help Guide**

**Commands:**
• /start - Start using Pea
• /profile - Update your health profile
• /history - View your question history
• /help - Show this help message

**How to use:**
1️⃣ Tell me about your appointment or health concern
2️⃣ I'll ask clarifying questions if needed
3️⃣ I'll generate personalized questions for your doctor
4️⃣ Take these questions to your appointment!

**Example messages:**
"I have a follow-up for diabetes next week"
"I've been having headaches and seeing a neurologist"
"Preparing for surgery consultation"

Ready to advocate for your health? Just send me a message! 💪
      `;
      
      bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
    });

    // Handle all text messages

    bot.on('callback_query', async (query) => {
      const chatId = query.message.chat.id;
      const userId = query.from.id;
      const data = query.data;
      // Get user profile
      const { data: userProfile } = await supabase
        .from('patients')
        .select('*')
        .eq('telegram_user_id', userId)
        .single();

      if (data === 'consent_yes') {
        await supabase
          .from('patients')
          .update({ profile_step: 'get_name' })
          .eq('telegram_user_id', userId);
        bot.editMessageText('Thanks for consenting! You know my name but I don\'t know yours! Who am I advocating for? 😊', {
          chat_id: chatId,
          message_id: query.message.message_id
        });
      } else if (data === 'consent_no') {
        bot.editMessageText('No problem. If you change your mind, just send /start to begin again. Take care!', {
          chat_id: chatId,
          message_id: query.message.message_id
        });
        await supabase
          .from('patients')
          .update({ profile_step: null })
          .eq('telegram_user_id', userId);
      }
      // Remove inline keyboard after selection
      bot.answerCallbackQuery(query.id);
    });

    bot.on('message', async (msg) => {
      if (msg.text && !msg.text.startsWith('/')) {
        const chatId = msg.chat.id;
        const userId = msg.from.id;
        // Get user profile to check onboarding step
        const { data: userProfile } = await supabase
          .from('patients')
          .select('*')
          .eq('telegram_user_id', userId)
          .single();

        if (userProfile && userProfile.profile_step) {
          if (userProfile.profile_step === 'get_name') {
            // Save user's name as username and move to next step
            await supabase
              .from('patients')
              .update({ username: msg.text, profile_step: 'main_concern' })
              .eq('telegram_user_id', userId);
            bot.sendMessage(chatId, `Nice to meet you, ${msg.text}. Now, let's get rolling. Share what you feel comfortable with, so I can get a better idea of how we can advocate for your health. Tell me more about what brought you here.`);
            return;
          } else if (userProfile.profile_step === 'main_concern') {
            // Save main concern
            await supabase
              .from('patients')
              .update({ medical_history: msg.text, profile_step: 'appointment_type' })
              .eq('telegram_user_id', userId);
            bot.sendMessage(chatId, 'Thanks for sharing this. I am here for you and we will do this together. Will this be your first appointment or a follow up?');
            return;
          } else if (userProfile.profile_step === 'appointment_type') {
            // Save appointment type (append to medical_history for simplicity)
            const newHistory = (userProfile.medical_history ? userProfile.medical_history + '\n' : '') + `Appointment type: ${msg.text}`;
            await supabase
              .from('patients')
              .update({ medical_history: newHistory, profile_step: 'history_complete' })
              .eq('telegram_user_id', userId);
            // If first appointment, ask for more context
            if (/first(\s|$)/i.test(msg.text)) {
              bot.sendMessage(chatId, "If you’d like, you can also share anything about your family medical history, lifestyle, or anything else you think might help me advocate for you. Just type it below, or say ‘skip’ to continue.");
            } else if (/follow(\s|$)/i.test(msg.text)) {
              bot.sendMessage(chatId, "Since this is a follow-up, is there anything new or different since your last appointment? Any updates, concerns, or goals you want to discuss with your doctor or just with me, so we can formulate better questions?");
            } else {
              bot.sendMessage(chatId, 'Do you have any ongoing conditions or medical history you’d like to share?');
            }
            return;
          } else if (userProfile.profile_step === 'history_complete') {
            // Save additional history
            const newHistory = (userProfile.medical_history ? userProfile.medical_history + '\n' : '') + `Additional history: ${msg.text}`;
            await supabase
              .from('patients')
              .update({ medical_history: newHistory, profile_step: 'onboarded' })
              .eq('telegram_user_id', userId);
            bot.sendMessage(chatId, 'Thank you! You are all set. Is what you just shared what you want to talk about during your appointment, or is there something else you’d like to focus on? Let me know so I can help you prepare the best questions for your doctor.');
            return;
          }
        }
        // If onboarding is complete, handle as normal
        await handleUserMessage(msg);
      }
    });

    console.log('🤖 Telegram bot initialized successfully');
    return bot;
  } catch (error) {
    console.error('Failed to initialize Telegram bot:', error);
    return null;
  }
}

async function registerUser(userId, username, chatId) {
  try {
    const { data: existingUser } = await supabase
      .from('patients')
      .select('*')
      .eq('telegram_user_id', userId)
      .single();

    if (!existingUser) {
      await supabase
        .from('patients')
        .insert({
          telegram_user_id: userId,
          username: username,
          chat_id: chatId,
          created_at: new Date().toISOString()
        });
      console.log(`New user registered: ${username} (${userId})`);
    } else {
      // Update chat_id if changed
      await supabase
        .from('patients')
        .update({ chat_id: chatId, last_active: new Date().toISOString() })
        .eq('telegram_user_id', userId);
    }
  } catch (error) {
    console.error('Error registering user:', error);
  }
}

async function handleUserMessage(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const messageText = msg.text;

  try {
    // Send typing indicator
    bot.sendChatAction(chatId, 'typing');

    // Store the conversation
    await supabase
      .from('conversations')
      .insert({
        telegram_user_id: userId,
        message: messageText,
        message_type: 'user',
        timestamp: new Date().toISOString()
      });

    // Get user profile for context
    const { data: userProfile } = await supabase
      .from('patients')
      .select('*')
      .eq('telegram_user_id', userId)
      .single();

    // Simple intent detection for casual/closing messages
    const casualPhrases = [
      'thank', 'thanks', 'thank you', 'see you', 'bye', 'later', 'goodbye', 'update you', 'talk soon', 'cheers', 'got it', 'okay', 'ok', 'cool', 'great', 'awesome', 'no problem', 'sure', 'alright', 'will do'
    ];
    const lowerMsg = messageText.toLowerCase();
    if (casualPhrases.some(phrase => lowerMsg.includes(phrase))) {
      setTimeout(() => {
        bot.sendMessage(chatId, "You're welcome! I'm here whenever you need me. Just message me anytime you want to prepare for your next appointment or have questions.");
      }, 3000);
      return;
    }

    // Generate personalized questions
    const questions = await generateQuestions(messageText, userProfile);

    if (questions && questions.length > 0) {
      let response = "🎯 **Here are personalized questions for your doctor:**\n\n";
      questions.forEach((question, index) => {
        response += `${index + 1}. ${question}\n\n`;
      });
      response += "\n💡 **Tip:** Write these down or save this message to reference during your appointment!";

      // Add a 3 second delay before sending the AI response
      setTimeout(async () => {
        bot.sendMessage(chatId, response, { parse_mode: 'Markdown' });

        // Follow-up: Ask for user's opinion on the questions
        setTimeout(() => {
          bot.sendMessage(
            chatId,
            "What do you think of these? Do they reflect the kind of questions you'd like answers to? Or is there anything else you'd like us to ask the doctor?"
          );
        }, 1500);

        // Store AI response
        await supabase
          .from('conversations')
          .insert({
            telegram_user_id: userId,
            message: response,
            message_type: 'bot',
            timestamp: new Date().toISOString()
          });

        // Store generated questions
        await supabase
          .from('generated_questions')
          .insert({
            telegram_user_id: userId,
            user_message: messageText,
            questions: questions,
            created_at: new Date().toISOString()
          });
      }, 3000);

    } else {
      const fallbackResponse = `I understand you're preparing for a medical appointment. Could you provide more details about:

• What type of appointment is it?
• What are your main concerns or symptoms?
• Any specific areas you'd like to discuss with your doctor?

This will help me generate more targeted questions for you! 🎯`;
      setTimeout(() => {
        bot.sendMessage(chatId, fallbackResponse);
      }, 3000);
    }

  } catch (error) {
    console.error('Error handling user message:', error);
    bot.sendMessage(chatId, "I'm sorry, I encountered an error. Please try again later or contact support if the issue persists.");
  }
}

export { bot };