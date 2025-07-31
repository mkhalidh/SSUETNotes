import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet';

const contentTypes = [
  { value: 'all', label: 'All' },
  { value: 'note', label: 'Note' },
  { value: 'video', label: 'Video' },
  { value: 'pdf', label: 'PDF' },
];

function ContentManagement({ token }) {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [rejectId, setRejectId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchContent();
    // eslint-disable-next-line
  }, [filter, token]);

  const fetchContent = () => {
    setLoading(true);
    setError(null);
    let url = `/api/teacher-content/filter?sort=-createdAt&limit=20`;
    axios.get(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        setContent(res.data.data || []);
      })
      .catch(err => setError(err.response?.data?.message || 'Failed to load content'))
      .finally(() => setLoading(false));
  };

  const filteredContent = filter === 'all' ? content : content.filter(item => item.fileType === filter);

  // Approve content
  const handleApprove = async (id) => {
    setActionLoading(true);
    setActionError(null);
    try {
      await axios.put(`/api/teacher-content/admin/${id}/status`, { status: 'approved' }, { headers: { Authorization: `Bearer ${token}` } });
      fetchContent();
      toast.success('Content approved!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to approve content');
      toast.error(err.response?.data?.message || 'Failed to approve content');
    } finally {
      setActionLoading(false);
    }
  };

  // Reject content
  const handleReject = async (id, reason) => {
    setActionLoading(true);
    setActionError(null);
    try {
      await axios.put(`/api/teacher-content/admin/${id}/status`, { status: 'rejected', rejectedReason: reason }, { headers: { Authorization: `Bearer ${token}` } });
      setRejectId(null);
      setRejectReason('');
      fetchContent();
      toast.success('Content rejected!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to reject content');
      toast.error(err.response?.data?.message || 'Failed to reject content');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete content (set status to rejected with reason)
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this content? This action cannot be undone.')) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await axios.put(`/api/teacher-content/admin/${id}/status`, { status: 'rejected', rejectedReason: 'Content deleted by admin' }, { headers: { Authorization: `Bearer ${token}` } });
      fetchContent();
      toast.success('Content deleted!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete content');
      toast.error(err.response?.data?.message || 'Failed to delete content');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Content Management | Admin | SSUET Notes Platform</title>
        <meta name="description" content="Manage educational content, approve or reject notes, videos, and PDFs on the SSUET Notes admin panel." />
        <meta name="keywords" content="admin, content management, SSUET, notes, educational platform, manage content, dashboard, approve content" />
        <meta name="robots" content="noindex, nofollow" />
        {/* Open Graph */}
        <meta property="og:title" content="Content Management | Admin | SSUET Notes Platform" />
        <meta property="og:description" content="Manage educational content, approve or reject notes, videos, and PDFs on the SSUET Notes admin panel." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/content" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Content Management | Admin | SSUET Notes Platform" />
        <meta name="twitter:description" content="Manage educational content, approve or reject notes, videos, and PDFs on the SSUET Notes admin panel." />
        {/* Custom Meta */}
        <meta name="admin-panel-section" content="content-management" />
      </Helmet>
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 md:p-8">
        <div className="bg-white rounded-2xl shadow p-2 sm:p-4 md:p-6 w-full max-w-5xl">
          <div className="flex gap-2 mb-4 flex-wrap">
            {contentTypes.map(t => (
              <button
                key={t.value}
                className={`px-3 py-2 rounded-lg font-semibold border transition-colors duration-150 ${filter === t.value ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-blue-50'}`}
                onClick={() => setFilter(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>
          {loading ? (
            <div className="font-sans">Loading content...</div>
          ) : error ? (
            <div className="text-red-600 font-sans">{error}</div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="min-w-full text-sm font-sans">
                <thead>
                  <tr className="bg-gray-100 rounded-2xl">
                    <th className="p-2 text-center font-bold">Title</th>
                    <th className="p-2 text-center font-bold">Type</th>
                    <th className="p-2 text-center font-bold">Uploaded By</th>
                    <th className="p-2 text-center font-bold">Date</th>
                    <th className="p-2 text-center font-bold">Status</th>
                    <th className="p-2 text-center font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContent.length === 0 ? (
                    <tr><td colSpan={6} className="text-center p-4 font-sans">No content found.</td></tr>
                  ) : filteredContent.map(item => (
                    <tr key={item._id} className={item.status === 'pending' ? 'bg-yellow-50' : ''}>
                      <td className="p-2 font-sans">
                        <span className="font-medium">{item.title}</span>
                        <div className="text-xs text-gray-500">{item.description?.slice(0, 50)}{item.description?.length > 50 ? '...' : ''}</div>
                      </td>
                      <td className="p-2 font-sans">{item.fileType}</td>
                      <td className="p-2 font-sans">{typeof item.teacher === 'object' ? item.teacher?.name : item.teacher || 'Unknown'}</td>
                      <td className="p-2 font-sans">{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td className="p-2 font-sans">
                        <span className={item.status === 'approved' ? 'text-green-600 font-semibold' : item.status === 'rejected' ? 'text-red-600 font-semibold' : 'text-yellow-600 font-semibold'}>
                          {item.status}
                        </span>
                      </td>
                      <td className="p-2 flex gap-2 flex-wrap font-sans justify-center">
                        {item.status === 'pending' && (
                          <>
                            <button className="text-green-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-green-50 transition-colors" title="Approve" onClick={() => handleApprove(item._id)}>Approve</button>
                            <button className="text-red-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-red-100 transition-colors" title="Reject" onClick={() => { setRejectId(item._id); setRejectReason(''); }}>Reject</button>
                          </>
                        )}
                        <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="text-[#6c63ff] font-semibold underline rounded-lg px-2 py-1 hover:bg-[#ecebfc] transition-colors" title="View">View</a>
                        <button className="text-red-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-red-100 transition-colors" title="Delete" onClick={() => handleDelete(item._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {/* Reject Modal */}
          {rejectId && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 font-sans p-2 sm:p-0">
              <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 w-full max-w-md relative">
                <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setRejectId(null)}>&times;</button>
                <h3 className="text-xl font-bold mb-2">Reject Content</h3>
                <form onSubmit={e => { e.preventDefault(); handleReject(rejectId, rejectReason); }}>
                  <label className="block mb-2 font-semibold">Reason for rejection:</label>
                  <textarea className="border rounded-lg px-3 py-2 w-full mb-4 font-sans text-base" value={rejectReason} onChange={e => setRejectReason(e.target.value)} required />
                  <div className="flex gap-2 flex-wrap">
                    <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors w-full sm:w-auto">Reject</button>
                    <button type="button" className="bg-[#ecebfc] text-[#6c63ff] px-4 py-2 rounded-lg font-semibold hover:bg-[#ecebfc] transition-colors w-full sm:w-auto" onClick={() => setRejectId(null)}>Cancel</button>
                  </div>
                </form>
                {actionLoading && <div className="mt-2">Processing...</div>}
                {actionError && <div className="text-red-600 mt-2">{actionError}</div>}
              </div>
            </div>
          )}
          {actionError && !rejectId && <div className="text-red-600 mt-2">{actionError}</div>}
        </div>
      </main>
    </div>
  );
}

export default ContentManagement; 