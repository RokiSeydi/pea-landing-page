import axios from "axios";
// Helper to download Telegram file
async function downloadTelegramFile(fileId, botToken) {
  // Get file path
  const fileResp = await axios.get(
    `https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`
  );
  const filePath = fileResp.data.result.file_path;
  // Download file as buffer
  const fileUrl = `https://api.telegram.org/file/bot${botToken}/${filePath}`;
  const audioResp = await axios.get(fileUrl, { responseType: "arraybuffer" });
  return audioResp.data;
  }
// ...existing code above...
// ...existing code above...

export async function initializeTelegramBot() {
  formData.append("file", new Blob([audioBuffer]), "voice.ogg");
  formData.append("model", "whisper-1");
  const resp = await axios.post(
    export async function initializeTelegramBot() {
      try {
        if (!process.env.TELEGRAM_BOT_TOKEN) {
          console.warn(
            "⚠️ Telegram bot token not configured. Bot functionality will be disabled."
          );
          return;
        }

        // Use polling mode for local development
        bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });
        console.log("🤖 Telegram bot started in polling mode.");

        // Handle voice messages (must be after bot is initialized)
        bot.on("voice", async (msg) => {
          const chatId = msg.chat.id;
          const userId = msg.from.id;
          const fileId = msg.voice.file_id;
          try {
            bot.sendChatAction(chatId, "typing");
            // Download audio file
            const audioBuffer = await downloadTelegramFile(
              fileId,
              process.env.TELEGRAM_BOT_TOKEN
            );
            // Transcribe with Whisper
            const transcript = await transcribeAudioWhisper(
              audioBuffer,
              process.env.OPENAI_API_KEY
            );
            // Process as if it were a text message
            msg.text = transcript;
            await bot.sendMessage(chatId, `📝 I heard: "${transcript}"`);
            await bot.emit("message", msg);
          } catch (err) {
            console.error("Voice transcription error:", err);
            bot.sendMessage(
              chatId,
              "Sorry, I could not understand your voice message. Please try again or type your message."
            );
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
            .from("patients")
            .update({ profile_step: "main_concern" })
            .eq("telegram_user_id", userId);

          const welcomeMessage = [
            "👋 Hey! I’m *Pea* — your patient bestie. I help you prep for appointments and make sure your voice is heard.",
            "",
            "A quick heads-up so we’re on the same page:",
            "• I’ll save our convo so I remember what matters to you.",
            "• Everything stays private.",
            "• I *don’t* give medical advice — I help you ask great questions 💚",
            "",
            "Is that okay with you?"
          ].join("\n");
          await bot.sendMessage(chatId, welcomeMessage, {
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: "✅ Yes, that’s fine", callback_data: "consent_yes" }],
                [{ text: "❌ Not right now",   callback_data: "consent_no"  }],
              ],
            },
          });
        });

        // Help command
        bot.onText(/\/help/, (msg) => {
          const chatId = msg.chat.id;
          const helpMessage = `
    import axios from "axios";
    import TelegramBot from "node-telegram-bot-api";
    import { supabase } from "../config/database.js";
    import { generateQuestions } from "./aiService.js";
    import dotenv from "dotenv";
    dotenv.config();

    let bot;

    // Helper to download Telegram file
    async function downloadTelegramFile(fileId, botToken) {
      const fileResp = await axios.get(
        `https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`
      );
      const filePath = fileResp.data.result.file_path;
      const fileUrl = `https://api.telegram.org/file/bot${botToken}/${filePath}`;
      const audioResp = await axios.get(fileUrl, { responseType: "arraybuffer" });
      return audioResp.data;
    }

    // Helper to transcribe audio using OpenAI Whisper
    async function transcribeAudioWhisper(audioBuffer, openaiApiKey) {
      const formData = new FormData();
      formData.append("file", new Blob([audioBuffer]), "voice.ogg");
      formData.append("model", "whisper-1");
      const resp = await axios.post(
        "https://api.openai.com/v1/audio/transcriptions",
        formData,
        {
          headers: {
            Authorization: `Bearer ${openaiApiKey}`,
            ...(formData.getHeaders?.() || {}),
          },
        }
      );
      return resp.data.text;
    }

    export async function initializeTelegramBot() {
      try {
        if (!process.env.TELEGRAM_BOT_TOKEN) {
          console.warn(
            "⚠️ Telegram bot token not configured. Bot functionality will be disabled."
          );
          return;
        }

        bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });
        console.log("🤖 Telegram bot started in polling mode.");

        bot.on("voice", async (msg) => {
          const chatId = msg.chat.id;
          const userId = msg.from.id;
          const fileId = msg.voice.file_id;
          try {
            bot.sendChatAction(chatId, "typing");
            const audioBuffer = await downloadTelegramFile(
              fileId,
              process.env.TELEGRAM_BOT_TOKEN
            );
            const transcript = await transcribeAudioWhisper(
              audioBuffer,
              process.env.OPENAI_API_KEY
            );
            msg.text = transcript;
            await bot.sendMessage(chatId, `📝 I heard: "${transcript}"`);
            await bot.emit("message", msg);
          } catch (err) {
            console.error("Voice transcription error:", err);
            bot.sendMessage(
              chatId,
              "Sorry, I could not understand your voice message. Please try again or type your message."
            );
          }
        });

        bot.onText(/\/start/, async (msg) => {
          const chatId = msg.chat.id;
          const userId = msg.from.id;
          const username = msg.from.username || msg.from.first_name;
          await registerUser(userId, username, chatId);
          await supabase
            .from("patients")
            .update({ profile_step: "main_concern" })
            .eq("telegram_user_id", userId);
          const welcomeMessage = [
            "👋 Hey! I’m *Pea* — your patient bestie. I help you prep for appointments and make sure your voice is heard.",
            "",
            "A quick heads-up so we’re on the same page:",
            "• I’ll save our convo so I remember what matters to you.",
            "• Everything stays private.",
            "• I *don’t* give medical advice — I help you ask great questions 💚",
            "",
            "Is that okay with you?"
          ].join("\n");
          await bot.sendMessage(chatId, welcomeMessage, {
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: "✅ Yes, that’s fine", callback_data: "consent_yes" }],
                [{ text: "❌ Not right now",   callback_data: "consent_no"  }],
              ],
            },
          });
        });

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
          bot.sendMessage(chatId, helpMessage, { parse_mode: "Markdown" });
        });

        bot.on("callback_query", async (query) => {
          const chatId = query.message.chat.id;
          const userId = query.from.id;
          const data = query.data;
          const { data: userProfile } = await supabase
            .from("patients")
            .select("*")
            .eq("telegram_user_id", userId)
            .single();
          if (data === "consent_yes") {
            await supabase
              .from("patients")
              .update({ profile_step: "get_name" })
              .eq("telegram_user_id", userId);
            await bot.sendMessage(
              chatId,
              "Sweet — thank you 💚\nWhat’s your name, so I know who I’m backing up today?"
            );
          } else if (data === "consent_no") {
            await bot.editMessageText(
              "No problem. If you change your mind, just send /start to begin again. Take care!",
              {
                chat_id: chatId,
                message_id: query.message.message_id,
              }
            );
            await supabase
              .from("patients")
              .update({ profile_step: null })
              .eq("telegram_user_id", userId);
          }
          bot.answerCallbackQuery(query.id);
        });

        bot.on("message", async (msg) => {
          if (msg.text && !msg.text.startsWith("/")) {
            const chatId = msg.chat.id;
            const userId = msg.from.id;
            const { data: userProfile } = await supabase
              .from("patients")
              .select("*")
              .eq("telegram_user_id", userId)
              .single();
            if (userProfile && userProfile.profile_step) {
              if (userProfile.profile_step === "get_name") {
                await supabase
                  .from("patients")
                  .update({ username: msg.text, profile_step: "main_concern" })
                  .eq("telegram_user_id", userId);
                await bot.sendMessage(
                  chatId,
                  `Nice to meet you, *${msg.text}* 🌸\nWhat’s on your mind health-wise? Tell me in your own words — whatever feels important`,
                  { parse_mode: "Markdown" }
                );
                return;
              } else if (userProfile.profile_step === "main_concern") {
                await supabase
                  .from("patients")
                  .update({
                    medical_history: msg.text,
                    profile_step: "appointment_type",
                  })
                  .eq("telegram_user_id", userId);
                await bot.sendMessage(
                  chatId,
                  "Got it. When’s the appointment and what kind is it?",
                  {
                    reply_markup: {
                      inline_keyboard: [
                        [
                          { text: "🆕 First visit", callback_data: "appt_first" },
                          { text: "🔁 Follow-up",   callback_data: "appt_follow" }
                        ],
                        [{ text: "🗓 Not booked yet", callback_data: "appt_unset" }]
                      ]
                    }
                  }
                );
                return;
              } else if (userProfile.profile_step === "appointment_type") {
                const newHistory =
                  (userProfile.medical_history
                    ? userProfile.medical_history + "\n"
                    : "") + `Appointment type: ${msg.text}`;
                await supabase
                  .from("patients")
                  .update({
                    medical_history: newHistory,
                    profile_step: "history_complete",
                  })
                  .eq("telegram_user_id", userId);
                if (/first(\s|$)/i.test(msg.text)) {
                  await bot.sendMessage(
                    chatId,
                    "Before we prep, quick one — do you *think* anything might be linked (eg. long hours sitting, stress, old injuries, family history)? If nothing comes to mind, just type 'skip'",
                    { parse_mode: "Markdown" }
                  );
                } else if (/follow(\s|$)/i.test(msg.text)) {
                  await bot.sendMessage(
                    chatId,
                    "Since it’s a follow-up — any changes since last time (better/worse, new symptoms, meds)? If nothing new, just say 'skip'."
                  );
                } else {
                  await bot.sendMessage(
                    chatId,
                    "Do you have any ongoing conditions or medical history you’d like to share?"
                  );
                }
                return;
              } else if (userProfile.profile_step === "history_complete") {
                const newHistory =
                  (userProfile.medical_history
                    ? userProfile.medical_history + "\n"
                    : "") + `Additional history: ${msg.text}`;
                await supabase
                  .from("patients")
                  .update({
                    medical_history: newHistory,
                    profile_step: "onboarded",
                  })
                  .eq("telegram_user_id", userId);
                await bot.sendMessage(
                  chatId,
                  "Thank you! You are all set. Is what you just shared what you want to talk about during your appointment, or is there something else you’d like to focus on? Let me know so I can help you prepare the best questions for your doctor."
                );
                return;
              }
            }
            await handleUserMessage(msg);
          }
        });

        console.log("🤖 Telegram bot initialized successfully");
        return bot;
      } catch (error) {
        console.error("Failed to initialize Telegram bot:", error);
        return null;
      }
    }

    async function registerUser(userId, username, chatId) {
      try {
        const { data: existingUser } = await supabase
          .from("patients")
          .select("*")
          .eq("telegram_user_id", userId)
          .single();
        if (!existingUser) {
          await supabase.from("patients").insert({
            telegram_user_id: userId,
            username: username,
            chat_id: chatId,
            created_at: new Date().toISOString(),
          });
          console.log(`New user registered: ${username} (${userId})`);
        } else {
          await supabase
            .from("patients")
            .update({ chat_id: chatId, last_active: new Date().toISOString() })
            .eq("telegram_user_id", userId);
        }
      } catch (error) {
        console.error("Error registering user:", error);
      }
    }

    async function handleUserMessage(msg) {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      const messageText = msg.text;
      try {
        // ...your message handling logic here...
      } catch (error) {
        console.error("Error handling user message:", error);
        bot.sendMessage(
          chatId,
          "I'm sorry, I encountered an error. Please try again later or contact support if the issue persists."
        );
      }
    }

    export { bot };

          bot.sendMessage(chatId, helpMessage, { parse_mode: "Markdown" });
        });

        // Handle all text messages

        bot.on("callback_query", async (query) => {
          const chatId = query.message.chat.id;
          const userId = query.from.id;
          const data = query.data;
          // Get user profile
          const { data: userProfile } = await supabase
            .from("patients")
            .select("*")
            .eq("telegram_user_id", userId)
            .single();

          if (data === "consent_yes") {
            await supabase
              .from("patients")
              .update({ profile_step: "get_name" })
              .eq("telegram_user_id", userId);
            bot.say(
              "Sweet — thank you 💚\nWhat’s your name, so I know who I’m backing up today?",
              {
                chat_id: chatId,
                message_id: query.message.message_id,
              }
            );
          } else if (data === "consent_no") {
            bot.editMessageText(
              "No problem. If you change your mind, just send /start to begin again. Take care!",
              {
                chat_id: chatId,
                message_id: query.message.message_id,
              }
            );
            await supabase
              .from("patients")
              .update({ profile_step: null })
              .eq("telegram_user_id", userId);
          }
          // Remove inline keyboard after selection
          bot.answerCallbackQuery(query.id);
        });

        bot.on("message", async (msg) => {
          if (msg.text && !msg.text.startsWith("/")) {
            const chatId = msg.chat.id;
            const userId = msg.from.id;
            // Get user profile to check onboarding step
            const { data: userProfile } = await supabase
              .from("patients")
              .select("*")
              .eq("telegram_user_id", userId)
              .single();

            if (userProfile && userProfile.profile_step) {
              if (userProfile.profile_step === "get_name") {
                // Save user's name as username and move to next step
                await supabase
                  .from("patients")
                  .update({ username: msg.text, profile_step: "main_concern" })
                  .eq("telegram_user_id", userId);
                await bot.sendMessage(
                  chatId,
                  `Nice to meet you, *${msg.text}* 🌸\nWhat’s on your mind health-wise? Tell me in your own words — whatever feels important`,
                  { parse_mode: "Markdown" }
                );
                return;
              } else if (userProfile.profile_step === "main_concern") {
                // Save main concern
                await supabase
                  .from("patients")
                  .update({
                    medical_history: msg.text,
                    profile_step: "appointment_type",
                  })
                  .eq("telegram_user_id", userId);
                await bot.sendMessage(
                  chatId,
                  "Got it. When’s the appointment and what kind is it?",
                  {
                    reply_markup: {
                      inline_keyboard: [
                        [
                          { text: "🆕 First visit", callback_data: "appt_first" },
                          { text: "🔁 Follow-up",   callback_data: "appt_follow" }
                        ],
                        [{ text: "🗓 Not booked yet", callback_data: "appt_unset" }]
                      ]
                    }
                  }
                );
                return;
              } else if (userProfile.profile_step === "appointment_type") {
                // Save appointment type (append to medical_history for simplicity)
                const newHistory =
                  (userProfile.medical_history
                    ? userProfile.medical_history + "\n"
                    : "") + `Appointment type: ${msg.text}`;
                await supabase
                  .from("patients")
                  .update({
                    medical_history: newHistory,
                    profile_step: "history_complete",
                  })
                  .eq("telegram_user_id", userId);
                // If first appointment, ask for more context
                if (/first(\s|$)/i.test(msg.text)) {
                  await bot.sendMessage(
                    chatId,
                    "Before we prep, quick one — do you *think* anything might be linked (eg. long hours sitting, stress, old injuries, family history)? If nothing comes to mind, just type 'skip'",
                    { parse_mode: "Markdown" }
                  );
                } else if (/follow(\s|$)/i.test(msg.text)) {
                  await bot.sendMessage(
                    chatId,
                    "Since it’s a follow-up — any changes since last time (better/worse, new symptoms, meds)? If nothing new, just say 'skip'."
                  );
                } else {
                  await bot.sendMessage(
                    chatId,
                    "Do you have any ongoing conditions or medical history you’d like to share?"
                  );
                }
                return;
              } else if (userProfile.profile_step === "history_complete") {
                // Save additional history
                const newHistory =
                  (userProfile.medical_history
                    ? userProfile.medical_history + "\n"
                    : "") + `Additional history: ${msg.text}`;
                await supabase
                  .from("patients")
                  .update({
                    medical_history: newHistory,
                    profile_step: "onboarded",
                  })
                  .eq("telegram_user_id", userId);
                await bot.sendMessage(
                  chatId,
                  "Thank you! You are all set. Is what you just shared what you want to talk about during your appointment, or is there something else you’d like to focus on? Let me know so I can help you prepare the best questions for your doctor."
                );
                return;
              }
            }
            // If onboarding is complete, handle as normal
            await handleUserMessage(msg);
          }
        });

        // All handlers are now closed
        console.log("🤖 Telegram bot initialized successfully");
        return bot;
      } catch (error) {
        console.error("Failed to initialize Telegram bot:", error);
        return null;
      }
    }
            await bot.sendMessage(
              chatId,
              "Thank you! You are all set. Is what you just shared what you want to talk about during your appointment, or is there something else you’d like to focus on? Let me know so I can help you prepare the best questions for your doctor."
            );
            return;
          }
        }
        // If onboarding is complete, handle as normal
        await handleUserMessage(msg);
      }
    }); // closes bot.on("message", ...)

    // All handlers are now closed
    console.log("🤖 Telegram bot initialized successfully");
    return bot;
  } catch (error) {
    console.error("Failed to initialize Telegram bot:", error);
    return null;
  }
}
}


async function registerUser(userId, username, chatId) {
async function registerUser(userId, username, chatId) {
  try {
    const { data: existingUser } = await supabase
      .from("patients")
      .select("*")
      .eq("telegram_user_id", userId)
      .single();

    if (!existingUser) {
      await supabase.from("patients").insert({
        telegram_user_id: userId,
        username: username,
        chat_id: chatId,
        created_at: new Date().toISOString(),
      });
      console.log(`New user registered: ${username} (${userId})`);
    } else {
      // Update chat_id if changed
      await supabase
        .from("patients")
        .update({ chat_id: chatId, last_active: new Date().toISOString() })
        .eq("telegram_user_id", userId);
    }
  } catch (error) {
    console.error("Error registering user:", error);
  }
}

async function handleUserMessage(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const messageText = msg.text;

  try {
    // ...existing code...
  } catch (error) {
    console.error("Error handling user message:", error);
    bot.sendMessage(
      chatId,
      "I'm sorry, I encountered an error. Please try again later or contact support if the issue persists."
    );
  }
}



}
export { bot };
