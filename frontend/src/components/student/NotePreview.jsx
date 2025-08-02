import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Loader from './Loader';

const NotePreview = ({ token }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) {
      alert('Authentication required. Please log in.');
      navigate('/login');
      return;
    }

    const fetchNote = async () => {
      try {
        const res = await axios.get(`/api/teacher-content/notes/${id}`);
        setNote(res.data.data); // FIX: use the actual note object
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

  if (loading) return <Loader fullScreen text="Loading preview..." />;
  if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;
  if (!note) return <div className="text-center text-gray-500 mt-10">No note found.</div>;

  // Handle Google Docs / file preview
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
    <div className="w-full max-w-5xl mx-auto p-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
      >
        ← Back
      </button>
      <h1 className="text-3xl font-bold mb-4">{note.title}</h1>
      <p className="text-gray-600 mb-6">{note.description || 'No description available.'}</p>

      {previewURL ? (
        <iframe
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
