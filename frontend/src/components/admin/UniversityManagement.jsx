import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet';
import toast from 'react-hot-toast';

const pageSize = 10;

const UniversityManagement = () => {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useSelector((state) => state.auth);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', location: '', website: '' });
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/universities', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUniversities(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch universities');
    } finally {
      setLoading(false);
    }
  };

  // Filtered and paginated universities
  const filtered = universities.filter(
    (uni) =>
      (uni.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (uni.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (uni.location || '').toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    fetchUniversities();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    setPage(1); // Reset to first page on search
  }, [search]);

  const openAddModal = () => {
    setForm({ name: '', description: '', location: '', website: '' });
    setEditMode(false);
    setShowModal(true);
    setSelectedId(null);
  };

  const openEditModal = (uni) => {
    setForm({ 
      name: uni.name, 
      description: uni.description || '', 
      location: uni.location || '', 
      website: uni.website || '' 
    });
    setEditMode(true);
    setShowModal(true);
    setSelectedId(uni._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this university?')) return;
    try {
      await axios.delete(`/api/universities/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('University deleted');
      fetchUniversities();
    } catch (err) {
      toast.error('Failed to delete university');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.location.trim()) {
      toast.error('Name, description, and location are required');
      return;
    }
    try {
      if (editMode) {
        await axios.put(`/api/universities/${selectedId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('University updated');
      } else {
        await axios.post('/api/universities', form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('University added');
      }
      setShowModal(false);
      fetchUniversities();
    } catch (err) {
      toast.error('Failed to save university');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>University Management | Admin | SSUET Notes Platform</title>
        <meta name="description" content="Manage universities, add or edit university details, and control university data on the SSUET Notes admin panel." />
        <meta name="keywords" content="admin, university management, SSUET, notes, educational platform, manage universities, dashboard, approve universities" />
        <meta name="robots" content="noindex, nofollow" />
        {/* Open Graph */}
        <meta property="og:title" content="University Management | Admin | SSUET Notes Platform" />
        <meta property="og:description" content="Manage universities, add or edit university details, and control university data on the SSUET Notes admin panel." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/universities" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="University Management | Admin | SSUET Notes Platform" />
        <meta name="twitter:description" content="Manage universities, add or edit university details, and control university data on the SSUET Notes admin panel." />
        {/* Custom Meta */}
        <meta name="admin-panel-section" content="university-management" />
      </Helmet>
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 md:p-8">
        <div className="bg-white rounded-2xl shadow p-2 sm:p-4 md:p-6 w-full max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
            <h2 className="text-2xl font-bold">University Management</h2>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                className="border rounded-lg px-3 py-2"
                placeholder="Search by name, description, or location..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button className="bg-[#6c63ff] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors" onClick={openAddModal}>
                + Add University
              </button>
            </div>
          </div>
          {error && <div className="text-red-500 mb-2">{error}</div>}
          <div className=" p-4">
            {loading ? (
              <div className="text-center">Loading...</div>
            ) : universities.length === 0 ? (
              <div className="text-center">No universities found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left">Name</th>
                      <th className="px-4 py-2 text-left">Description</th>
                      <th className="px-4 py-2 text-left">Location</th>
                      <th className="px-4 py-2 text-left">Website</th>
                      <th className="px-4 py-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-4 text-gray-500">No universities found.</td>
                      </tr>
                    ) : (
                      paginated.map((uni) => (
                        <tr key={uni._id} className="border-b">
                          <td className="px-4 py-2">{uni.name}</td>
                          <td className="px-4 py-2">{uni.description || '-'}</td>
                          <td className="px-4 py-2">{uni.location || '-'}</td>
                          <td className="px-4 py-2">{uni.website || '-'}</td>
                          <td className="px-4 py-2 flex gap-2">
                            <button className="text-[#6c63ff] font-semibold underline rounded-lg px-2 py-1 hover:bg-[#ecebfc] transition-colors" onClick={() => openEditModal(uni)}>
                              Edit
                            </button>
                            <button className="text-red-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-red-100 transition-colors" onClick={() => handleDelete(uni._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {/* Pagination Controls */}
                <div className="flex justify-between items-center mt-4">
                  <div className="text-sm text-gray-600">
                    Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}
                    -{Math.min(page * pageSize, filtered.length)} of {filtered.length}
                  </div>
                  <div className="flex gap-1">
                    <button
                      className="px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 disabled:opacity-50 bg-white hover:bg-[#ecebfc]"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i + 1}
                        className={`px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 ${page === i + 1 ? 'bg-[#6c63ff] text-white' : 'bg-white hover:bg-[#ecebfc]'}`}
                        onClick={() => setPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      className="px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 disabled:opacity-50 bg-white hover:bg-[#ecebfc]"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
              <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                <h3 className="text-xl font-bold mb-4">{editMode ? 'Edit' : 'Add'} University</h3>
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label className="block mb-1 font-semibold">Name</label>
                    <input
                      type="text"
                      className="w-full border rounded px-3 py-2"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block mb-1 font-semibold">Description</label>
                    <textarea
                      className="w-full border rounded px-3 py-2"
                      value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })}
                      placeholder="Enter university description"
                      rows="3"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block mb-1 font-semibold">Location</label>
                    <input
                      type="text"
                      className="w-full border rounded px-3 py-2"
                      value={form.location}
                      onChange={e => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Karachi, Pakistan"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block mb-1 font-semibold">Website</label>
                    <input
                      type="url"
                      className="w-full border rounded px-3 py-2"
                      value={form.website}
                      onChange={e => setForm({ ...form, website: e.target.value })}
                      placeholder="https://example.edu.pk"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" className="bg-[#ecebfc] text-[#6c63ff] px-4 py-2 rounded-lg font-semibold hover:bg-[#ecebfc] transition-colors" onClick={() => setShowModal(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="bg-[#6c63ff] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors">
                      {editMode ? 'Update' : 'Add'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UniversityManagement; 