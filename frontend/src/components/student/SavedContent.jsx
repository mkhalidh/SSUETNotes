import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowDownTrayIcon, PlayCircleIcon, BookOpenIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Loader from './Loader/CustomLoader';
import Hashids from 'hashids';
import StudentSectionHeader from '../layout/student/StudentSectionHeader';
import { BookmarkIcon } from '@heroicons/react/24/outline';

const hashids = new Hashids('ssuet2023+', 50); // Use the same salt and min length as Videos.jsx

const SavedContent = ({ token }) => {
  const [activeTab, setActiveTab] = useState('notes');
  const [savedNotes, setSavedNotes] = useState([]);
  const [savedVideos, setSavedVideos] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [errorNotes, setErrorNotes] = useState(null);
  const [errorVideos, setErrorVideos] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'notes') fetchSavedNotes();
    if (activeTab === 'videos') fetchSavedVideos();
    // eslint-disable-next-line
  }, [activeTab]);

  const fetchSavedNotes = async () => {
    setLoadingNotes(true);
    setErrorNotes(null);
    try {
      const res = await axios.get('/api/users/saved/notes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSavedNotes(res.data.data || []);
    } catch (err) {
      setErrorNotes('Failed to load saved notes.');
      toast.error('Failed to load saved notes.');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchSavedVideos = async () => {
    setLoadingVideos(true);
    setErrorVideos(null);
    try {
      const res = await axios.get('/api/users/saved/videos', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSavedVideos(res.data.data || []);
    } catch (err) {
      setErrorVideos('Failed to load saved videos.');
      toast.error('Failed to load saved videos.');
    } finally {
      setLoadingVideos(false);
    }
  };

  const handleUnsaveNote = async (noteId) => {
    try {
      await axios.delete(`/api/users/unsave/note/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchSavedNotes();
      toast.success('Note removed from saved!');
    } catch {
      toast.error('Failed to remove note from saved.');
    }
  };

  const handleUnsaveVideo = async (videoId) => {
    try {
      await axios.delete(`/api/users/unsave/video/${videoId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchSavedVideos();
      toast.success('Video removed from saved!');
    } catch {
      toast.error('Failed to remove video from saved.');
    }
  };

  const handleDownloadNote = async (noteId) => {
    try {
      const res = await axios.get(`/api/teacher-content/download/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'note.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.success('Note download started!');
    } catch {
      toast.error('Failed to download note.');
    }
  };

  return (
    <section>
      <StudentSectionHeader
        title="Saved Content"
        subtitle="Your bookmarked notes and videos"
        icon={BookmarkIcon}
      />
      <div className="mb-6">
        <nav className="flex gap-2 p-1 rounded-full bg-[var(--sd-accent-muted)] w-fit">
          <button
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-200 ${activeTab === 'notes' ? 'sd-btn-primary !py-2' : 'text-[var(--sd-text-secondary)] hover:text-[var(--sd-text-primary)]'}`}
            onClick={() => setActiveTab('notes')}
          >
            Saved Notes
          </button>
          <button
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-200 ${activeTab === 'videos' ? 'sd-btn-primary !py-2' : 'text-[var(--sd-text-secondary)] hover:text-[var(--sd-text-primary)]'}`}
            onClick={() => setActiveTab('videos')}
          >
            Saved Videos
          </button>
        </nav>
      </div>
      <div>
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingNotes ? (
              <Loader fullScreen text="Loading saved notes..." />
            ) : errorNotes ? (
              <div className="col-span-full text-center text-red-400 py-10">{errorNotes}</div>
            ) : savedNotes.length === 0 ? (
              <div className="col-span-full text-center text-[#a0a0a0] py-10">You haven't saved any notes yet.</div>
            ) : (
              savedNotes.map(note => (
                <div key={note._id} className="dark-card p-6 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpenIcon className="w-5 h-5 text-[#10b981]" />
                    <span className="font-semibold text-lg text-white">{note.title}</span>
                  </div>
                  <div className="text-[#a0a0a0] mb-2">{note.description || 'No description available.'}</div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Subject: <span className="font-medium text-white">{note.subject || 'N/A'}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Technology: <span className="font-medium text-white">{note.technology || 'N/A'}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Semester: <span className="font-medium text-white">{note.semester || 'N/A'}</span></div>
                  <div className="text-xs text-[#666666] mb-2">Uploaded: {note.createdAt ? new Date(note.createdAt).toLocaleDateString() : ''}</div>
                  <div className="flex gap-2 mt-auto">
                    <button
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-semibold shadow hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                      onClick={() => handleUnsaveNote(note._id)}
                      title="Remove from Saved"
                    >
                      <TrashIcon className="w-5 h-5" /> Remove
                    </button>
                    <button
                      className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold shadow hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                      onClick={() => handleDownloadNote(note._id)}
                      title="Download Note"
                    >
                      <ArrowDownTrayIcon className="w-5 h-5" /> Download
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingVideos ? (
              <Loader fullScreen text="Loading saved videos..." />
            ) : errorVideos ? (
              <div className="col-span-full text-center text-red-400 py-10">{errorVideos}</div>
            ) : savedVideos.length === 0 ? (
              <div className="col-span-full text-center text-[#a0a0a0] py-10">You haven't saved any videos yet.</div>
            ) : (
              savedVideos.map(video => (
                <div key={video._id} className="dark-card p-6 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-2">
                    <PlayCircleIcon className="w-5 h-5 text-[#3b82f6]" />
                    <span className="font-semibold text-lg text-white">{video.title}</span>
                  </div>
                  <div className="text-[#a0a0a0] mb-2">{video.description || 'No description available.'}</div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Subject: <span className="font-medium text-white">{video.subject || 'N/A'}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Technology: <span className="font-medium text-white">{video.technology || 'N/A'}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Semester: <span className="font-medium text-white">{video.semester || 'N/A'}</span></div>
                  <div className="text-xs text-[#666666] mb-2">Uploaded: {video.createdAt ? new Date(video.createdAt).toLocaleDateString() : ''}</div>
                  <div className="flex gap-2 mt-auto">
                    <button
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-semibold shadow hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                      onClick={() => handleUnsaveVideo(video._id)}
                      title="Remove from Saved"
                    >
                      <TrashIcon className="w-5 h-5" /> Remove
                    </button>
                    <button
                      className="flex-1 px-4 py-2 bg-yellow-400 text-white rounded-lg font-semibold shadow hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2"
                      onClick={() => navigate(`/student/video/${hashids.encodeHex(video._id)}`)}
                      title="Watch Video"
                    >
                      <PlayCircleIcon className="w-5 h-5" /> Watch
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default SavedContent; 