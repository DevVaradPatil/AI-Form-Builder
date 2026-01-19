import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Form, FormSchema, FormResponse, GeminiFormResponse } from '@/types/form';

const API_BASE = '/api';

// Form-related API functions
const formsApi = {
  generateForm: async (prompt: string): Promise<GeminiFormResponse> => {
    const response = await fetch(`${API_BASE}/forms/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to generate form');
    }
    
    return response.json();
  },

  getForms: async (): Promise<Form[]> => {
    const response = await fetch(`${API_BASE}/forms`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch forms');
    }
    
    return response.json();
  },

  getForm: async (id: string): Promise<Form> => {
    const response = await fetch(`${API_BASE}/forms/${id}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch form');
    }
    
    return response.json();
  },

  createForm: async (formData: FormSchema): Promise<Form> => {
    const response = await fetch(`${API_BASE}/forms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create form');
    }
    
    return response.json();
  },

  updateForm: async (id: string, formData: Partial<Form>): Promise<Form> => {
    const response = await fetch(`${API_BASE}/forms/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update form');
    }
    
    return response.json();
  },

  deleteForm: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/forms/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete form');
    }
  },

  getFormResponses: async (formId: string): Promise<FormResponse[]> => {
    const response = await fetch(`${API_BASE}/forms/${formId}/responses`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch form responses');
    }
    
    return response.json();
  },

  submitFormResponse: async (formId: string, responses: Record<string, any>): Promise<{ message: string; id: string }> => {
    const response = await fetch(`${API_BASE}/forms/${formId}/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responses }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit form response');
    }
    
    return response.json();
  },
};

// React Query hooks
export function useGenerateForm() {
  return useMutation({
    mutationFn: formsApi.generateForm,
  });
}

export function useForms() {
  return useQuery({
    queryKey: ['forms'],
    queryFn: formsApi.getForms,
  });
}

export function useForm(id: string) {
  return useQuery({
    queryKey: ['forms', id],
    queryFn: () => formsApi.getForm(id),
    enabled: !!id,
  });
}

export function useCreateForm() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: formsApi.createForm,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forms'] });
    },
  });
}

export function useUpdateForm(id: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (formData: Partial<Form>) => formsApi.updateForm(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forms'] });
      queryClient.invalidateQueries({ queryKey: ['forms', id] });
    },
  });
}

export function useDeleteForm() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: formsApi.deleteForm,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forms'] });
    },
  });
}

export function useFormResponses(formId: string) {
  return useQuery({
    queryKey: ['forms', formId, 'responses'],
    queryFn: () => formsApi.getFormResponses(formId),
    enabled: !!formId,
  });
}

export function useSubmitFormResponse(formId: string) {
  return useMutation({
    mutationFn: (responses: Record<string, any>) => formsApi.submitFormResponse(formId, responses),
  });
}
