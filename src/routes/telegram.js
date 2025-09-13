import express from 'express';
import { bot } from '../services/telegramService.js';

const router = express.Router();

// Webhook endpoint for Telegram bot
router.post('/webhook', express.json(), (req, res) => {
  if (bot) {
    bot.processUpdate(req.body);
  }
  res.sendStatus(200);
});

// Set webhook (for production)
router.post('/set-webhook', async (req, res) => {
  try {
    const { url } = req.body;
    if (bot && url) {
      await bot.setWebHook(url);
      res.json({ message: 'Webhook set successfully' });
    } else {
      res.status(400).json({ error: 'URL required and bot must be initialized' });
    }
  } catch (error) {
    console.error('Error setting webhook:', error);
    res.status(500).json({ error: 'Failed to set webhook' });
  }
});

export default router;