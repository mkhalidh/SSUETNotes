import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Helmet } from "react-helmet";
import {
  BookOpenIcon,
  ArrowDownTrayIcon,
  StarIcon,
  EyeIcon,
  
} from "@heroicons/react/24/outline";
import { useNavigate } from 'react-router-dom';


import Loader from "../Loader/CustomLoader";
import StudentSectionHeader from "../../layout/student/StudentSectionHeader";

const semesters = ["", "1", "2", "3", "4", "5", "6", "7", "8"];
const PAGE_SIZE = 9;

const Notes = ({ token }) => {
  const [notes, setNotes] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [technology, setTechnology] = useState("");
  const [subject, setSubject] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [loadingPage, setLoadingPage] = useState(false);

  const navigate = useNavigate();
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 500); // 1 second
  
    return () => clearTimeout(timer);
  }, []);

  
  // Fetch Notes
  const fetchNotes = useCallback(
    async (pageToFetch = 1) => {
      setError(null);

      // Show main loader on first fetch OR filter change
      if (pageToFetch === 1) setLoading(true);
      else setLoadingPage(true);

      try {
        const params = new URLSearchParams();
        params.append("fileType", "note");
        params.append("sort", "-createdAt");
        params.append("page", pageToFetch);
        params.append("limit", PAGE_SIZE);

        if (search) params.append("search", search);
        if (semester) params.append("semester", semester);
        if (technology) params.append("technology", technology);
        if (subject) params.append("subject", subject);

        const res = await axios.get(
          `/api/teacher-content/public/filter?${params.toString()}`
        );

        const newNotes = res.data?.data || [];
        const totalCount = res.data?.total || 0;

        setTotal(totalCount);
        setHasMore(newNotes.length === PAGE_SIZE);

        if (pageToFetch === 1) {
          setNotes(newNotes); // reset list
        } else {
          setNotes((prev) => [...prev, ...newNotes]); // append
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load notes");
      } finally {
        setLoading(false);
        setLoadingPage(false);
      }
    },
    [search, semester, technology, subject]
  );

  
 // Trigger fetch only after initial loading delay
useEffect(() => {
  if (!initialLoading) {
    fetchNotes(page);
  }
}, [page, fetchNotes, initialLoading]);


  // Handle Filter Apply
  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    fetchNotes(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setSemester("");
    setTechnology("");
    setSubject("");
    setPage(1);
    fetchNotes(1);
  };

  // Save Note
  const handleSaveNote = async (noteId) => {
    if (!token) return alert("Please log in to save notes.");
    setSavingId(noteId);
    try {
      await axios.post(
        `/api/users/save/note/${noteId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Note saved successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save note.");
    } finally {
      setSavingId(null);
    }
  };

  // Preview Note
  const handlePreviewNavigate = (noteId) => {
    navigate(`/student/notes/${noteId}`);

  };

  // Download Note
  const handleDownloadNote = async (noteId) => {
    if (!token) return alert("Please log in to download notes.");
    setDownloadingId(noteId);
    try {
      const res = await axios.get(`/api/teacher-content/download/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "note.pdf");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to download note.");
    } finally {
      setDownloadingId(null);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="w-full relative">
      <Helmet>
        <title>Notes | Student Dashboard | SSUET Notes Platform</title>
      </Helmet>
      {/* Initial Fullscreen Loading */}
{initialLoading && (
  <Loader fullScreen text="Loading Videos..." />
)}

     
   

      <StudentSectionHeader
        title="Notes"
        subtitle="Browse, search and download study notes"
        icon={BookOpenIcon}
      />

      {/* Filters */}
      <form
        className="dark-card p-6 mb-8"
        onSubmit={handleApplyFilters}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search notes..."
            className="dark-input w-full px-4 py-2"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="dark-input w-full px-4 py-2 appearance-none shadow-sm"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option value="">All Semesters</option>
            {semesters.slice(1).map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Technology"
            className="dark-input w-full px-4 py-2"
            value={technology}
            onChange={(e) => setTechnology(e.target.value)}
          />
          <input
            type="text"
            placeholder="Subject"
            className="dark-input w-full px-4 py-2"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="px-6 py-2 bg-[#3b82f6] text-white rounded-lg font-semibold hover:bg-[#2563eb]"
          >
            Apply Filters
          </button>
          <button
            type="button"
            className="px-6 py-2 dark-button"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        </div>
      </form>
 {/* Loader Overlay */}
      {/* {loading && <Loader  text="Loading..." />} */}

      {/* Notes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[200px]">
        {loadingPage ? (
          <Loader fullScreen text="Loading..." />
        ) : error ? (
          <div className="col-span-full text-center text-red-400 py-10">
            {error}
          </div>
        ) : notes.length === 0 ? (
          <div className="col-span-full text-center text-[#a0a0a0] py-10">
            No notes available.
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note._id}
              className="dark-card p-6 flex flex-col h-full hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center gap-2 mb-2">
                <StarIcon className="w-5 h-5 text-yellow-400" />
                <span className="font-semibold text-lg text-white">
                  {note.title}
                </span>
              </div>
              <div className="text-[#a0a0a0] mb-2">
                {note.description || "No description available."}
              </div>
              <div className="text-sm text-[#a0a0a0] mb-1">
                Technology:{" "}
                <span className="font-medium text-white">
                  {note.technology || "N/A"}
                </span>
              </div>
              <div className="text-sm text-[#a0a0a0] mb-1">
                Subject:{" "}
                <span className="font-medium text-white">
                  {note.subject || "N/A"}
                </span>
              </div>
              <div className="text-sm text-[#a0a0a0] mb-1">
                Semester:{" "}
                <span className="font-medium text-white">
                  {note.semester || "N/A"}
                </span>
              </div>
              <div className="text-xs text-[#666666] mb-2">
                Uploaded:{" "}
                {note.createdAt
                  ? new Date(note.createdAt).toLocaleDateString()
                  : ""}
              </div>
              <div className="flex flex-wrap gap-2 mt-auto">
                <button
                  className={`flex-1 min-w-[45%] px-4 py-2 bg-[#3b82f6] text-white rounded-lg font-semibold shadow hover:bg-[#2563eb] flex items-center justify-center gap-2 ${
                    savingId === note._id ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                  onClick={() => handleSaveNote(note._id)}
                  disabled={savingId === note._id}
                >
                  <BookOpenIcon className="w-5 h-5" />
                  {savingId === note._id ? "Saving..." : "Save"}
                </button>
                <button
                  className={`flex-1 min-w-[45%] px-4 py-2 bg-[#f59e0b] text-white rounded-lg font-semibold shadow hover:bg-[#d97706] flex items-center justify-center gap-2 ${
                    downloadingId === note._id
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }`}
                  onClick={() => handleDownloadNote(note._id)}
                  disabled={downloadingId === note._id}
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                  {downloadingId === note._id ? "Downloading..." : "Download"}
                </button>
                <button
  className="flex-1 min-w-[45%] px-4 py-2 bg-[#10b981] text-white rounded-lg font-semibold shadow hover:bg-[#059669] transition-colors flex items-center justify-center gap-2"
  onClick={() => handlePreviewNavigate(note._id)}
  disabled={!token}
  title="Preview Note"
>
  <EyeIcon className="w-5 h-5" />
  Preview
</button>

              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <div className="flex justify-center items-center gap-2 mt-10 flex-wrap">
          <button
            className="px-2 py-1 rounded-lg font-semibold border dark-button disabled:opacity-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || loadingPage}
          >
            Prev
          </button>
          <span className="text-white">
            Page {page} of {totalPages}
          </span>
          <button
            className="px-2 py-1 rounded-lg font-semibold border dark-button disabled:opacity-50"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages || loadingPage}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Notes;
