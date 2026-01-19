'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField, Form, FormSection } from '@/types/form';
import { Star, Upload, Calendar, ChevronLeft, ChevronRight, Check, X, FileText, Image } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { 
  uploadFile, 
  uploadMultipleFiles, 
  deleteFile, 
  FILE_TYPE_CONFIGS, 
  formatFileSize,
  validateFile,
  type FileUploadResult 
} from '@/lib/fileUpload';

interface FormRendererProps {
  form: Form;
  onSubmit: (data: Record<string, any>) => void;
  isSubmitting?: boolean;
  className?: string;
  isPreview?: boolean;
  theme?: {
    colors: {
      primary: string;
      secondary: string;
      tertiary: string;
      accent: string;
      background: string;
      surface: string;
      text: {
        primary: string;
        secondary: string;
        muted: string;
      };
      border: {
        default: string;
        focus: string;
        error: string;
      };
      button: {
        primary: {
          bg: string;
          hover: string;
          text: string;
        };
        secondary: {
          bg: string;
          hover: string;
          text: string;
          border: string;
        };
      };
      input: {
        bg: string;
        border: string;
        text?: string;
        focus: {
          border: string;
          ring: string;
        };
        placeholder: string;
      };
      rating: {
        active: string;
        inactive: string;
      };
      checkbox: {
        checked: string;
        unchecked: string;
      };
    };
  };
}

