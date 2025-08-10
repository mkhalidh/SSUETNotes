import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Loader from '../Loader/CustomLoader';


const NotePreview = ({ token }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const iframeRef = useRef(null);
  const containerRef = useRef(null);

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!token) {
      alert('Authentication required. Please log in.');
      navigate('/login');
      return;
    }

    const fetchNote = async () => {
      try {
        const res = await axios.get(`/api/teacher-content/notes/${id}`);
        setNote(res.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load note preview. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id, token, navigate]);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Exit fullscreen when user presses ESC or exits manually
  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
    };
  }, []);

  if (loading) return <Loader fullScreen text="Loading preview..." />;
  if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;
  if (!note) return <div className="text-center text-gray-500 mt-10">No note found.</div>;

  const fileURL = note.fileUrl;
  let previewURL = fileURL;
  if (fileURL?.includes('drive.google.com/file/d/')) {
    const fileIdMatch = fileURL.match(/\/d\/([a-zA-Z0-9_-]+)\//);
    const fileId = fileIdMatch?.[1];
    if (fileId) {
      previewURL = `https://drive.google.com/file/d/${fileId}/preview`;
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-7xl mx-auto p-4 relative">
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
        >
          ← Back
        </button>
        <button
          onClick={toggleFullScreen}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          {isFullscreen ? 'Exit Fullscreen' : 'Full Screen'}
        </button>
      </div>

      <h1 className="text-3xl font-bold mb-2">{note.title}</h1>
      <p className="text-gray-600 mb-4">{note.description || 'No description available.'}</p>

      {previewURL ? (
        <iframe
          ref={iframeRef}
          src={previewURL}
          className="w-full h-[80vh] border rounded-lg"
          title="Note Preview"
        ></iframe>
      ) : (
        <div className="text-center text-gray-500">No file available for preview.</div>
      )}
    </div>
  );
};

export default NotePreview;
