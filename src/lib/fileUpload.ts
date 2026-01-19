import { v4 as uuidv4 } from 'uuid';

export interface FileUploadResult {
  url: string;
  fileName: string;
  size: number;
  type: string;
}

export interface FileUploadError {
  file: File;
  error: string;
}

export const FILE_TYPE_CONFIGS = {
  all: {
    accept: '*/*',
    description: 'All file types',
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: undefined as string[] | undefined,
  },
  images: {
    accept: 'image/*',
    description: 'Images only (JPG, PNG, GIF, WebP)',
    maxSize: 1 * 1024 * 1024, // 1MB
    allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/avif'],
  },
  documents: {
    accept: '.pdf,.doc,.docx,.txt,.rtf',
    description: 'Documents only (PDF, DOC, DOCX, TXT)',
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/rtf'],
  },
};

export function validateFile(file: File, acceptedTypes: 'all' | 'images' | 'documents'): string | null {
  const config = FILE_TYPE_CONFIGS[acceptedTypes];
  
  // Check file size
  if (file.size > config.maxSize) {
    const maxSizeMB = config.maxSize / (1024 * 1024);
    return `File size exceeds ${maxSizeMB}MB limit`;
  }
  
  // Check file type for specific categories
  if (acceptedTypes !== 'all' && config.allowedTypes) {
    if (!config.allowedTypes.includes(file.type)) {
      return `File type not allowed. ${config.description}`;
    }
  }
  
  return null;
}

export async function uploadFile(
  file: File, 
  formId: string, 
  fieldId: string,
  acceptedTypes: 'all' | 'images' | 'documents' = 'all'
): Promise<FileUploadResult> {
  // Validate file
  const validationError = validateFile(file, acceptedTypes);
  if (validationError) {
    throw new Error(validationError);
  }
  
  try {
    // Create FormData for server upload
    const formData = new FormData();
    formData.append('file', file);
    formData.append('formId', formId);
    formData.append('fieldId', fieldId);
    formData.append('acceptedTypes', acceptedTypes);
    
    // Upload via API route (server-side with proper authentication)
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Upload failed');
    }
    
    return result as FileUploadResult;
  } catch (error) {
    console.error('File upload error:', error);
    throw error;
  }
}

export async function uploadMultipleFiles(
  files: FileList | File[], 
  formId: string, 
  fieldId: string,
  acceptedTypes: 'all' | 'images' | 'documents' = 'all'
): Promise<{
  successful: FileUploadResult[];
  failed: FileUploadError[];
}> {
  const fileArray = Array.from(files);
  const successful: FileUploadResult[] = [];
  const failed: FileUploadError[] = [];
  
  // Upload files concurrently
  const uploadPromises = fileArray.map(async (file) => {
    try {
      const result = await uploadFile(file, formId, fieldId, acceptedTypes);
      successful.push(result);
    } catch (error) {
      failed.push({
        file,
        error: error instanceof Error ? error.message : 'Upload failed',
      });
    }
  });
  
  await Promise.all(uploadPromises);
  
  return { successful, failed };
}

export async function deleteFile(fileUrl: string): Promise<void> {
  try {
    const response = await fetch('/api/upload/delete', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileUrl }),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Delete failed');
    }
  } catch (error) {
    console.error('File deletion error:', error);
    throw error;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}