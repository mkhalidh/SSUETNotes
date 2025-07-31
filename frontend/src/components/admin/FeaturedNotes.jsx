import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import TextField from '@mui/material/TextField';
import { Helmet } from 'react-helmet';

const initialForm = {
  semester: '',
  noteId: '',
  subject: '',
  university: '',
  teacherName: '',
  featureStartDate: '',
  featureEndDate: '',
  customTitle: '',
  customDescription: '',
  priority: 1,
};

const FeaturedNotes = () => {
  const { token } = useSelector((state) => state.auth);
  const [featuredNotes, setFeaturedNotes] = useState([]);
  const [notes, setNotes] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Get today's date in yyyy-mm-dd format
  const today = new Date().toISOString().slice(0, 10);

  // Split featured notes into active, upcoming, and completed
  const activeNotes = featuredNotes.filter(fn => fn.featureStartDate && fn.featureEndDate && fn.featureStartDate.slice(0,10) <= today && fn.featureEndDate.slice(0,10) >= today);
  const upcomingNotes = featuredNotes.filter(fn => fn.featureStartDate && fn.featureStartDate.slice(0,10) > today);
  const completedNotes = featuredNotes.filter(fn => fn.featureEndDate && fn.featureEndDate.slice(0,10) < today);

  // Section tab state
  const [selectedTab, setSelectedTab] = useState('active'); // 'active', 'upcoming', 'completed'

  // Filter states for each section
  const [activeFilter, setActiveFilter] = useState("");
  const [upcomingFilter, setUpcomingFilter] = useState("");
  const [completedFilter, setCompletedFilter] = useState("");

  // Filtering logic
  function filterNotes(notes, filter) {
    if (!filter) return notes;
    const f = filter.toLowerCase();
    return notes.filter(fn =>
      (fn.customTitle || fn.noteId?.title || "").toLowerCase().includes(f) ||
      (fn.teacherName || "").toLowerCase().includes(f) ||
      (fn.subject || "").toLowerCase().includes(f) ||
      (fn.university || "").toLowerCase().includes(f)
    );
  }

  const filteredActiveNotes = filterNotes(activeNotes, activeFilter);
  const filteredUpcomingNotes = filterNotes(upcomingNotes, upcomingFilter);
  const filteredCompletedNotes = filterNotes(completedNotes, completedFilter);

  // Fetch all featured notes and notes list
  useEffect(() => {
    fetchFeaturedNotes();
    fetchNotes();
  }, []);

  const fetchFeaturedNotes = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/featured-notes/admin', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeaturedNotes(res.data.data || []);
    } catch (err) {
      setError('Failed to load featured notes');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotes = async () => {
    try {
      const res = await axios.get('/api/teacher-content/filter?sort=-createdAt&limit=1000', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotes(res.data.data || []);
      // Extract unique semesters
      const semestersSet = new Set(res.data.data.map(n => n.semester));
      setSemesters(Array.from(semestersSet));
    } catch (err) {
      setError('Failed to load notes');
    }
  };

  // When noteId changes, auto-fill subject, university, teacherName
  useEffect(() => {
    if (form.noteId) {
      const note = notes.find(n => n._id === form.noteId);
      if (note) {
        setForm(f => ({
          ...f,
          subject: note.subject || '',
          university: note.university?.name || '',
          teacherName: note.teacher?.name || '',
        }));
      }
    }
  }, [form.noteId, notes]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  // --- Date validation helpers ---
  const startDateObj = form.featureStartDate ? new Date(form.featureStartDate) : null;
  const endDateObj = form.featureEndDate ? new Date(form.featureEndDate) : null;
  const now = new Date();

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    // Validation: start must be before end
    if (form.featureStartDate && form.featureEndDate) {
      if (new Date(form.featureStartDate) >= new Date(form.featureEndDate)) {
        toast.error("Feature End Date must be after Feature Start Date.");
        setLoading(false);
        return;
      }
    }
    try {
      if (editingId) {
        await axios.put(`/api/featured-notes/${editingId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Featured note updated');
      } else {
        await axios.post('/api/featured-notes', form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Featured note added');
      }
      setForm(initialForm);
      setEditingId(null);
      fetchFeaturedNotes();
    } catch (err) {
      toast.error('Failed to save featured note');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (fn) => {
    setForm({
      semester: fn.semester,
      noteId: fn.noteId._id,
      subject: fn.subject,
      university: fn.university,
      teacherName: fn.teacherName,
      featureStartDate: fn.featureStartDate?.slice(0, 10) || '',
      featureEndDate: fn.featureEndDate?.slice(0, 10) || '',
      customTitle: fn.customTitle || '',
      customDescription: fn.customDescription || '',
      priority: fn.priority || 1,
    });
    setEditingId(fn._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this featured note?')) return;
    setLoading(true);
    setError('');
    try {
      await axios.delete(`/api/featured-notes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Featured note deleted');
      fetchFeaturedNotes();
    } catch (err) {
      toast.error('Failed to delete featured note');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Featured Notes Management | Admin Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Manage, schedule, and highlight featured notes for students on the SSUET Notes Platform. Admin dashboard for promoting important study materials and notes." />
        <meta name="keywords" content="admin, featured notes, SSUET, notes platform, manage notes, schedule notes, promote notes, educational platform, dashboard" />
        <meta property="og:title" content="Featured Notes Management | Admin Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Manage, schedule, and highlight featured notes for students on the SSUET Notes Platform. Admin dashboard for promoting important study materials and notes." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/featured-notes" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:image" content="https://ssuetnotes.com/og-image-featured-notes.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Featured Notes Management | Admin Dashboard | SSUET Notes Platform" />
        <meta name="twitter:description" content="Manage, schedule, and highlight featured notes for students on the SSUET Notes Platform. Admin dashboard for promoting important study materials and notes." />
        <meta name="twitter:image" content="https://ssuetnotes.com/og-image-featured-notes.png" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ssuetnotes.com/admin/featured-notes" />
      </Helmet>
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 md:p-8">
        <div className="bg-white rounded-2xl shadow p-2 sm:p-4 md:p-6 w-full max-w-5xl">
          {/* Pills for section selection */}
          <div className="flex gap-2 mb-6">
            <button
              className={`px-4 py-2 rounded-full font-semibold border transition-all ${selectedTab === 'active' ? 'bg-[#6c63ff] text-white border-[#6c63ff]' : 'bg-white text-[#6c63ff] border-[#ecebfc] hover:bg-[#ecebfc]'}`}
              onClick={() => setSelectedTab('active')}
            >
              Active
            </button>
            <button
              className={`px-4 py-2 rounded-full font-semibold border transition-all ${selectedTab === 'upcoming' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-blue-600 border-blue-100 hover:bg-blue-50'}`}
              onClick={() => setSelectedTab('upcoming')}
            >
              Upcoming Feature
            </button>
            <button
              className={`px-4 py-2 rounded-full font-semibold border transition-all ${selectedTab === 'completed' ? 'bg-gray-600 text-white border-gray-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'}`}
              onClick={() => setSelectedTab('completed')}
            >
              Completed Feature
            </button>
          </div>

          {/* Filter bar and table for selected tab only */}
          {selectedTab === 'active' && (
            <>
              <div className="flex justify-end mb-2">
                <input
                  type="text"
                  placeholder="Search by subject..."
                  value={activeFilter}
                  onChange={e => setActiveFilter(e.target.value)}
                  className="border-2 border-[#6c63ff] rounded-xl px-4 py-2 w-full md:w-80 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6c63ff]"
                />
              </div>
              <div className="overflow-x-auto mb-8">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-[#e8f5e8] text-[#198754]">
                      <th className="py-2 px-4 text-left border">Title</th>
                      <th className="py-2 px-4 text-left border">Teacher</th>
                      <th className="py-2 px-4 text-left border">Semester</th>
                      <th className="py-2 px-4 text-left border">Subject</th>
                      <th className="py-2 px-4 text-left border">University</th>
                      <th className="py-2 px-4 text-left border">Start</th>
                      <th className="py-2 px-4 text-left border">End</th>
                      <th className="py-2 px-4 text-left border">Priority</th>
                      <th className="py-2 px-4 text-left border">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActiveNotes.length === 0 ? (
                      <tr><td colSpan={9} className="text-center py-4 text-gray-500">No active featured notes</td></tr>
                    ) : (
                      filteredActiveNotes.map(fn => (
                        <tr key={fn._id} className="border-b">
                          <td className="py-2 px-4 border">{fn.customTitle || fn.noteId?.title || ''}</td>
                          <td className="py-2 px-4 border">{fn.teacherName}</td>
                          <td className="py-2 px-4 border">{fn.semester}</td>
                          <td className="py-2 px-4 border">{fn.subject}</td>
                          <td className="py-2 px-4 border">{fn.university}</td>
                          <td className="py-2 px-4 border">{fn.featureStartDate?.slice(0,10)}</td>
                          <td className="py-2 px-4 border">{fn.featureEndDate?.slice(0,10)}</td>
                          <td className="py-2 px-4 border">{fn.priority}</td>
                          <td className="py-2 px-4 border flex gap-2">
                            <button className="text-[#198754] font-semibold underline rounded-lg px-2 py-1 hover:bg-[#e8f5e8] transition-colors" onClick={() => handleEdit(fn)}>
                              Edit
                            </button>
                            <button className="text-red-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-red-100 transition-colors" onClick={() => handleDelete(fn._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {selectedTab === 'upcoming' && (
            <>
              <div className="flex justify-end mb-2">
                <input
                  type="text"
                  placeholder="Search by subject..."
                  value={upcomingFilter}
                  onChange={e => setUpcomingFilter(e.target.value)}
                  className="border-2 border-blue-600 rounded-xl px-4 py-2 w-full md:w-80 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="overflow-x-auto mb-8">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-blue-50 text-blue-700">
                      <th className="py-2 px-4 text-left border">Title</th>
                      <th className="py-2 px-4 text-left border">Teacher</th>
                      <th className="py-2 px-4 text-left border">Semester</th>
                      <th className="py-2 px-4 text-left border">Subject</th>
                      <th className="py-2 px-4 text-left border">University</th>
                      <th className="py-2 px-4 text-left border">Start</th>
                      <th className="py-2 px-4 text-left border">End</th>
                      <th className="py-2 px-4 text-left border">Priority</th>
                      <th className="py-2 px-4 text-left border">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUpcomingNotes.length === 0 ? (
                      <tr><td colSpan={9} className="text-center py-4 text-gray-500">No upcoming featured notes</td></tr>
                    ) : (
                      filteredUpcomingNotes.map(fn => (
                        <tr key={fn._id} className="border-b">
                          <td className="py-2 px-4 border">{fn.customTitle || fn.noteId?.title || ''}</td>
                          <td className="py-2 px-4 border">{fn.teacherName}</td>
                          <td className="py-2 px-4 border">{fn.semester}</td>
                          <td className="py-2 px-4 border">{fn.subject}</td>
                          <td className="py-2 px-4 border">{fn.university}</td>
                          <td className="py-2 px-4 border">{fn.featureStartDate?.slice(0,10)}</td>
                          <td className="py-2 px-4 border">{fn.featureEndDate?.slice(0,10)}</td>
                          <td className="py-2 px-4 border">{fn.priority}</td>
                          <td className="py-2 px-4 border flex gap-2">
                            <button className="text-[#198754] font-semibold underline rounded-lg px-2 py-1 hover:bg-[#e8f5e8] transition-colors" onClick={() => handleEdit(fn)}>
                              Edit
                            </button>
                            <button className="text-red-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-red-100 transition-colors" onClick={() => handleDelete(fn._id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {selectedTab === 'completed' && (
            <>
              <div className="flex justify-end mb-2">
                <input
                  type="text"
                  placeholder="Search by subject..."
                  value={completedFilter}
                  onChange={e => setCompletedFilter(e.target.value)}
                  className="border-2 border-gray-600 rounded-xl px-4 py-2 w-full md:w-80 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-600"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-gray-100 text-gray-500">
                      <th className="py-2 px-4 text-left border">Title</th>
                      <th className="py-2 px-4 text-left border">Teacher</th>
                      <th className="py-2 px-4 text-left border">Semester</th>
                      <th className="py-2 px-4 text-left border">Subject</th>
                      <th className="py-2 px-4 text-left border">University</th>
                      <th className="py-2 px-4 border">Start</th>
                      <th className="py-2 px-4 border">End</th>
                      <th className="py-2 px-4 border">Priority</th>
                      <th className="py-2 px-4 border">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCompletedNotes.length === 0 ? (
                      <tr><td colSpan={9} className="text-center py-4 text-gray-400">No completed featured notes</td></tr>
                    ) : (
                      filteredCompletedNotes.map(fn => (
                        <tr key={fn._id} className="border-b">
                          <td className="py-2 px-4 border">{fn.customTitle || fn.noteId?.title || ''}</td>
                          <td className="py-2 px-4 border">{fn.teacherName}</td>
                          <td className="py-2 px-4 border">{fn.semester}</td>
                          <td className="py-2 px-4 border">{fn.subject}</td>
                          <td className="py-2 px-4 border">{fn.university}</td>
                          <td className="py-2 px-4 border">{fn.featureStartDate?.slice(0,10)}</td>
                          <td className="py-2 px-4 border">{fn.featureEndDate?.slice(0,10)}</td>
                          <td className="py-2 px-4 border">{fn.priority}</td>
                          <td className="py-2 px-4 border text-center text-gray-400">-</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div>
                <label className="block font-semibold mb-1">Semester</label>
                <select name="semester" value={form.semester} onChange={handleChange} required className="w-full border rounded-lg px-3 py-2">
                  <option value="">Select Semester</option>
                  {semesters.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Note</label>
                <select name="noteId" value={form.noteId} onChange={handleChange} required className="w-full border rounded-lg px-3 py-2">
                  <option value="">Select Note</option>
                  {notes.filter(n => n.semester === form.semester).map(n => (
                    <option key={n._id} value={n._id}>{n.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Teacher Name</label>
                <input name="teacherName" value={form.teacherName} readOnly className="w-full border rounded-lg px-3 py-2 bg-gray-100" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Subject</label>
                <input name="subject" value={form.subject} readOnly className="w-full border rounded-lg px-3 py-2 bg-gray-100" />
              </div>
              <div>
                <label className="block font-semibold mb-1">University</label>
                <input name="university" value={form.university} readOnly className="w-full border rounded-lg px-3 py-2 bg-gray-100" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Feature Start Date</label>
                <DateTimePicker
                  label="Feature Start Date"
                  value={form.featureStartDate ? new Date(form.featureStartDate) : null}
                  onChange={date => setForm(f => ({ ...f, featureStartDate: date ? date.toISOString() : '' }))}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                  ampm={true}
                  maxDateTime={endDateObj || undefined}
                  minDateTime={now}
                  timeSteps={{ minutes:1, seconds: 1 }}
                  views={['year', 'month', 'day', 'hours', 'minutes', 'seconds']}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Feature End Date</label>
                <DateTimePicker
                  label="Feature End Date"
                  value={form.featureEndDate ? new Date(form.featureEndDate) : null}
                  onChange={date => setForm(f => ({ ...f, featureEndDate: date ? date.toISOString() : '' }))}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                  ampm={true}
                  minDateTime={startDateObj || now}
                  disabled={!form.featureStartDate}
                  timeSteps={{  minutes:1, seconds: 1 }}
                  views={['year', 'month', 'day', 'hours', 'minutes', 'seconds']}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Custom Title (optional)</label>
                <input name="customTitle" value={form.customTitle} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Custom Description (optional)</label>
                <textarea name="customDescription" value={form.customDescription} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Priority</label>
                <input type="number" name="priority" value={form.priority} onChange={handleChange} min={1} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div className="flex items-end">
                <button type="submit" className="bg-[#198754] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#157347] transition-colors" disabled={loading}>
                  {editingId ? 'Update' : 'Add'}
                </button>
                {editingId && (
                  <button type="button" className="ml-2 px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100" onClick={() => { setForm(initialForm); setEditingId(null); }}>Cancel</button>
                )}
              </div>
            </form>
          </LocalizationProvider>
        </div>
      </main>
    </div>
  );
};

export default FeaturedNotes; 