'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/DynamicNavbar';
import Footer from '@/components/Footer';
import { useToast } from '@/components/ToastProvider';
import { useGenerateForm, useCreateForm } from '@/hooks/useForms';
import { convertGeminiToFormSchema } from '@/lib/formUtils';
import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import ThemedFormRenderer from '@/components/ThemedFormRenderer';

export default function CreateFormPage() {
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const [prompt, setPrompt] = useState('');
  const [step, setStep] = useState<'prompt' | 'preview' | 'created'>('prompt');
  const [generatedForm, setGeneratedForm] = useState<any>(null);
  
  const generateFormMutation = useGenerateForm();
  const createFormMutation = useCreateForm();

  const handleGenerateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!prompt.trim()) {
      showError('Form Description Required', 'Please enter a description for your form');
      return;
    }

    try {
      const result = await generateFormMutation.mutateAsync(prompt);
      const formSchema = convertGeminiToFormSchema(result);
      setGeneratedForm(formSchema);
      setStep('preview');
      showSuccess('Form Generated!', 'Your AI-powered form has been generated successfully');
    } catch (error) {
      console.error('Failed to generate form:', error);
      showError('Generation Failed', 'Failed to generate form. Please try again.');
    }
  };

  const handleCreateForm = async () => {
    if (!generatedForm) return;

    try {
      const createdForm = await createFormMutation.mutateAsync(generatedForm);
      showSuccess('Form Created!', 'Your form has been created and is ready for editing');
      router.push(`/editor/${createdForm.id}`);
    } catch (error) {
      console.error('Failed to create form:', error);
      showError('Creation Failed', 'Failed to create form. Please try again.');
    }
  };

  const examplePrompts = [
    "Customer feedback survey for a coffee shop",
    "Employee satisfaction survey for remote workers", 
    "Event registration form for a tech conference",
    "Product feedback form for a mobile app",
    "Contact form for a consulting business",
    "Job application form for a marketing position"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pt-16">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4 font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Create New Form</h1>
              <p className="text-slate-600">Powered by Gemini 2.5 Flash - Describe what you need and let AI do the rest</p>
            </div>
            <div className="hidden md:flex items-center space-x-2 bg-white px-4 py-2 rounded-xl border border-slate-200">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-slate-700">AI-Powered</span>
            </div>
          </div>
        </div>

        {step === 'prompt' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Input Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Describe Your Form</h2>
                <p className="text-slate-600 text-sm">
                  Be specific about the purpose, target audience, and information you need to collect.
                </p>
              </div>

              <form onSubmit={handleGenerateForm} className="space-y-4">
                <div>
                  <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-2">
                    Form Description
                  </label>
                  <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-3 border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-900 placeholder-slate-500 resize-none"
                    placeholder="Example: Customer feedback survey for a coffee shop. I want to collect information about visit frequency, favorite drinks, service rating, and suggestions for improvement."
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={generateFormMutation.isPending || !prompt.trim()}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-2 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {generateFormMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Generating Form...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Generate Form with AI</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Example Prompts Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Quick Start Examples</h3>
                <p className="text-slate-600 text-sm">Click any example to get started instantly</p>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {examplePrompts.map((example, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="w-full text-left p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 text-sm text-slate-700 hover:text-blue-700 group"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 group-hover:bg-blue-600 transition-colors"></div>
                      <span className="font-medium">{example}</span>
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <Sparkles className="w-3 h-3" />
                  <span>Powered by Google Gemini 2.5 Flash</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'preview' && generatedForm && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Preview Your Form</h2>
                <p className="text-slate-600">
                  Review the AI-generated form below. You can customize it further after creating it.
                </p>
              </div>

              <div className="max-w-4xl mx-auto">
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                  <ThemedFormRenderer
                    form={{
                      id: 'preview',
                      title: generatedForm.title,
                      description: generatedForm.description,
                      fields: generatedForm.fields,
                      sections: generatedForm.sections || [],
                      created_by: '',
                      created_at: '',
                      updated_at: '',
                      is_published: false,
                      theme: { themeId: 'default' },
                      submit_button: {
                        text: 'Submit',
                        icon: ''
                      }
                    }}
                    isPreview={true}
                    className="min-h-[400px] max-h-96 overflow-y-auto"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setStep('prompt')}
                className="px-6 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
              >
                Back to Edit
              </button>
              <button
                onClick={handleCreateForm}
                disabled={createFormMutation.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center space-x-2 disabled:cursor-not-allowed disabled:transform-none"
              >
                {createFormMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Create Form</span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  );
}
