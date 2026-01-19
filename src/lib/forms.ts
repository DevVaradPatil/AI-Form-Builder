import { Form, FormField, FormSchema, GeminiFormResponse } from '@/types/form';
import { v4 as uuidv4 } from 'uuid';

export const createFormFromSchema = (schema: FormSchema, userId: string): Omit<Form, 'id' | 'created_at' | 'updated_at'> => {
  const fieldsWithIds = schema.fields.map(field => ({
    ...field,
    id: uuidv4()
  }));

  return {
    title: schema.title,
    description: schema.description,
    fields: fieldsWithIds,
    created_by: userId,
    is_published: false
  };
};

export const convertGeminiResponseToSchema = (geminiResponse: GeminiFormResponse): FormSchema => {
  return {
    title: geminiResponse.title,
    description: geminiResponse.description,
    fields: geminiResponse.fields
  };
};

export const validateFormData = (form: Form, responses: Record<string, any>): Record<string, string> => {
  const errors: Record<string, string> = {};

  form.fields.forEach(field => {
    const value = responses[field.id];

    if (field.required) {
      if (!value || (Array.isArray(value) && value.length === 0)) {
        errors[field.id] = `${field.label} is required`;
      }
    }

    if (value && field.type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors[field.id] = 'Please enter a valid email address';
      }
    }

    if (value && field.type === 'number') {
      if (isNaN(Number(value))) {
        errors[field.id] = 'Please enter a valid number';
      }
    }

    if (field.type === 'rating' && value) {
      const rating = Number(value);
      if (rating < 1 || rating > 5) {
        errors[field.id] = 'Rating must be between 1 and 5';
      }
    }
  });

  return errors;
};

export const exportToCSV = (forms: Form[], responses: any[]): string => {
  if (responses.length === 0) return '';

  const form = forms[0];
  const headers = ['Submitted At', ...form.fields.map(field => field.label)];
  
  const csvRows = [headers.join(',')];
  
  responses.forEach(response => {
    const row = [
      new Date(response.submitted_at).toLocaleString(),
      ...form.fields.map(field => {
        const value = response.responses[field.id];
        if (Array.isArray(value)) {
          return `"${value.join(', ')}"`;
        }
        return `"${value || ''}"`;
      })
    ];
    csvRows.push(row.join(','));
  });
  
  return csvRows.join('\n');
};

export const exportToJSON = (responses: any[]): string => {
  return JSON.stringify(responses, null, 2);
};

export const getFieldTypeIcon = (type: FormField['type']): string => {
  switch (type) {
    case 'text':
    case 'textarea':
      return '📝';
    case 'email':
      return '📧';
    case 'number':
      return '🔢';
    case 'multiple-choice':
      return '🔘';
    case 'dropdown':
      return '📋';
    case 'checkbox':
      return '☑️';
    case 'rating':
      return '⭐';
    case 'date':
      return '📅';
    case 'file-upload':
      return '📎';
    default:
      return '❓';
  }
};

export const generateShareableLink = (formId: string, baseUrl: string = ''): string => {
  return `${baseUrl}/form/${formId}`;
};

export const duplicateForm = (form: Form): Omit<Form, 'id' | 'created_at' | 'updated_at'> => {
  const fieldsWithNewIds = form.fields.map(field => ({
    ...field,
    id: uuidv4()
  }));

  return {
    ...form,
    title: `${form.title} (Copy)`,
    fields: fieldsWithNewIds,
    is_published: false
  };
};
