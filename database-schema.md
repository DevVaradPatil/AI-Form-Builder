# Database Schema

This document contains the SQL schema for setting up your Supabase database.

## Tables

### 1. Forms Table

```sql
CREATE TABLE forms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  fields JSONB NOT NULL DEFAULT '[]',
  sections JSONB DEFAULT '[]', -- New column for form sections
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_published BOOLEAN DEFAULT FALSE,
  theme JSONB DEFAULT '{}',
  submit_button JSONB DEFAULT '{"text": "Submit", "icon": ""}'
);

-- Enable RLS
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own forms" ON forms
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can insert their own forms" ON forms
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own forms" ON forms
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own forms" ON forms
  FOR DELETE USING (auth.uid() = created_by);

-- Allow public read access to published forms
CREATE POLICY "Anyone can view published forms" ON forms
  FOR SELECT USING (is_published = true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_forms_updated_at BEFORE UPDATE ON forms
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Migration Script for Existing Databases

If you already have an existing database, run this migration to add the sections functionality:

```sql
-- Add sections column to existing forms table
ALTER TABLE forms ADD COLUMN IF NOT EXISTS sections JSONB DEFAULT '[]';

-- Update existing forms to have empty sections array
UPDATE forms SET sections = '[]' WHERE sections IS NULL;
```

### 2. Form Responses Table

```sql
CREATE TABLE form_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  form_id UUID REFERENCES forms(id) ON DELETE CASCADE,
  responses JSONB NOT NULL DEFAULT '{}',
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address TEXT
);

-- Enable RLS
ALTER TABLE form_responses ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Form owners can view responses" ON form_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM forms 
      WHERE forms.id = form_responses.form_id 
      AND forms.created_by = auth.uid()
    )
  );

CREATE POLICY "Anyone can insert responses to published forms" ON form_responses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM forms 
      WHERE forms.id = form_responses.form_id 
      AND forms.is_published = true
    )
  );

-- Indexes for better performance
CREATE INDEX idx_form_responses_form_id ON form_responses(form_id);
CREATE INDEX idx_form_responses_submitted_at ON form_responses(submitted_at);
CREATE INDEX idx_forms_created_by ON forms(created_by);
CREATE INDEX idx_forms_is_published ON forms(is_published);
```

## Setup Instructions

1. **Create a new Supabase project** at [supabase.com](https://supabase.com)

2. **Go to the SQL Editor** in your Supabase dashboard

3. **Run the SQL commands above** to create the tables and policies

4. **Enable Authentication** in the Supabase dashboard:
   - Go to Authentication > Settings
   - Enable Email authentication
   - Optionally enable Google OAuth

5. **Get your environment variables**:
   - Go to Settings > API
   - Copy your Project URL and anon public key
   - Add them to your `.env.local` file

6. **Create your `.env.local` file**:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Notes

- The Row Level Security (RLS) policies ensure that users can only access their own forms and responses
- Published forms are publicly readable for form submissions
- The `forms.fields` column stores the form structure as JSON
- The `form_responses.responses` column stores the submitted form data as JSON
- Consider adding additional indexes based on your query patterns
