"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/DynamicNavbar";
import Footer from "@/components/Footer";
import Loading from "@/components/Loading";
import ResponseAnalytics from "@/components/ResponseAnalytics";
import { useForm, useFormResponses } from "@/hooks/useForms";
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  BarChart3,
  Users,
  Eye,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CheckCircle2,
  Image,
  File,
  ZoomIn,
} from "lucide-react";
import { FormResponse } from "@/types/form";

// Dynamically import the results content to prevent SSR hydration issues
const ResultsContent = dynamic(() => Promise.resolve(ResultsContentComponent), {
  ssr: false,
  loading: () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Loading message="Loading responses..." />
    </div>
  ),
});

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pt-16">
      <Navbar />
      <ResultsContent />
      <Footer />
    </div>
  );
}

function ResultsContentComponent() {
  const params = useParams();
  const formId = params.id as string;
  const {
    data: form,
    isLoading: formLoading,
    error: formError,
  } = useForm(formId);
  const {
    data: responses,
    isLoading: responsesLoading,
    error: responsesError,
  } = useFormResponses(formId);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedResponse, setSelectedResponse] = useState<FormResponse | null>(
    null
  );
  const [currentView, setCurrentView] = useState<
    "summary" | "analytics" | "individual"
  >("summary");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Helper function to check if a URL is an image
  const isImageUrl = (url: string): boolean => {
    if (!url || typeof url !== "string") return false;
    const imageExtensions = [
      ".jpg",
      ".jpeg",
      ".png",
      ".gif",
      ".webp",
      ".bmp",
      ".svg",
      ".avif"
    ];
    const urlLower = url.toLowerCase();
    return (
      imageExtensions.some((ext) => urlLower.includes(ext)) ||
      url.includes("image")
    );
  };

  // Helper function to get file type from URL
  const getFileTypeFromUrl = (url: string): string => {
    if (!url || typeof url !== "string") return "File";
    const urlLower = url.toLowerCase();

    // Image types
    if (urlLower.includes(".jpg") || urlLower.includes(".jpeg"))
      return "JPEG Image";
    if (urlLower.includes(".png")) return "PNG Image";
    if (urlLower.includes(".gif")) return "GIF Image";
    if (urlLower.includes(".webp")) return "WebP Image";
    if (urlLower.includes(".bmp")) return "BMP Image";
    if (urlLower.includes(".svg")) return "SVG Image";
    if (urlLower.includes(".avif")) return "AVIF Image";

    // Document types
    if (urlLower.includes(".pdf")) return "PDF Document";
    if (urlLower.includes(".doc") || urlLower.includes(".docx"))
      return "Word Document";
    if (urlLower.includes(".xls") || urlLower.includes(".xlsx"))
      return "Excel Spreadsheet";
    if (urlLower.includes(".ppt") || urlLower.includes(".pptx"))
      return "PowerPoint Presentation";
    if (urlLower.includes(".txt")) return "Text File";

    // Archive types
    if (urlLower.includes(".zip")) return "ZIP Archive";
    if (urlLower.includes(".rar")) return "RAR Archive";
    if (urlLower.includes(".7z")) return "7-Zip Archive";

    // Other common types
    if (
      urlLower.includes(".mp4") ||
      urlLower.includes(".avi") ||
      urlLower.includes(".mov")
    )
      return "Video File";
    if (
      urlLower.includes(".mp3") ||
      urlLower.includes(".wav") ||
      urlLower.includes(".flac")
    )
      return "Audio File";
    if (urlLower.includes(".json")) return "JSON File";
    if (urlLower.includes(".xml")) return "XML File";
    if (urlLower.includes(".csv")) return "CSV File";

    return "File";
  };

  // Helper function to get original filename for download
  const getFileNameFromUrl = (url: string): string => {
    if (!url || typeof url !== "string") return "file";
    const parts = url.split("/");
    const fileName = parts[parts.length - 1];
    return fileName.split("?")[0] || "file";
  };

  // Helper function to download file
  const downloadFile = async (url: string, fileName?: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = fileName || getFileNameFromUrl(url);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Failed to download file:", error);
    }
  };

  // Component to render file display
  const FileDisplay = ({
    url,
    inline = false,
  }: {
    url: string;
    inline?: boolean;
  }) => {
    const isImage = isImageUrl(url);
    const fileType = getFileTypeFromUrl(url);
    const originalFileName = getFileNameFromUrl(url);

    if (isImage) {
      return (
        <div
          className={`${
            inline ? "inline-flex" : "flex"
          } items-center space-x-2`}
        >
          <div className="relative group w-12 h-12">
            {/* Image */}
            <img
              src={url}
              alt={fileType}
              className="w-12 h-12 object-cover rounded-lg cursor-pointer border border-gray-200 transition-transform duration-300 group-hover:scale-105"
              onClick={() => setImagePreview(url)}
              onError={(e) => {
                // Fallback for broken images
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />

            {/* Fallback if image fails */}
            <div
              className="hidden w-12 h-12 bg-gray-100 border border-gray-200 rounded-lg items-center justify-center cursor-pointer"
              onClick={() => setImagePreview(url)}
            >
              <Image className="w-6 h-6 text-gray-400" />
            </div>

            {/* Hover overlay */}
            <div
              className="absolute inset-0 bg-black/0 group-hover:bg-black/40 rounded-lg flex items-center justify-center transition-all cursor-pointer"
              onClick={() => setImagePreview(url)}
            >
              <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-medium text-gray-900">
              {fileType}
            </span>
            <div className="flex items-center space-x-2">
              {/* <button
                onClick={() => setImagePreview(url)}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Preview
              </button> */}
              <button
                onClick={() => downloadFile(url, originalFileName)}
                className="text-xs text-green-600 hover:text-green-800"
              >
                Download
              </button>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div
          className={`${
            inline ? "inline-flex" : "flex"
          } items-center space-x-2 bg-gray-50 rounded-lg p-2`}
        >
          <File className="w-8 h-8 text-gray-500 flex-shrink-0" />
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-medium text-gray-900">
              {fileType}
            </span>
            <button
              onClick={() => downloadFile(url, originalFileName)}
              className="text-xs text-blue-600 hover:text-blue-800 text-left"
            >
              Download
            </button>
          </div>
        </div>
      );
    }
  };

  // Component to render field value with file support
  const FieldValueDisplay = ({
    field,
    value,
    inline = false,
  }: {
    field: any;
    value: any;
    inline?: boolean;
  }) => {
    if (!value) return <span className="text-gray-500">No response</span>;

    // Handle file upload fields
    if (field.type === "file-upload") {
      if (Array.isArray(value)) {
        return (
          <div className={`space-y-2 ${inline ? "max-w-xs" : ""}`}>
            {value.map((url, index) => (
              <FileDisplay key={index} url={url} inline={inline} />
            ))}
          </div>
        );
      } else if (
        typeof value === "string" &&
        (value.startsWith("http") || value.startsWith("/"))
      ) {
        return <FileDisplay url={value} inline={inline} />;
      }
    }

    // Handle other field types
    if (Array.isArray(value)) {
      return <span>{value.join(", ")}</span>;
    }

    return <span>{value}</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    });
  };

  const exportToCSV = () => {
    if (!form || !responses || responses.length === 0) return;

    const headers = [
      "Submitted At",
      "IP Address",
      ...form.fields.map((field) => field.label),
    ];
    const csvContent = [
      headers.join(","),
      ...responses.map((response) =>
        [
          formatDate(response.submitted_at),
          response.ip_address || "Unknown",
          ...form.fields.map((field) => {
            const value = response.responses[field.id];
            if (Array.isArray(value)) {
              // For file uploads and multi-select, join with semicolons
              return `"${value.join("; ")}"`;
            }
            return `"${value || ""}"`;
          }),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.title}_responses.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const toggleRowExpansion = (responseId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(responseId)) {
      newExpanded.delete(responseId);
    } else {
      newExpanded.add(responseId);
    }
    setExpandedRows(newExpanded);
  };

  const filteredResponses =
    responses?.filter((response) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return Object.values(response.responses).some((value) =>
        String(value).toLowerCase().includes(searchLower)
      );
    }) || [];

  if (formLoading || responsesLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Loading message="Loading responses..." />
      </div>
    );
  }

  if (formError || responsesError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Error Loading Responses
          </h1>
          <p className="text-gray-600 mb-6">
            {formError?.message ||
              responsesError?.message ||
              "Failed to load form responses"}
          </p>
          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Form Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The form you're looking for doesn't exist or you don't have access
            to it.
          </p>
          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </Link>

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{form.title}</h1>
            <p className="text-gray-600 mt-2">{form.description}</p>
            <div className="flex items-center space-x-4 mt-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                <CheckCircle2 className="w-4 h-4 mr-1" />
                {responses?.length || 0} responses
              </span>
              <span className="text-sm text-gray-500">
                Created {new Date(form.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href={`/form/${formId}`}
              target="_blank"
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
            >
              <Eye className="w-4 h-4" />
              <span>View Form</span>
            </Link>

            {responses && responses.length > 0 && (
              <button
                onClick={exportToCSV}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1 inline-flex">
          <button
            onClick={() => setCurrentView("summary")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              currentView === "summary"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <FileText className="w-4 h-4 mr-2 inline" />
            Summary
          </button>
          <button
            onClick={() => setCurrentView("analytics")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              currentView === "analytics"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <BarChart3 className="w-4 h-4 mr-2 inline" />
            Analytics
          </button>
          <button
            onClick={() => setCurrentView("individual")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              currentView === "individual"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Eye className="w-4 h-4 mr-2 inline" />
            Individual
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {responses?.length || 0}
              </p>
              <p className="text-gray-600">Total Responses</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {form.fields.length}
              </p>
              <p className="text-gray-600">Form Fields</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Calendar className="w-8 h-8 text-purple-600 mr-3" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {responses && responses.length > 0
                  ? formatDate(responses[0].submitted_at).split(",")[0]
                  : "No data"}
              </p>
              <p className="text-gray-600">Latest Response</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content based on current view */}
      {currentView === "analytics" && responses && responses.length > 0 && (
        <ResponseAnalytics form={form} responses={responses} />
      )}

      {currentView === "summary" && (
        <>
          {/* Search and Filters */}
          {responses && responses.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search responses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!responses || responses.length === 0 ? (
            <div className="text-center py-12">
              <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                No responses yet
              </h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Your form hasn't received any responses yet. Share your form to
                start collecting data!
              </p>
              <Link
                href={`/form/${formId}`}
                target="_blank"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center space-x-2"
              >
                <Eye className="w-5 h-5" />
                <span>View Form</span>
              </Link>
            </div>
          ) : (
            /* Responses Table */
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Submitted
                      </th>
                      {form.fields.map((field) => (
                        <th
                          key={field.id}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {field.label}
                        </th>
                      ))}
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredResponses.map((response, index) => (
                      <tr
                        key={response.id}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(response.submitted_at)}
                        </td>
                        {form.fields.map((field) => (
                          <td
                            key={field.id}
                            className="px-6 py-4 text-sm text-gray-900 max-w-xs"
                          >
                            <FieldValueDisplay
                              field={field}
                              value={response.responses[field.id]}
                              inline={true}
                            />
                          </td>
                        ))}
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => setSelectedResponse(response)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {currentView === "individual" && responses && responses.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Individual Responses
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Browse through each response individually
            </p>
          </div>
          <div className="p-6">
            {filteredResponses.map((response, index) => (
              <div key={response.id} className="mb-6 last:mb-0">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-md font-medium text-gray-900">
                    Response #{index + 1}
                  </h4>
                  <span className="text-sm text-gray-500">
                    {formatDate(response.submitted_at)}
                  </span>
                </div>
                <div className="grid gap-4">
                  {form.fields.map((field) => (
                    <div
                      key={field.id}
                      className="border-l-4 border-blue-500 pl-4"
                    >
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field.label}
                      </label>
                      <div className="text-sm text-gray-900">
                        <FieldValueDisplay
                          field={field}
                          value={response.responses[field.id]}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {index < filteredResponses.length - 1 && (
                  <hr className="mt-6 border-gray-200" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Response Detail Modal */}
      {selectedResponse && (
        <div className="fixed inset-0 bg-gray-800/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Response Details
                </h3>
                <button
                  onClick={() => setSelectedResponse(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="border-b border-gray-200 pb-4">
                  <p className="text-sm text-gray-600">
                    Submitted: {formatDate(selectedResponse.submitted_at)}
                  </p>
                  {selectedResponse.ip_address && (
                    <p className="text-sm text-gray-600">
                      IP Address: {selectedResponse.ip_address}
                    </p>
                  )}
                </div>

                {form.fields.map((field) => (
                  <div key={field.id} className="border-b border-gray-200 pb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {field.label}
                    </label>
                    <div className="text-sm text-gray-900">
                      <FieldValueDisplay
                        field={field}
                        value={selectedResponse.responses[field.id]}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {imagePreview && (
        <div className="fixed inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative max-w-6xl max-h-[95vh] bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
            {/* Close button */}
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={() => setImagePreview(null)}
                className="bg-white hover:bg-gray-100 text-gray-600 hover:text-gray-800 rounded-full p-3 shadow-lg transition-colors border border-gray-200"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Image container */}
            <div className="p-6 flex flex-col items-center">
              <div className="relative bg-gray-50 rounded-xl p-4 border border-gray-200">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-sm"
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder-image.svg";
                    e.currentTarget.alt = "Image failed to load";
                  }}
                />
              </div>

              {/* Action buttons */}
              <div className="mt-6 flex justify-center space-x-4">
                <button
                  onClick={() =>
                    downloadFile(imagePreview, getFileNameFromUrl(imagePreview))
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
                <a
                  href={imagePreview}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors shadow-sm"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Original</span>
                </a>
              </div>

              {/* Image info */}
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  {getFileTypeFromUrl(imagePreview)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
