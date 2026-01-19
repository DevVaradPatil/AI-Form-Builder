'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useForm, useSubmitFormResponse } from '@/hooks/useForms';
import ThemedFormRenderer from '@/components/ThemedFormRenderer';
import NoSSR from '@/components/NoSSR';
import Loading from '@/components/Loading';
import { useToast } from '@/components/ToastProvider';
import { CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function PublicFormPage() {
  const params = useParams();
  const formId = params.id as string;
  const { showError } = useToast();
  const { data: form, isLoading, error } = useForm(formId);
  const submitResponseMutation = useSubmitFormResponse(formId);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (data: Record<string, any>) => {
    try {
      // Remove file objects for now (in a real app, you'd upload these to storage)
      const { _files, ...responses } = data;
      
      await submitResponseMutation.mutateAsync(responses);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Failed to submit form:', error);
      showError('Submission Failed', 'Failed to submit form. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <Loading message="Loading form..." />
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Form Not Found</h1>
          <p className="text-gray-600 mb-6">
            The form you're looking for doesn't exist or has been removed.
          </p>
          <Link
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center space-x-2"
          >
            <span>Go to Homepage</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (!form.is_published) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Form Not Available</h1>
          <p className="text-gray-600 mb-6">
            This form is currently not published and cannot be accessed.
          </p>
          <Link
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center space-x-2"
          >
            <span>Go to Homepage</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
        <div className="text-center max-w-md mx-auto px-4">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h1>
          <p className="text-gray-600 mb-6">
            Your form has been submitted successfully. We appreciate your response.
          </p>
          <Link
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center space-x-2"
          >
            <span>Go to Homepage</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <NoSSR
        fallback={
          <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-16">
            <Loading message="Loading form..." />
          </div>
        }
      >
        <ThemedFormRenderer
          form={form}
          onSubmit={handleSubmit}
          isSubmitting={submitResponseMutation.isPending}
        />
      </NoSSR>
      
      {/* Powered by link positioned at bottom */}
      <div className="fixed bottom-4 right-4">
        <Link 
          href="/"
          className="inline-flex items-center text-gray-500 hover:text-blue-600 text-xs font-medium bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200"
        >
          <span>Powered by AI Form Builder</span>
          <ExternalLink className="w-3 h-3 ml-1" />
        </Link>
      </div>
    </>
  );
}
