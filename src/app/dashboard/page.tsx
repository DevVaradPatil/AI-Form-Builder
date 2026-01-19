"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import ReactPaginate from "react-paginate";
import Navbar from "@/components/DynamicNavbar";
import Footer from "@/components/Footer";
import Loading from "@/components/Loading";
import OverallAnalytics from "@/components/OverallAnalytics";
import { useToast } from "@/components/ToastProvider";
import { useForms, useDeleteForm } from "@/hooks/useForms";
import {
  Plus,
  Edit3,
  Eye,
  BarChart3,
  Trash2,
  Calendar,
  FileText,
  Users,
  Search,
  Grid3X3,
  List,
  Sparkles,
  TrendingUp,
  Clock,
  Share2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Form } from "@/types/form";
import Tooltip from "@/components/Tooltip";

// Dynamically import the dashboard content to prevent SSR hydration issues
const DashboardContent = dynamic(
  () => Promise.resolve(DashboardContentComponent),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pt-16">
        <div className="container mx-auto px-6 py-8">
          <Loading message="Loading dashboard..." />
        </div>
      </div>
    ),
  }
);

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pt-16">
      <Navbar />
      <DashboardContent />
      <Footer />
    </div>
  );
}

function DashboardContentComponent() {
  const { data: forms = [], isLoading, error } = useForms();
  const deleteFormMutation = useDeleteForm();
  const { showSuccess, showError } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const formsPerPage = 9;

  const filteredForms = forms.filter(
    (form) =>
      form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate pagination
  const offset = currentPage * formsPerPage;
  const currentForms = filteredForms.slice(offset, offset + formsPerPage);
  const pageCount = Math.ceil(filteredForms.length / formsPerPage);

  // Reset to first page when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(0);
  };

  const handlePageClick = (selectedItem: { selected: number }) => {
    setCurrentPage(selectedItem.selected);
  };

  const handleDeleteForm = async (formId: string) => {
    try {
      await deleteFormMutation.mutateAsync(formId);
      setShowDeleteModal(null);
      showSuccess("Form Deleted!", "The form has been permanently deleted");
    } catch (error) {
      console.error("Error deleting form:", error);
      showError(
        "Delete Failed",
        "Failed to delete the form. Please try again."
      );
    }
  };

  const copyFormLink = (formId: string) => {
    const url = `${window.location.origin}/form/${formId}`;
    navigator.clipboard.writeText(url);
    showSuccess("Link Copied!", "Form link has been copied to your clipboard");
  };

  const shareForm = async (form: Form) => {
    const url = `${window.location.origin}/form/${form.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: form.title,
          text: form.description || `Check out this form: ${form.title}`,
          url: url,
        });
      } catch (error) {
        // User cancelled share or share failed
        console.log("Share cancelled or failed:", error);
      }
    } else {
      // Fallback to copying link if Web Share API not supported
      copyFormLink(form.id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  if (error) {
    return (
      <div className="container mx-auto px-6 py-16">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">
            Something went wrong
          </h3>
          <p className="text-slate-600 mb-4">
            We couldn't load your forms. Please try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalForms = forms.length;
  const publishedForms = forms.filter((form) => form.is_published).length;
  const recentForms = forms.filter((form) => {
    const createdAt = new Date(form.created_at);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return createdAt > weekAgo;
  }).length;

  return (
    <div className="container mx-auto px-6 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8">
        <div className="mb-6 lg:mb-0">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-slate-600 text-lg">
            Manage your AI-powered forms and track responses
          </p>
        </div>
        <Link
          href="/dashboard/create"
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center space-x-2 w-fit"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Form</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">
                Total Forms
              </p>
              <p className="text-3xl font-bold text-slate-900">{totalForms}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Grid3X3 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">
                Published
              </p>
              <p className="text-3xl font-bold text-slate-900">
                {publishedForms}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">
                This Week
              </p>
              <p className="text-3xl font-bold text-slate-900">{recentForms}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search forms..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 font-medium"
          />
        </div>

        {/* View Toggle */}
        <div className="flex items-center space-x-2">
          <div className="bg-white border border-slate-200 rounded-xl p-1 flex">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "grid"
                  ? "bg-blue-100 text-blue-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "list"
                  ? "bg-blue-100 text-blue-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Forms Display */}
      {filteredForms.length === 0 ? (
        <div className="text-center py-16">
          {searchTerm ? (
            <div>
              <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                No forms found
              </h3>
              <p className="text-slate-600 mb-6">
                Try adjusting your search terms
              </p>
              <button
                onClick={() => handleSearchChange("")}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div>
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-12 h-12 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">
                Create your first form
              </h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto">
                Get started by creating an AI-powered form. Describe what you
                need and let our AI generate the perfect questions.
              </p>
              <Link
                href="/dashboard/create"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Create Your First Form</span>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Results Info */}
          <div className="flex justify-between items-center mb-6">
            <div className="text-sm text-slate-600">
              Showing {offset + 1}-
              {Math.min(offset + formsPerPage, filteredForms.length)} of{" "}
              {filteredForms.length} forms
              {searchTerm && (
                <span className="ml-2 text-blue-600">
                  (filtered from {forms.length} total)
                </span>
              )}
            </div>
            {pageCount > 1 && (
              <div className="text-sm text-slate-600">
                Page {currentPage + 1} of {pageCount}
              </div>
            )}
          </div>

          {/* Forms Grid/List */}
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
                : "space-y-4 mb-8"
            }
          >
            {currentForms.map((form) => (
              <div
                key={form.id}
                className={`bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all duration-200 group ${
                  viewMode === "list" ? "p-6" : "p-6"
                }`}
              >
                {viewMode === "grid" ? (
                  // Grid View
                  <div className="flex flex-col justify-between w-full h-full">
                    <div className="flex justify-between flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-semibold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {form.title}
                        </h3>
                        <div
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            form.is_published
                              ? "bg-green-100 text-green-800"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {form.is_published ? "Published" : "Draft"}
                        </div>
                      </div>

                      <p className="text-slate-600 text-sm mb-4 line-clamp-3">
                        {form.description || "No description"}
                      </p>

                      <div className="flex items-center justify-between text-sm text-slate-500 mb-6">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <FileText className="w-4 h-4" />
                            <span>{form.fields.length} fields</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>{form.response_count || 0} responses</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatDate(form.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link
                        href={`/editor/${form.id}`}
                        className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-center py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>Edit</span>
                      </Link>

                      {form.is_published && (
                        <Tooltip content="View Form" position="bottom">
                          <Link
                            href={`/form/${form.id}`}
                            target="_blank"
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Tooltip>
                      )}
                      <Tooltip content="View Responses" position="bottom">
                        <Link
                          href={`/results/${form.id}`}
                          className="bg-green-100 hover:bg-green-200 text-green-700 p-2 rounded-lg transition-colors"
                          // title="View responses"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </Link>
                      </Tooltip>

                      <Tooltip
                        content={
                          form.is_published
                            ? "Share Form"
                            : "Publish form to enable sharing"
                        }
                        position="bottom"
                      >
                        <button
                          onClick={() => shareForm(form)}
                          disabled={!form.is_published}
                          className={`p-2 rounded-lg transition-colors ${
                            form.is_published
                              ? "bg-purple-100 hover:bg-purple-200 text-purple-700"
                              : "bg-gray-100 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </Tooltip>

                      <Tooltip content="Delete Form" position="bottom">
                        <button
                          onClick={() => setShowDeleteModal(form.id)}
                          className="bg-red-100 hover:bg-red-200 text-red-700 p-2 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                ) : (
                  // List View
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {form.title}
                        </h3>
                        <div
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            form.is_published
                              ? "bg-green-100 text-green-800"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {form.is_published ? "Published" : "Draft"}
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm mb-2 line-clamp-1">
                        {form.description || "No description"}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-slate-500">
                        <div className="flex items-center space-x-1">
                          <FileText className="w-4 h-4" />
                          <span>{form.fields.length} fields</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{form.response_count || 0} responses</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>Created {formatDate(form.created_at)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Tooltip content="Edit Form" position="bottom">
                        <Link
                          href={`/editor/${form.id}`}
                          className="text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                      </Tooltip>
                      {form.is_published && (
                        <Tooltip content="View Form" position="bottom">
                          <Link
                            href={`/form/${form.id}`}
                            target="_blank"
                            className="text-slate-600 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Tooltip>
                      )}
                      <Tooltip content="View Responses" position="bottom">
                        <Link
                          href={`/results/${form.id}`}
                          className="text-green-600 hover:text-green-700 p-2 rounded-lg hover:bg-green-50 transition-colors"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </Link>
                      </Tooltip>
                      <Tooltip
                        content={
                          form.is_published
                            ? "Share Form"
                            : "Publish form to enable sharing"
                        }
                        position="bottom"
                      >
                        <button
                          onClick={() => shareForm(form)}
                          disabled={!form.is_published}
                          className={`p-2 rounded-lg transition-colors ${
                            form.is_published
                              ? "text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                              : "text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Delete Form" position="bottom">
                        <button
                          onClick={() => setShowDeleteModal(form.id)}
                          className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {pageCount > 1 && (
            <div className="flex justify-center mt-8">
              <ReactPaginate
                breakLabel="..."
                nextLabel={
                  <div className="flex items-center space-x-1">
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                }
                onPageChange={handlePageClick}
                pageRangeDisplayed={5}
                pageCount={pageCount}
                previousLabel={
                  <div className="flex items-center space-x-1">
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </div>
                }
                renderOnZeroPageCount={null}
                forcePage={currentPage}
                className="flex items-center space-x-2"
                pageClassName="flex"
                pageLinkClassName="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                previousClassName="flex"
                previousLinkClassName="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                nextClassName="flex"
                nextLinkClassName="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                breakClassName="flex"
                breakLinkClassName="px-3 py-2 text-sm font-medium text-slate-400"
                activeClassName="bg-blue-600 text-white rounded-lg"
                activeLinkClassName="!text-white"
                disabledClassName="opacity-50 cursor-not-allowed"
              />
            </div>
          )}
        </>
      )}

      {/* Overall Analytics Section */}
      {/* {filteredForms.length > 0 && (
        <div className="mt-12">
          <OverallAnalytics forms={forms} />
        </div>
      )} */}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-800/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Delete Form
              </h3>
              <p className="text-slate-600 mb-6">
                Are you sure you want to delete this form? This action cannot be
                undone and all responses will be lost.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-4 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteForm(showDeleteModal)}
                  disabled={deleteFormMutation.isPending}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  {deleteFormMutation.isPending ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
