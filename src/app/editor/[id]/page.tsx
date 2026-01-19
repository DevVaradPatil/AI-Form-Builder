"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm, useUpdateForm } from "@/hooks/useForms";
import { supabase } from "@/lib/supabase/client";
import Navbar from "@/components/DynamicNavbar";
import Loading from "@/components/Loading";
import { useToast } from "@/components/ToastProvider";
import ThemeSelector from "@/components/ThemeSelector";
import ThemedFormRenderer from "@/components/ThemedFormRenderer";
import {
  ArrowLeft,
  Save,
  Eye,
  ExternalLink,
  Plus,
  Trash2,
  GripVertical,
  Upload,
  Copy,
  EyeOff,
  ChevronRight,
  ChevronLeft,
  LucideArrowUp,
  LucideArrowDown,
  Send,
  CheckCircle,
  ArrowRight,
  Check,
  Zap,
  Rocket,
  Star,
  Heart,
  ThumbsUp,
  Mail,
  MessageCircle,
  Plane,
  ChevronDown,
  FolderPlus,
  Layers,
  Circle,
} from "lucide-react";
import Link from "next/link";
import { FormField, FormSection } from "@/types/form";
import { v4 as uuidv4 } from "uuid";
import { getThemeById } from "@/data/themes";

// Popular submit button icons with their display names
const SUBMIT_BUTTON_ICONS = [
  { value: "", label: "No Icon", icon: null },
  { value: "Send", label: "Send", icon: Send },
  { value: "CheckCircle", label: "Check Circle", icon: CheckCircle },
  { value: "Check", label: "Check", icon: Check },
  { value: "ArrowRight", label: "Arrow Right", icon: ArrowRight },
  { value: "Upload", label: "Upload", icon: Upload },
  { value: "Save", label: "Save", icon: Save },
  { value: "Zap", label: "Lightning", icon: Zap },
  { value: "Rocket", label: "Rocket", icon: Rocket },
  { value: "Star", label: "Star", icon: Star },
  { value: "Heart", label: "Heart", icon: Heart },
  { value: "ThumbsUp", label: "Thumbs Up", icon: ThumbsUp },
  { value: "Mail", label: "Mail", icon: Mail },
  { value: "MessageCircle", label: "Message", icon: MessageCircle },
  { value: "Plane", label: "Plane", icon: Plane },
];

