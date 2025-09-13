import express from 'express';
import { supabase } from '../config/database.js';

const router = express.Router();

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [patientsResult, conversationsResult, questionsResult] = await Promise.all([
      supabase.from('patients').select('count').limit(1),
      supabase.from('conversations').select('count').limit(1),
      supabase.from('generated_questions').select('count').limit(1)
    ]);

    // Get active users (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { data: activeUsers } = await supabase
      .from('patients')
      .select('count')
      .gte('last_active', sevenDaysAgo.toISOString());

    res.json({
      totalPatients: patientsResult.data?.[0]?.count || 0,
      totalConversations: conversationsResult.data?.[0]?.count || 0,
      totalQuestions: questionsResult.data?.[0]?.count || 0,
      activeUsers: activeUsers?.length || 0
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get recent conversations
router.get('/conversations', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        patients (username, telegram_user_id)
      `)
      .order('timestamp', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get patients list
router.get('/patients', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// Get generated questions
router.get('/questions', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('generated_questions')
      .select(`
        *,
        patients (username, telegram_user_id)
      `)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

export default router;