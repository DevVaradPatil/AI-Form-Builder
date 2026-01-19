# AI Form Builder

A full-stack web application that enables users to create, customize, and share AI-powered forms and surveys using Next.js, Supabase, and Google's Gemini AI.

## Features

- 🤖 **AI-Powered Form Generation** - Describe your form needs and let AI create relevant questions
- 🎨 **Drag & Drop Editor** - Customize forms with an intuitive interface
- 📊 **Smart Analytics** - View responses with charts and AI-powered insights
- 🔐 **Secure Authentication** - Email and Google OAuth via Supabase Auth
- 📱 **Responsive Design** - Works perfectly on desktop and mobile
- 🔗 **Easy Sharing** - Share forms with simple public URLs
- 📈 **Real-time Analytics** - Monitor form performance and responses
- 💾 **Export Data** - Download responses as CSV or JSON

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, TailwindCSS
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Google Gemini API
- **State Management:** TanStack Query (React Query)
- **Form Handling:** React Hook Form + Zod validation
- **Charts:** Recharts
- **Icons:** Lucide React
- **Deployment:** Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project
- A Google AI API key (for Gemini)

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd form-builder
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set Up Supabase Database

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the SQL commands from `database-schema.md` to create the required tables and policies

### 4. Get Your API Keys

**Supabase:**
- Go to Settings > API in your Supabase dashboard
- Copy the Project URL and anon public key

**Google Gemini API:**
- Visit [Google AI Studio](https://aistudio.google.com)
- Create an API key for Gemini

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Dashboard and form creation
│   ├── form/              # Public form views
│   └── results/           # Form analytics
├── components/            # Reusable React components
│   ├── FormRenderer.tsx   # Dynamic form rendering
│   ├── Navbar.tsx         # Navigation component
│   └── Footer.tsx         # Footer component
├── hooks/                 # Custom React hooks
│   └── useForms.ts        # Form-related API hooks
├── lib/                   # Utility libraries
│   ├── supabase/          # Supabase client setup
│   ├── gemini.ts          # Gemini AI integration
│   └── formUtils.ts       # Form utility functions
├── providers/             # React context providers
│   └── QueryProvider.tsx  # TanStack Query provider
└── types/                 # TypeScript type definitions
    ├── form.ts            # Form-related types
    └── auth.ts            # Authentication types
```

## Key Features Implementation

### AI Form Generation

The app uses Google's Gemini AI to generate form questions based on user prompts:

```typescript
// Example usage
const formData = await generateFormFromPrompt(
  "Customer feedback survey for a coffee shop"
);
```

### Dynamic Form Rendering

Forms are rendered dynamically based on JSON schema:

```typescript
const form = {
  title: "Customer Survey",
  fields: [
    { id: "1", type: "text", label: "Name", required: true },
    { id: "2", type: "rating", label: "Overall Experience", required: true }
  ]
};
```

### Secure Data Access

Row Level Security (RLS) ensures users can only access their own forms:

```sql
CREATE POLICY "Users can view their own forms" ON forms
  FOR SELECT USING (auth.uid() = created_by);
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to set these in your production environment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_APP_URL` (your production URL)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Future Enhancements

- [ ] Form templates library
- [ ] Team collaboration features
- [ ] Advanced analytics with AI insights
- [ ] Stripe integration for paid plans
- [ ] File upload to Supabase Storage
- [ ] Form conditional logic
- [ ] Email notifications
- [ ] Custom themes and branding

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you have any questions or need help, please open an issue on GitHub or contact [your-email@domain.com].
