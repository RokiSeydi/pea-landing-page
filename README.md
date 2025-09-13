# Pea - AI Patient Advocate

Pea is an AI-powered patient advocacy system that helps users prepare for medical appointments by generating personalized questions based on their health concerns and context.

## Features

- **Telegram Bot Integration**: Patients can chat with Pea through Telegram
- **AI Question Generation**: Uses OpenAI to create personalized medical questions
- **Patient Management**: Secure patient data handling with Supabase
- **Admin Dashboard**: Web-based admin panel for monitoring and analytics
- **Privacy-Focused**: HIPAA-conscious design with secure data handling

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Telegram Bot Token
- OpenAI API Key

### Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token
   WEBHOOK_URL=https://your-app-domain.com
   OPENAI_API_KEY=your_openai_api_key
   ```

3. **Set up database:**
   You'll need to create the following tables in Supabase:
   - `patients` - Store patient information
   - `conversations` - Store chat history
   - `generated_questions` - Store AI-generated questions

4. **Create Telegram Bot:**
   - Message @BotFather on Telegram
   - Use /newbot command
   - Follow instructions to get your bot token

5. **Start the application:**
   ```bash
   npm run dev
   ```

### Database Schema

The application requires these Supabase tables:

```sql
-- Patients table
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id BIGINT UNIQUE NOT NULL,
  username TEXT,
  chat_id BIGINT,
  medical_history TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ
);

-- Conversations table
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id BIGINT NOT NULL,
  message TEXT NOT NULL,
  message_type TEXT NOT NULL, -- 'user' or 'bot'
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Generated questions table
CREATE TABLE generated_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id BIGINT NOT NULL,
  user_message TEXT NOT NULL,
  questions JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Usage

### For Patients

1. Start a conversation with your Telegram bot
2. Send `/start` to begin
3. Describe your medical appointment or health concerns
4. Receive personalized questions to ask your doctor

### For Administrators

1. Visit `/admin` in your browser
2. Login with your admin credentials
3. Monitor patient interactions and system analytics

## API Endpoints

- `POST /auth/login` - Admin authentication
- `GET /api/stats` - Dashboard statistics
- `GET /api/conversations` - Recent conversations
- `GET /api/patients` - Patient list
- `GET /api/questions` - Generated questions
- `POST /telegram/webhook` - Telegram webhook

## Configuration

### Environment Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key
- `TELEGRAM_BOT_TOKEN` - Telegram bot token
- `WEBHOOK_URL` - Public URL for Telegram webhook
- `OPENAI_API_KEY` - OpenAI API key
- `JWT_SECRET` - JWT signing secret
- `ADMIN_USERNAME` - Admin panel username
- `ADMIN_PASSWORD` - Admin panel password

## Security Features

- JWT-based authentication for admin access
- Rate limiting on API endpoints
- Helmet.js security headers
- CORS configuration
- Input validation and sanitization

## Deployment

The application can be deployed to any Node.js hosting platform:

1. Set up environment variables on your hosting platform
2. Configure your Telegram webhook URL
3. Ensure your database is accessible
4. Deploy the application

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For support or questions about Pea AI Patient Advocate, please create an issue in the GitHub repository.