export default function FormEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const formId = params.id as string;

  const { data: form, isLoading, error } = useForm(formId);
  const updateFormMutation = useUpdateForm(formId);

  const [user, setUser] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [sections, setSections] = useState<FormSection[]>([]);
  const [isPublished, setIsPublished] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewMinimized, setIsPreviewMinimized] = useState(false);
  const [selectedThemeId, setSelectedThemeId] = useState("default");
  const [fieldToDelete, setFieldToDelete] = useState<string | null>(null);
  const [submitButtonText, setSubmitButtonText] = useState("Submit");
  const [submitButtonIcon, setSubmitButtonIcon] = useState("");
  const [isIconDropdownOpen, setIsIconDropdownOpen] = useState(false);
  const [showSectionsPanel, setShowSectionsPanel] = useState(false);
  const fieldRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/auth/signin");
        return;
      }

      setUser(session.user);
    };

    checkAuth();
  }, [router]);

  useEffect(() => {
    if (form) {
      setTitle(form.title);
      setDescription(form.description);
      setFields(form.fields);
      setSections(form.sections || []);
      setIsPublished(form.is_published);
      setSelectedThemeId(form.theme?.themeId || "default");

      // Try to get submit_button data from the dedicated column first, then from theme
      const submitButtonData = form.submit_button || form.theme?.submit_button;
      setSubmitButtonText(submitButtonData?.text || "Submit");
      setSubmitButtonIcon(submitButtonData?.icon || "");
    }
  }, [form]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isIconDropdownOpen) {
        const target = event.target as Element;
        if (!target.closest(".icon-dropdown")) {
          setIsIconDropdownOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isIconDropdownOpen]);

  // Helper function to get themed button classes
  const getThemedButtonClasses = () => {
    const theme = getThemeById(selectedThemeId);
    const buttonTheme = theme.colors.button.primary;

    return `px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-lg cursor-default transition-colors ${buttonTheme.bg} ${buttonTheme.hover} ${buttonTheme.text}`;
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateFormMutation.mutateAsync({
        title,
        description,
        fields,
        sections,
        is_published: isPublished,
        theme: {
          ...form?.theme,
          themeId: selectedThemeId,
        },
        submit_button: {
          text: submitButtonText,
          icon: submitButtonIcon,
        },
      });
      showSuccess("Form Saved!", "Your form has been saved successfully");
    } catch (error) {
      console.error("Failed to save form:", error);
      showError("Save Failed", "Failed to save form. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      await updateFormMutation.mutateAsync({
        title,
        description,
        fields,
        sections,
        is_published: true,
        theme: {
          ...form?.theme,
          themeId: selectedThemeId,
        },
        submit_button: {
          text: submitButtonText,
          icon: submitButtonIcon,
        },
      });
      setIsPublished(true);
      showSuccess(
        "Form Published!",
        "Your form is now live and accessible to the public"
      );
    } catch (error) {
      console.error("Failed to publish form:", error);
      showError("Publish Failed", "Failed to publish form. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnpublish = async () => {
    setIsSaving(true);
    try {
      await updateFormMutation.mutateAsync({
        title,
        description,
        fields,
        sections,
        is_published: false,
        theme: {
          ...form?.theme,
          themeId: selectedThemeId,
        },
        submit_button: {
          text: submitButtonText,
          icon: submitButtonIcon,
        },
      });
      setIsPublished(false);
      showSuccess("Form Unpublished!", "Your form is now private");
    } catch (error) {
      console.error("Failed to unpublish form:", error);
      showError(
        "Unpublish Failed",
        "Failed to unpublish form. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = async () => {
    if (!isPublished) return;

    const link = `${window.location.origin}/form/${formId}`;
    try {
      await navigator.clipboard.writeText(link);
      showSuccess("Link Copied!", "Form link copied to clipboard");
    } catch (error) {
      console.error("Failed to copy link:", error);
      showError("Copy Failed", "Failed to copy link. Please try again.");
    }
  };

  const addField = () => {
    const newField: FormField = {
      id: uuidv4(),
      type: "text",
      label: "",
      placeholder: "",
      required: false,
    };
    setFields([...fields, newField]);

    // Auto-scroll to new field after a brief delay
    setTimeout(() => {
      const element = fieldRefs.current[newField.id];
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);
  };

  const removeField = (fieldId: string) => {
    setFields(fields.filter((field) => field.id !== fieldId));
    delete fieldRefs.current[fieldId];
    setFieldToDelete(null); // Reset confirmation state
  };

  const handleDeleteClick = (fieldId: string) => {
    setFieldToDelete(fieldId);
  };

  const confirmDelete = (fieldId: string) => {
    removeField(fieldId);
  };

  const cancelDelete = () => {
    setFieldToDelete(null);
  };

  const updateField = (fieldId: string, updates: Partial<FormField>) => {
    setFields(
      fields.map((field) =>
        field.id === fieldId ? { ...field, ...updates } : field
      )
    );
  };

  const moveField = (fieldId: string, direction: "up" | "down") => {
    const currentIndex = fields.findIndex((field) => field.id === fieldId);
    if (currentIndex === -1) return;

    const newFields = [...fields];
    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex >= 0 && targetIndex < newFields.length) {
      [newFields[currentIndex], newFields[targetIndex]] = [
        newFields[targetIndex],
        newFields[currentIndex],
      ];
      setFields(newFields);
    }
  };

  // Section management functions
  const addSection = () => {
    const newSection: FormSection = {
      id: uuidv4(),
      title: "New Section",
      description: "",
      order: sections.length,
    };
    setSections([...sections, newSection]);
  };

  const removeSection = (sectionId: string) => {
    // Remove section
    setSections(sections.filter((section) => section.id !== sectionId));

    // Update fields to remove section assignment
    setFields(
      fields.map((field) =>
        field.section_id === sectionId
          ? { ...field, section_id: undefined }
          : field
      )
    );
  };

  const updateSection = (sectionId: string, updates: Partial<FormSection>) => {
    setSections(
      sections.map((section) =>
        section.id === sectionId ? { ...section, ...updates } : section
      )
    );
  };

  const assignFieldToSection = (
    fieldId: string,
    sectionId: string | undefined
  ) => {
    updateField(fieldId, { section_id: sectionId });
  };

  const moveSection = (sectionId: string, direction: "up" | "down") => {
    const currentIndex = sections.findIndex(
      (section) => section.id === sectionId
    );
    if (currentIndex === -1) return;

    const newSections = [...sections];
    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex >= 0 && targetIndex < newSections.length) {
      [newSections[currentIndex], newSections[targetIndex]] = [
        newSections[targetIndex],
        newSections[currentIndex],
      ];

      // Update order property
      newSections.forEach((section, index) => {
        section.order = index;
      });

      setSections(newSections);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Loading message="Loading form editor..." />
        </div>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Form Not Found
            </h2>
            <p className="text-gray-600 mb-4">
              The form you're trying to edit doesn't exist or you don't have
              permission to edit it.
            </p>
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col pt-16">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content - Left Side */}
        <div
          className={`flex-1 flex flex-col transition-all duration-300 ${
            isPreviewMinimized ? "mr-16" : "mr-[500px]"
          }`}
        >
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center space-x-4">
                <Link
                  href="/dashboard"
                  className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-white/60 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Form Editor
                  </h1>
                  <p className="text-gray-600">
                    Design and customize your form
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-xl font-semibold flex items-center space-x-2 shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? "Saving..." : "Save"}</span>
                </button>

                {isPublished ? (
                  <>
                    <button
                      onClick={handleCopyLink}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl font-medium flex items-center space-x-2 shadow-lg"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Link</span>
                    </button>
                    <Link
                      href={`/form/${formId}`}
                      target="_blank"
                      className="text-gray-600 hover:text-gray-900 p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={handleUnpublish}
                      disabled={isSaving}
                      className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-xl font-medium flex items-center space-x-2 shadow-lg"
                    >
                      <EyeOff className="w-4 h-4" />
                      <span>Unpublish</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handlePublish}
                    disabled={isSaving}
                    className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-xl font-semibold flex items-center space-x-2 shadow-lg"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Publish</span>
                  </button>
                )}
              </div>
            </div>

            {/* Editor Content */}
            <div
              className={`transition-all duration-300 ${
                isPreviewMinimized ? "w-full" : "w-full"
              }`}
            >
              {/* Form Settings */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  Form Settings
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Form Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500 font-medium"
                      placeholder="Enter form title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Theme
                    </label>
                    <ThemeSelector
                      selectedThemeId={selectedThemeId}
                      onThemeChange={setSelectedThemeId}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <div className="flex items-center h-12">
                      <div
                        className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium ${
                          isPublished
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {isPublished ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                            Published
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4 mr-1 text-yellow-600" />
                            Draft
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
                      placeholder="Enter form description (optional)"
                    />
                  </div>

                  {/* Submit Button Customization */}
                  <div className="lg:col-span-3 border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Submit Button Settings
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Button Text
                        </label>
                        <input
                          type="text"
                          value={submitButtonText}
                          onChange={(e) => setSubmitButtonText(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
                          placeholder="Submit"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Icon
                        </label>
                        <div className="relative icon-dropdown">
                          <button
                            type="button"
                            onClick={() =>
                              setIsIconDropdownOpen(!isIconDropdownOpen)
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 flex items-center justify-between hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              {(() => {
                                const selectedIcon = SUBMIT_BUTTON_ICONS.find(
                                  (icon) => icon.value === submitButtonIcon
                                );
                                const IconComponent = selectedIcon?.icon;
                                return (
                                  <>
                                    {IconComponent ? (
                                      <IconComponent className="w-5 h-5 text-gray-700" />
                                    ) : (
                                      <div className="w-5 h-5 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                                        <span className="text-xs text-gray-400">
                                          ∅
                                        </span>
                                      </div>
                                    )}
                                    <span className="font-medium text-gray-900">
                                      {selectedIcon?.label || "No Icon"}
                                    </span>
                                  </>
                                );
                              })()}
                            </div>
                            <ChevronDown
                              className={`w-5 h-5 text-gray-500 transition-transform ${
                                isIconDropdownOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {isIconDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-y-auto ring-1 ring-gray-200">
                              {SUBMIT_BUTTON_ICONS.map((iconOption) => {
                                const IconComponent = iconOption.icon;
                                return (
                                  <button
                                    key={iconOption.value}
                                    type="button"
                                    onClick={() => {
                                      setSubmitButtonIcon(iconOption.value);
                                      setIsIconDropdownOpen(false);
                                    }}
                                    className={`w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-2 transition-colors text-gray-900 font-medium border-b border-gray-100 last:border-b-0 ${
                                      submitButtonIcon === iconOption.value
                                        ? "bg-blue-50 text-blue-700 border-blue-500"
                                        : "hover:text-gray-700"
                                    } ${
                                      iconOption === SUBMIT_BUTTON_ICONS[0]
                                        ? "rounded-t-xl"
                                        : ""
                                    } ${
                                      iconOption ===
                                      SUBMIT_BUTTON_ICONS[
                                        SUBMIT_BUTTON_ICONS.length - 1
                                      ]
                                        ? "rounded-b-xl"
                                        : ""
                                    }`}
                                  >
                                    {IconComponent ? (
                                      <IconComponent
                                        className={`w-5 h-5 ${
                                          submitButtonIcon === iconOption.value
                                            ? "text-blue-600"
                                            : "text-gray-600"
                                        }`}
                                      />
                                    ) : (
                                      <div className="w-5 h-5 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                                        <span className="text-xs text-gray-400">
                                          ∅
                                        </span>
                                      </div>
                                    )}
                                    <span
                                      className={
                                        submitButtonIcon === iconOption.value
                                          ? "text-blue-700"
                                          : "text-gray-900"
                                      }
                                    >
                                      {iconOption.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Preview
                        </label>
                        <div className="flex h-12">
                          <button
                            type="button"
                            disabled
                            className={`${getThemedButtonClasses()} opacity-90`}
                          >
                            {(() => {
                              const selectedIcon = SUBMIT_BUTTON_ICONS.find(
                                (icon) => icon.value === submitButtonIcon
                              );
                              const IconComponent = selectedIcon?.icon;
                              return (
                                <>
                                  {IconComponent && (
                                    <IconComponent className="w-4 h-4" />
                                  )}
                                  <span>{submitButtonText || "Submit"}</span>
                                </>
                              );
                            })()}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sections Management */}
              <div className="bg-white mb-8 rounded-2xl shadow-sm border border-gray-200 p-8">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Form Sections
                    </h2>
                    <p className="text-sm text-gray-600 mt-1">
                      Create multi-step forms with sections. Leave empty for
                      single-page forms.
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setShowSectionsPanel(!showSectionsPanel)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-xl font-medium flex items-center space-x-2 transition-colors"
                    >
                      <Layers className="w-4 h-4" />
                      <span>
                        {showSectionsPanel ? "Hide" : "Show"} Sections
                      </span>
                    </button>
                    <button
                      onClick={addSection}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <FolderPlus className="w-5 h-5" />
                      <span>Add Section</span>
                    </button>
                  </div>
                </div>

                {showSectionsPanel && (
                  <div className="space-y-4 mb-6">
                    {sections.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Layers className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>
                          No sections yet. Create sections to build multi-step
                          forms.
                        </p>
                      </div>
                    ) : (
                      sections.map((section, index) => (
                        <div
                          key={section.id}
                          className="border border-gray-200 rounded-xl p-4 bg-purple-50/30 hover:bg-purple-50/50 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-lg text-sm font-medium">
                                Section {index + 1}
                              </span>
                              <div className="flex space-x-1">
                                <button
                                  onClick={() => moveSection(section.id, "up")}
                                  disabled={index === 0}
                                  className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <LucideArrowUp className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    moveSection(section.id, "down")
                                  }
                                  disabled={index === sections.length - 1}
                                  className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <LucideArrowDown className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <button
                              onClick={() => removeSection(section.id)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Section Title
                              </label>
                              <input
                                type="text"
                                value={section.title}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    title: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                placeholder="Section title"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Description (Optional)
                              </label>
                              <input
                                type="text"
                                value={section.description || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    description: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                placeholder="Section description"
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Fields */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Form Fields
                  </h2>
                  <button
                    onClick={addField}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add Field</span>
                  </button>
                </div>

                <div className="space-y-6">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      ref={(el) => {
                        fieldRefs.current[field.id] = el;
                      }}
                      className="border border-gray-200 rounded-xl p-6 bg-gray-50/50 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-sm">
                              {index + 1}
                            </span>
                          </div>
                          <div>
                            <span className="text-lg font-medium text-gray-900">
                              {field.label || "Untitled Field"}
                            </span>
                            <div className="text-sm text-gray-500 capitalize">
                              {field.type.replace("-", " ")} field
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => moveField(field.id, "up")}
                            disabled={index === 0}
                            className="text-gray-400 cursor-pointer hover:text-gray-600 disabled:opacity-30 p-2 rounded-lg hover:bg-white transition-colors"
                            title="Move up"
                          >
                            <LucideArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveField(field.id, "down")}
                            disabled={index === fields.length - 1}
                            className="text-gray-400 cursor-pointer hover:text-gray-600 disabled:opacity-30 p-2 rounded-lg hover:bg-white transition-colors"
                            title="Move down"
                          >
                            <LucideArrowDown className="w-4 h-4" />
                          </button>
                          <div className="relative cursor-pointer">
                            {fieldToDelete === field.id ? (
                              <div className="flex items-center space-x-1">
                                <button
                                  onClick={() => confirmDelete(field.id)}
                                  className="text-red-600 hover:text-red-800 px-2 py-1 text-xs bg-red-50 hover:bg-red-100 rounded border border-red-200 font-medium transition-colors"
                                  title="Confirm delete"
                                >
                                  Delete
                                </button>
                                <button
                                  onClick={cancelDelete}
                                  className="text-gray-600 hover:text-gray-800 px-2 py-1 text-xs bg-gray-50 hover:bg-gray-100 rounded border border-gray-200 font-medium transition-colors"
                                  title="Cancel"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleDeleteClick(field.id)}
                                className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                title="Delete field"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Field Label
                          </label>
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) =>
                              updateField(field.id, { label: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 font-medium"
                            placeholder="Enter field label"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Field Type
                          </label>
                          <select
                            value={field.type}
                            onChange={(e) =>
                              updateField(field.id, {
                                type: e.target.value as FormField["type"],
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                          >
                            <option value="text">Text Input</option>
                            <option value="textarea">Long Text</option>
                            <option value="email">Email</option>
                            <option value="number">Number</option>
                            <option value="multiple-choice">
                              Multiple Choice
                            </option>
                            <option value="dropdown">Dropdown</option>
                            <option value="checkbox">Checkboxes</option>
                            <option value="rating">Star Rating</option>
                            <option value="date">Date Picker</option>
                            <option value="file-upload">File Upload</option>
                          </select>
                        </div>

                        {(field.type === "text" ||
                          field.type === "textarea" ||
                          field.type === "email" ||
                          field.type === "number" ||
                          field.type === "dropdown") && (
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Placeholder Text
                            </label>
                            <input
                              type="text"
                              value={field.placeholder || ""}
                              onChange={(e) =>
                                updateField(field.id, {
                                  placeholder: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
                              placeholder="Enter placeholder text (optional)"
                            />
                          </div>
                        )}

                        {/* File Upload Configuration */}
                        {field.type === "file-upload" && (
                          <div className="md:col-span-2 bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <h4 className="font-medium text-gray-900 mb-4">File Upload Settings</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Accepted File Types
                                </label>
                                <select
                                  value={field.fileConfig?.acceptedTypes || 'all'}
                                  onChange={(e) =>
                                    updateField(field.id, {
                                      fileConfig: {
                                        acceptedTypes: e.target.value as 'all' | 'images' | 'documents',
                                        maxFiles: field.fileConfig?.maxFiles || 1
                                      }
                                    })
                                  }
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                                >
                                  <option value="all">All file types (5MB limit)</option>
                                  <option value="images">Images only (1MB limit)</option>
                                  <option value="documents">Documents only (5MB limit)</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                  {field.fileConfig?.acceptedTypes === 'images' 
                                    ? 'JPG, PNG, GIF, WebP - Max 1MB per file'
                                    : field.fileConfig?.acceptedTypes === 'documents'
                                    ? 'PDF, DOC, DOCX, TXT - Max 5MB per file'
                                    : 'Any file type - Max 5MB per file'
                                  }
                                </p>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Maximum Files
                                </label>
                                <select
                                  value={field.fileConfig?.maxFiles || 1}
                                  onChange={(e) =>
                                    updateField(field.id, {
                                      fileConfig: {
                                        acceptedTypes: field.fileConfig?.acceptedTypes || 'all',
                                        maxFiles: parseInt(e.target.value)
                                      }
                                    })
                                  }
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                                >
                                  <option value={1}>1 file</option>
                                  <option value={2}>2 files</option>
                                  <option value={3}>3 files</option>
                                  <option value={5}>5 files</option>
                                  <option value={10}>10 files</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                  Maximum number of files users can upload
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Field Description
                          </label>
                          <textarea
                            value={field.description || ""}
                            onChange={(e) =>
                              updateField(field.id, {
                                description: e.target.value,
                              })
                            }
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
                            placeholder="Enter field description to help users understand what to enter (optional)"
                          />
                        </div>

                        {(field.type === "multiple-choice" ||
                          field.type === "dropdown" ||
                          field.type === "checkbox") && (
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Options{" "}
                              <span className="text-gray-500 text-xs">
                                (one per line)
                              </span>
                            </label>
                            <textarea
                              value={field.options?.join("\n") || ""}
                              onChange={(e) => {
                                const lines = e.target.value.split("\n");
                                updateField(field.id, {
                                  options: lines.filter(
                                    (opt) =>
                                      opt.trim() !== "" ||
                                      lines.indexOf(opt) === lines.length - 1
                                  ),
                                });
                              }}
                              onKeyDown={(e) => {
                                e.stopPropagation();
                              }}
                              rows={4}
                              style={{ resize: "vertical" }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
                              placeholder="Option 1&#10;Option 2&#10;Option 3"
                            />
                          </div>
                        )}

                        <div className="flex items-center space-x-4">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) =>
                                updateField(field.id, {
                                  required: e.target.checked,
                                })
                              }
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label className="ml-2 block text-sm font-medium text-gray-700">
                              Required field
                            </label>
                          </div>
                        </div>

                        {/* Section Assignment */}
                        {sections.length > 0 && (
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Assign to Section
                            </label>
                            <select
                              value={field.section_id || ""}
                              onChange={(e) =>
                                assignFieldToSection(
                                  field.id,
                                  e.target.value || undefined
                                )
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900"
                            >
                              <option value="">No Section (Single Page)</option>
                              {sections.map((section) => (
                                <option key={section.id} value={section.id}>
                                  {section.title ||
                                    `Section ${sections.indexOf(section) + 1}`}
                                </option>
                              ))}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                              Assign this field to a section for multi-step
                              forms, or leave unassigned for single-page forms.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {fields.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Plus className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No fields yet
                      </h3>
                      <p className="text-gray-500 mb-4">
                        Get started by adding your first form field
                      </p>
                      <button
                        onClick={addField}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium"
                      >
                        Add Your First Field
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Drawer - Fixed Right Side */}
        <div
          className={`fixed top-16 right-0 bottom-0 bg-white shadow-xl border-l border-gray-200 flex flex-col transition-all duration-300 z-40 ${
            isPreviewMinimized ? "w-16" : "w-[500px]"
          }`}
        >
          {/* Preview Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
            {!isPreviewMinimized && (
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Live Preview
                </h2>
              </div>
            )}
            <button
              onClick={() => setIsPreviewMinimized(!isPreviewMinimized)}
              className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-white/60 transition-colors"
              title={isPreviewMinimized ? "Expand preview" : "Minimize preview"}
            >
              {isPreviewMinimized ? (
                <ChevronLeft className="w-5 h-5" />
              ) : (
                <ChevronRight className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Preview Content */}
          {!isPreviewMinimized && (
            <div className="flex-1 overflow-y-auto">
              {fields.length > 0 ? (
                <ThemedFormRenderer
                  form={{
                    id: formId,
                    title,
                    description,
                    fields,
                    sections,
                    created_by: user?.id || "",
                    created_at: "",
                    updated_at: "",
                    is_published: isPublished,
                    theme: { themeId: selectedThemeId },
                    submit_button: {
                      text: submitButtonText,
                      icon: submitButtonIcon,
                    },
                  }}
                  isPreview={true}
                  className="min-h-full"
                />
              ) : (
                <div className="text-center py-12 text-gray-400 bg-white h-full flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Eye className="w-8 h-8 text-gray-400" />
                  </div>
                  <p>Add fields to see preview</p>
                </div>
              )}
            </div>
          )}

          {/* Minimized state - just the eye icon */}
          {isPreviewMinimized && (
            <div className="flex-1 flex items-center justify-center">
              <div className="transform -rotate-90">
                <Eye className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