export default function FormRenderer({ 
  form, 
  onSubmit, 
  isSubmitting = false, 
  className = '',
  theme,
  isPreview = false 
}: FormRendererProps) {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [pendingFiles, setPendingFiles] = useState<Record<string, File[]>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, FileUploadResult[]>>({});
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});

  // Check if form has sections
  const hasSections = form.sections && form.sections.length > 0;
  
  // If form has no sections, render all fields in a single section
  const sections = hasSections ? form.sections! : [{
    id: 'default',
    title: form.title,
    description: form.description,
    order: 0
  }] as const;

  // Group fields by section
  const getFieldsForSection = (section: FormSection | { id: string; title: string; description: string; order: number }) => {
    if (section.id === 'default') {
      // If no sections defined, return all fields
      return form.fields;
    }
    return form.fields.filter(field => field.section_id === section.id);
  };

  // Create dynamic validation schema
  const createValidationSchema = (fields: FormField[]) => {
    const schemaFields: Record<string, any> = {};

    fields.forEach((field) => {
      let fieldSchema: any;

      switch (field.type) {
        case 'email':
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`).email('Please enter a valid email address');
          } else {
            fieldSchema = z.string().optional().refine((val) => !val || z.string().email().safeParse(val).success, 'Please enter a valid email address');
          }
          break;
        case 'number':
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`).refine((val) => !isNaN(Number(val)), 'Please enter a valid number');
          } else {
            fieldSchema = z.string().optional().refine((val) => !val || !isNaN(Number(val)), 'Please enter a valid number');
          }
          break;
        case 'checkbox':
          if (field.required) {
            fieldSchema = z.array(z.string()).min(1, `Please select at least one option for ${field.label}`);
          } else {
            fieldSchema = z.array(z.string()).optional();
          }
          break;
        case 'rating':
          if (field.required) {
            fieldSchema = z.number().min(1, 'Please select a rating').max(5);
          } else {
            fieldSchema = z.number().min(0).max(5).optional();
          }
          break;
        case 'date':
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`).refine((val) => !isNaN(Date.parse(val)), 'Please enter a valid date');
          } else {
            fieldSchema = z.string().optional().refine((val) => !val || !isNaN(Date.parse(val)), 'Please enter a valid date');
          }
          break;
        case 'file-upload':
          if (field.required) {
            const maxFiles = field.fileConfig?.maxFiles || 1;
            if (maxFiles === 1) {
              fieldSchema = z.string().min(1, `${field.label} is required`);
            } else {
              fieldSchema = z.array(z.string()).min(1, `At least one file is required for ${field.label}`);
            }
          } else {
            const maxFiles = field.fileConfig?.maxFiles || 1;
            if (maxFiles === 1) {
              fieldSchema = z.string().optional();
            } else {
              fieldSchema = z.array(z.string()).optional();
            }
          }
          break;
        case 'textarea':
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`);
          } else {
            fieldSchema = z.string().optional();
          }
          break;
        case 'multiple-choice':
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`);
          } else {
            fieldSchema = z.string().optional();
          }
          break;
        case 'dropdown':
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`);
          } else {
            fieldSchema = z.string().optional();
          }
          break;
        default: // text field
          if (field.required) {
            fieldSchema = z.string().min(1, `${field.label} is required`);
          } else {
            fieldSchema = z.string().optional();
          }
      }

      schemaFields[field.id] = fieldSchema;
    });

    return z.object(schemaFields);
  };

  const validationSchema = createValidationSchema(form.fields);
  const { control, handleSubmit, formState: { errors }, trigger, watch } = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'onChange',
    defaultValues: form.fields.reduce((acc, field) => {
      if (field.type === 'checkbox') {
        acc[field.id] = [];
      } else if (field.type === 'rating') {
        acc[field.id] = field.required ? 0 : 0; // Start with 0 for both required and optional
      } else {
        acc[field.id] = '';
      }
      return acc;
    }, {} as Record<string, any>)
  });

  const currentSection = sections[currentSectionIndex];
  const currentFields = getFieldsForSection(currentSection);
  const isLastSection = currentSectionIndex === sections.length - 1;

  const handleFileSelection = (fieldId: string, files: FileList | null, field: FormField) => {
    if (!files || files.length === 0) return;
    
    // Clear previous errors for this field
    setFileErrors(prev => {
      const updated = { ...prev };
      delete updated[fieldId];
      return updated;
    });
    
    const acceptedTypes = field.fileConfig?.acceptedTypes || 'all';
    const maxFiles = field.fileConfig?.maxFiles || 1;
    
    // Check file limit
    const currentFiles = pendingFiles[fieldId] || [];
    const totalFiles = currentFiles.length + files.length;
    
    if (totalFiles > maxFiles) {
      setFileErrors(prev => ({
        ...prev,
        [fieldId]: `You can only upload up to ${maxFiles} file(s) for this field.`
      }));
      return;
    }
    
    // Validate files
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];
    
    Array.from(files).forEach(file => {
      const error = validateFile(file, acceptedTypes);
      if (error) {
        invalidFiles.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });
    
    if (invalidFiles.length > 0) {
      setFileErrors(prev => ({
        ...prev,
        [fieldId]: `Some files are invalid:\n${invalidFiles.join('\n')}`
      }));
    }
    
    if (validFiles.length > 0) {
      // In preview mode, log the selection but still update UI for demonstration
      if (isPreview) {
        console.log('Preview mode: Files selected for field', fieldId, validFiles.map(f => f.name));
      }
      
      setPendingFiles(prev => ({
        ...prev,
        [fieldId]: [...(prev[fieldId] || []), ...validFiles]
      }));
    }
  };

  // Helper function to truncate long file names
  const truncateFileName = (fileName: string, maxLength: number = 25) => {
    if (fileName.length <= maxLength) return fileName;
    
    const extension = fileName.split('.').pop();
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
    const truncatedName = nameWithoutExt.substring(0, maxLength - extension!.length - 4) + '...';
    
    return `${truncatedName}.${extension}`;
  };

  const handleFileDelete = (fieldId: string, fileIndex: number) => {
    setPendingFiles(prev => {
      const updatedFiles = {
        ...prev,
        [fieldId]: prev[fieldId]?.filter((_, index) => index !== fileIndex) || []
      };
      return updatedFiles;
    });
    
    // Clear file errors when deleting files
    setFileErrors(prev => {
      const updated = { ...prev };
      delete updated[fieldId];
      return updated;
    });
  };

  const validateCurrentSection = async () => {
    if (!hasSections) return true; // No validation needed for single-page forms
    const fieldIds = currentFields.map(field => field.id);
    const isValid = await trigger(fieldIds as any);
    return isValid;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentSection();
    if (isValid) {
      setCompletedSections(prev => new Set([...prev, currentSectionIndex]));
      setCurrentSectionIndex(prev => Math.min(prev + 1, sections.length - 1));
    }
  };

  const handlePrevious = () => {
    setCurrentSectionIndex(prev => Math.max(prev - 1, 0));
  };

  const handleFormSubmit = async (data: Record<string, any>) => {
    // In preview mode, just show a mock success without actual submission
    if (isPreview) {
      setIsSubmittingForm(true);
      setTimeout(() => {
        setIsSubmittingForm(false);
        // Show mock success state briefly
        console.log('Preview mode: Form submission simulated', data);
      }, 1000);
      return;
    }
    
    setIsSubmittingForm(true);
    
    try {
      // Upload all pending files first
      const fileData: Record<string, any> = {};
      
      for (const [fieldId, files] of Object.entries(pendingFiles)) {
        if (files.length === 0) continue;
        
        const field = form.fields.find(f => f.id === fieldId);
        const acceptedTypes = field?.fileConfig?.acceptedTypes || 'all';
        const maxFiles = field?.fileConfig?.maxFiles || 1;
        
        const { successful, failed } = await uploadMultipleFiles(
          files,
          form.id,
          fieldId,
          acceptedTypes
        );
        
        if (failed.length > 0) {
          const errorMessages = failed.map(f => `${f.file.name}: ${f.error}`).join('\n');
          setFileErrors(prev => ({
            ...prev,
            'form-submission': `File upload failed:\n${errorMessages}`
          }));
          return;
        }
        
        if (successful.length > 0) {
          fileData[fieldId] = maxFiles === 1 
            ? successful[0].url 
            : successful.map(f => f.url);
        }
      }
      
      const formData = {
        ...data,
        ...fileData
      };
      
      onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
      setFileErrors(prev => ({
        ...prev,
        'form-submission': error instanceof Error ? error.message : 'Failed to submit form. Please try again.'
      }));
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // Get dynamic theme classes
  const getInputClasses = (hasError: boolean) => {
    if (theme) {
      return `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
        theme.colors.input.bg
      } ${
        theme.colors.input.border
      } ${
        theme.colors.input.focus.border
      } ${
        theme.colors.input.focus.ring
      } ${
        theme.colors.input.placeholder
      } ${
        theme.colors.input.text || theme.colors.text.primary
      } ${
        hasError ? theme.colors.border.error : ''
      }`;
    }
    return `w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
      hasError ? 'border-red-500' : 'border-slate-300'
    }`;
  };

  const getButtonClasses = (type: 'primary' | 'secondary' = 'primary') => {
    if (theme) {
      const buttonTheme = theme.colors.button[type];
      if (type === 'secondary') {
        const secButtonTheme = buttonTheme as { bg: string; hover: string; text: string; border: string; };
        return `px-6 py-3 rounded-xl font-medium transition-colors flex items-center space-x-2 border ${
          secButtonTheme.bg
        } ${
          secButtonTheme.hover
        } ${
          secButtonTheme.text
        } ${
          secButtonTheme.border
        }`;
      } else {
        return `px-6 py-3 rounded-xl font-medium transition-colors flex items-center space-x-2 ${
          buttonTheme.bg
        } ${
          buttonTheme.hover
        } ${
          buttonTheme.text
        }`;
      }
    }
    return `bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center space-x-2`;
  };

  const getTextClasses = (type: 'primary' | 'secondary' | 'muted' = 'primary') => {
    if (theme) {
      return theme.colors.text[type];
    }
    switch (type) {
      case 'secondary': return 'text-slate-700';
      case 'muted': return 'text-slate-500';
      default: return 'text-slate-900';
    }
  };

  const getSurfaceClasses = () => {
    return theme ? theme.colors.surface : 'bg-white';
  };

  const getBorderClasses = () => {
    return theme ? theme.colors.border.default : 'border-slate-300';
  };

  const getProgressClasses = () => {
    if (theme) {
      return {
        active: theme.colors.primary.replace('bg-', ''),
        inactive: theme.colors.border.default.replace('border-', 'bg-'),
        text: theme.colors.button.primary.text.replace('text-', ''),
        mutedText: theme.colors.text.muted.replace('text-', '')
      };
    }
    return {
      active: 'bg-blue-600',
      inactive: 'bg-slate-200', 
      text: 'text-white',
      mutedText: 'text-slate-500'
    };
  };

  const renderField = (field: FormField) => {
    const error = errors[field.id];

    switch (field.type) {
      case 'text':
      case 'email':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                type={field.type}
                value={value}
                onChange={onChange}
                placeholder={field.placeholder}
                className={getInputClasses(!!error)}
              />
            )}
          />
        );

      case 'textarea':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <textarea
                value={value}
                onChange={onChange}
                placeholder={field.placeholder}
                rows={4}
                className={`${getInputClasses(!!error)} resize-none`}
              />
            )}
          />
        );

      case 'number':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                type="number"
                value={value}
                onChange={onChange}
                placeholder={field.placeholder}
                className={getInputClasses(!!error)}
              />
            )}
          />
        );

      case 'multiple-choice':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <div className="space-y-3">
                {field.options?.map((option, index) => (
                  <label key={index} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name={field.id}
                      value={option}
                      checked={value === option}
                      onChange={() => onChange(option)}
                      className="w-4 h-4 border-slate-300 focus:ring-blue-500"
                    />
                    <span className={getTextClasses('primary')}>
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            )}
          />
        );

      case 'checkbox':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <div className="space-y-3">
                {field.options?.map((option, index) => (
                  <label key={index} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value?.includes(option) || false}
                      onChange={(e) => {
                        const currentValue = value || [];
                        if (e.target.checked) {
                          onChange([...currentValue, option]);
                        } else {
                          onChange(currentValue.filter((v: string) => v !== option));
                        }
                      }}
                      className="w-4 h-4 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <span className={getTextClasses('primary')}>
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            )}
          />
        );

      case 'dropdown':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <select
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                className={getInputClasses(!!error)}
              >
                <option value="" disabled>
                  {field.placeholder || 'Select an option...'}
                </option>
                {field.options?.map((option, index) => (
                  <option key={index} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}
          />
        );

      case 'rating':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => onChange(rating)}
                    className={`p-2 rounded-lg transition-colors ${
                      rating <= value 
                        ? 'text-yellow-500' 
                        : 'text-slate-300 hover:text-yellow-400'
                    }`}
                  >
                    <Star className="w-6 h-6 fill-current" />
                  </button>
                ))}
              </div>
            )}
          />
        );

      case 'date':
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => (
              <div className="relative">
                <input
                  type="date"
                  value={value}
                  onChange={onChange}
                  className={getInputClasses(!!error)}
                />
                <Calendar className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${getTextClasses('muted')}`} />
              </div>
            )}
          />
        );

      case 'file-upload':
        const acceptedTypes = field.fileConfig?.acceptedTypes || 'all';
        const maxFiles = field.fileConfig?.maxFiles || 1;
        const typeConfig = FILE_TYPE_CONFIGS[acceptedTypes];
        const currentFiles = pendingFiles[field.id] || [];
        
        return (
          <Controller
            name={field.id}
            control={control}
            render={({ field: { onChange, value } }) => {
              const updateFormValue = (files: File[]) => {
                const fileNames = files.map(f => f.name);
                onChange(maxFiles === 1 ? fileNames[0] || '' : fileNames);
              };

              return (
                <div className={`border-2 border-dashed rounded-xl p-6 ${getBorderClasses()} ${getSurfaceClasses()}`}>
                  {/* Upload Area */}
                  {(currentFiles.length < maxFiles) && (
                    <div className="text-center mb-4">
                      <input
                        type="file"
                        onChange={(e) => {
                          handleFileSelection(field.id, e.target.files, field);
                          // Update form value after file selection
                          if (e.target.files) {
                            const newFiles = Array.from(e.target.files);
                            const allFiles = [...currentFiles, ...newFiles];
                            updateFormValue(allFiles);
                          }
                        }}
                        className="hidden"
                        id={field.id}
                        accept={typeConfig.accept}
                        multiple={maxFiles > 1}
                        disabled={isSubmittingForm}
                      />
                      <label htmlFor={field.id} className={`cursor-pointer ${isSubmittingForm ? 'opacity-50' : ''}`}>
                        <Upload className={`w-8 h-8 mx-auto mb-2 ${getTextClasses('muted')}`} />
                        <p className={getTextClasses('secondary')}>
                          {isSubmittingForm ? 'Uploading files...' : `Click to select ${typeConfig.description.toLowerCase()}`}
                          {isPreview && <span className="block text-xs mt-1 text-blue-600 font-medium">(Preview mode - files won't be uploaded)</span>}
                        </p>
                        <p className={`text-xs mt-1 ${getTextClasses('muted')}`}>
                          Max {formatFileSize(typeConfig.maxSize)} per file
                          {maxFiles > 1 && ` • Up to ${maxFiles} files`}
                        </p>
                      </label>
                    </div>
                  )}
                  
                  {/* File List */}
                  {currentFiles.length > 0 && (
                    <div className="space-y-2">
                      {currentFiles.map((file, index) => (
                        <div 
                          key={index}
                          className={`flex items-center justify-between p-3 rounded-lg ${getSurfaceClasses()} border ${getBorderClasses()}`}
                        >
                          <div className="flex items-center space-x-3">
                            {file.type.startsWith('image/') ? (
                              <Image className={`w-5 h-5 ${getTextClasses('muted')}`} />
                            ) : (
                              <FileText className={`w-5 h-5 ${getTextClasses('muted')}`} />
                            )}
                            <div>
                              <p className={`text-sm font-medium ${getTextClasses('primary')}`} title={file.name}>
                                {truncateFileName(file.name)}
                              </p>
                              <p className={`text-xs ${getTextClasses('muted')}`}>
                                {formatFileSize(file.size)} • {isSubmittingForm ? 'Uploading...' : isPreview ? 'Preview mode' : 'Ready to upload'}
                              </p>
                            </div>
                          </div>
                          {!isSubmittingForm && (
                            <button
                              type="button"
                              onClick={() => {
                                handleFileDelete(field.id, index);
                                // Update form value after deletion
                                const remainingFiles = currentFiles.filter((_, i) => i !== index);
                                updateFormValue(remainingFiles);
                              }}
                              className={`p-1 rounded hover:bg-red-100 ${getTextClasses('muted')} hover:text-red-600 transition-colors`}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }}
          />
        );

      default:
        return null;
    }
  };

  // Get submit button configuration
  const submitButtonConfig = form.submit_button || form.theme?.submit_button || { text: 'Submit', icon: '' };
  const SubmitIcon = submitButtonConfig.icon && (LucideIcons as any)[submitButtonConfig.icon] 
    ? (LucideIcons as any)[submitButtonConfig.icon] 
    : null;

  return (
    <div className={`max-w-2xl mx-auto ${className}`}>
      {/* Form Title and Description */}
      <div className="mb-8 text-center">
        <h1 className={`text-3xl font-bold mb-3 ${getTextClasses('primary')}`}>
          {form.title}
        </h1>
        {form.description && (
          <p className={`text-lg ${getTextClasses('secondary')} max-w-2xl mx-auto`}>
            {form.description}
          </p>
        )}
      </div>

      {/* Progress Bar for Multi-Section Forms */}
      {hasSections && sections.length > 1 && (
        <div className="mb-8">
          <div className="flex items-center mb-4">
            {sections.map((section, index) => (
              <div
                key={section.id}
                className={`flex items-center ${index < sections.length - 1 ? 'flex-1' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors z-10 ${
                    index < currentSectionIndex || completedSections.has(index)
                      ? `${theme?.colors.primary || 'bg-green-500'} ${theme?.colors.button.primary.text || 'text-white'}`
                      : index === currentSectionIndex
                      ? `${theme?.colors.primary || 'bg-blue-600'} ${theme?.colors.button.primary.text || 'text-white'}`
                      : `${theme?.colors.border.default.replace('border-', 'bg-') || 'bg-slate-200'} ${theme?.colors.text.muted || 'text-slate-500'}`
                  }`}
                >
                  {completedSections.has(index) ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                {index < sections.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 transition-colors ${
                      index < currentSectionIndex 
                        ? theme?.colors.primary || 'bg-green-500'
                        : theme?.colors.border.default.replace('border-', 'bg-') || 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <h2 className={`text-xl font-semibold ${getTextClasses('primary')}`}>
              {currentSection.title}
            </h2>
            {currentSection.description && (
              <p className={`mt-1 ${getTextClasses('secondary')}`}>
                {currentSection.description}
              </p>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Current Section Fields */}
        <div className="space-y-6">
          {currentFields.map((field) => (
            <div key={field.id} className="space-y-2">
              <label className={`block text-sm font-medium ${getTextClasses('primary')}`}>
                {field.label}
                {field.required ? (
                  <span className="text-red-500 ml-1">*</span>
                ) : (
                  <span className={`text-sm font-normal ml-2 ${getTextClasses('muted')}`}>(Optional)</span>
                )}
              </label>
              
              {field.description && (
                <p className={`text-sm ${getTextClasses('muted')}`}>
                  {field.description}
                </p>
              )}
              
              {renderField(field)}
              
              {/* Display field-specific file errors */}
              {fileErrors[field.id] && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="whitespace-pre-line">{fileErrors[field.id]}</div>
                </div>
              )}
              
              {errors[field.id] && (
                <p className="text-sm text-red-600">{String(errors[field.id]?.message)}</p>
              )}
            </div>
          ))}
        </div>

        {/* Display form submission errors */}
        {fileErrors['form-submission'] && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="font-medium mb-2">Submission Error:</div>
            <div className="whitespace-pre-line">{fileErrors['form-submission']}</div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className={`flex justify-between items-center pt-6 border-t ${getBorderClasses()}`}>
          {hasSections ? (
            <>
              <button
                type="button"
                onClick={handlePrevious}
                disabled={currentSectionIndex === 0}
                className={`${getButtonClasses('secondary')} ${
                  currentSectionIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {isLastSection ? (
                <button
                  type="submit"
                  disabled={isSubmitting || isSubmittingForm}
                  className={`${getButtonClasses('primary')} ${
                    isSubmitting || isSubmittingForm ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting || isSubmittingForm ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    SubmitIcon && <SubmitIcon className="w-4 h-4" />
                  )}
                  <span>
                    {isPreview ? `${submitButtonConfig.text} (Preview)` : isSubmittingForm ? 'Uploading...' : isSubmitting ? 'Submitting...' : submitButtonConfig.text}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className={getButtonClasses('primary')}
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || isSubmittingForm}
                className={`${getButtonClasses('primary')} ${
                  isSubmitting || isSubmittingForm ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isSubmitting || isSubmittingForm ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  SubmitIcon && <SubmitIcon className="w-4 h-4" />
                )}
                <span>
                  {isPreview ? `${submitButtonConfig.text} (Preview)` : isSubmittingForm ? 'Uploading...' : isSubmitting ? 'Submitting...' : submitButtonConfig.text}
                </span>
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
