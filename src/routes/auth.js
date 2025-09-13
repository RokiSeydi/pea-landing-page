import express from 'express';
import { validateAdminCredentials, generateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const isValid = await validateAdminCredentials(username, password);
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken({ id: 1, username });
    
    res.json({
      message: 'Login successful',
      token,
      user: { username }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/logout', (req, res) => {
  // In a stateless JWT system, logout is handled client-side
  res.json({ message: 'Logout successful' });
});

export default router;