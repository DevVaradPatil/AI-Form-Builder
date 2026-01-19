export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'multiple-choice' | 'checkbox' | 'dropdown' | 'rating' | 'date' | 'file-upload' | 'textarea' | 'email' | 'number';
  options?: string[];
  required: boolean;
  placeholder?: string;
  description?: string;
  section_id?: string; // Optional section assignment
  fileConfig?: {
    acceptedTypes: 'all' | 'images' | 'documents';
    maxFiles?: number;
  };
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  order: number;
}

export interface Form {
  id: string;
  title: string;
  description: string;
  fields: FormField[];
  sections?: FormSection[]; // Optional sections for multi-step forms
  created_by: string;
  created_at: string;
  updated_at: string;
  is_published: boolean;
  response_count?: number;
  theme?: {
    primaryColor?: string;
    backgroundColor?: string;
    themeId?: string; // Theme preset ID
    submit_button?: {
      text?: string;
      icon?: string;
    };
  };
  submit_button?: {
    text?: string;
    icon?: string; // Lucide icon name
  };
}

export interface FormResponse {
  id: string;
  form_id: string;
  responses: Record<string, any>;
  submitted_at: string;
  ip_address?: string;
}

export interface FormSchema {
  title: string;
  description: string;
  fields: Omit<FormField, 'id'>[];
  sections?: Omit<FormSection, 'id'>[];
}

export interface GeminiFormResponse {
  title: string;
  description: string;
  fields: Array<{
    label: string;
    type: FormField['type'];
    options?: string[];
    required: boolean;
    placeholder?: string;
    description?: string;
    section_id?: string;
    fileConfig?: {
      acceptedTypes: 'all' | 'images' | 'documents';
      maxFiles?: number;
    };
  }>;
  sections?: Array<{
    title: string;
    description?: string;
    order: number;
  }>;
}
