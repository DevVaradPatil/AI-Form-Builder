import { FormField, FormSchema, FormSection, GeminiFormResponse } from '@/types/form';
import { v4 as uuidv4 } from 'uuid';

/**
 * Convert Gemini AI response to our form schema format
 */
export function convertGeminiToFormSchema(geminiResponse: GeminiFormResponse): FormSchema {
  const fieldsWithIds: FormField[] = geminiResponse.fields.map((field) => ({
    ...field,
    id: uuidv4(),
  }));

  // Convert sections if they exist
  const sectionsWithIds: FormSection[] = geminiResponse.sections?.map((section) => ({
    ...section,
    id: uuidv4(),
  })) || [];

  // If sections exist, update field section_ids to use the new section IDs
  if (sectionsWithIds.length > 0) {
    fieldsWithIds.forEach(field => {
      if (field.section_id) {
        // Convert section_0, section_1, etc. to actual section IDs
        const sectionIndex = parseInt(field.section_id.replace('section_', ''));
        if (!isNaN(sectionIndex) && sectionsWithIds[sectionIndex]) {
          field.section_id = sectionsWithIds[sectionIndex].id;
        }
      }
    });
  }

  return {
    title: geminiResponse.title,
    description: geminiResponse.description,
    fields: fieldsWithIds,
    sections: sectionsWithIds,
  };
}

/**
 * Validate form field configuration
 */
export function validateFormField(field: FormField): string[] {
  const errors: string[] = [];

  if (!field.label || field.label.trim().length === 0) {
    errors.push('Field label is required');
  }

  if (!field.type) {
    errors.push('Field type is required');
  }

  const validTypes = ['text', 'textarea', 'email', 'number', 'multiple-choice', 'dropdown', 'checkbox', 'rating', 'date', 'file-upload'];
  if (field.type && !validTypes.includes(field.type)) {
    errors.push(`Invalid field type: ${field.type}`);
  }

  if ((field.type === 'multiple-choice' || field.type === 'dropdown' || field.type === 'checkbox') && (!field.options || field.options.length === 0)) {
    errors.push(`Field type "${field.type}" requires options`);
  }

  return errors;
}

/**
 * Validate entire form schema
 */
export function validateFormSchema(schema: FormSchema): string[] {
  const errors: string[] = [];

  if (!schema.title || schema.title.trim().length === 0) {
    errors.push('Form title is required');
  }

  if (!schema.description || schema.description.trim().length === 0) {
    errors.push('Form description is required');
  }

  if (!schema.fields || schema.fields.length === 0) {
    errors.push('Form must have at least one field');
  }

  schema.fields.forEach((field, index) => {
    const fieldErrors = validateFormField(field as FormField);
    fieldErrors.forEach(error => {
      errors.push(`Field ${index + 1}: ${error}`);
    });
  });

  return errors;
}

/**
 * Generate a shareable URL for a form
 */
export function generateFormUrl(formId: string, baseUrl?: string): string {
  const base = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${base}/form/${formId}`;
}

/**
 * Extract field values from form responses for export
 */
export function extractResponsesForExport(responses: any[], fields: FormField[]) {
  return responses.map(response => {
    const extractedData: any = {
      'Submitted At': new Date(response.submitted_at).toLocaleString(),
      'IP Address': response.ip_address || 'Unknown',
    };

    fields.forEach(field => {
      const value = response.responses[field.id];
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          extractedData[field.label] = value.join(', ');
        } else {
          extractedData[field.label] = value.toString();
        }
      } else {
        extractedData[field.label] = '';
      }
    });

    return extractedData;
  });
}

/**
 * Convert data to CSV format
 */
export function convertToCSV(data: any[]): string {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Escape commas and quotes in CSV
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    )
  ];

  return csvRows.join('\n');
}

/**
 * Download data as file
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Get field type display name
 */
export function getFieldTypeDisplayName(type: FormField['type']): string {
  const displayNames: Record<FormField['type'], string> = {
    'text': 'Text Input',
    'textarea': 'Long Text',
    'email': 'Email',
    'number': 'Number',
    'multiple-choice': 'Multiple Choice',
    'dropdown': 'Dropdown',
    'checkbox': 'Checkboxes',
    'rating': 'Rating',
    'date': 'Date',
    'file-upload': 'File Upload',
  };

  return displayNames[type] || type;
}
