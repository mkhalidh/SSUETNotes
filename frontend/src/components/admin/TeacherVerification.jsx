import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet';

export default function TeacherVerification() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/users/teachers/pending', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Teachers data:', response.data.data);
      setTeachers(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (teacherId, action) => {
    try {
      await axios.post(`/api/users/${teacherId}/verify`, { status: action }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTeachers(); // Refresh the list
    } catch (err) {
      alert('Failed to update verification status');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Teacher Verification | Admin | SSUET Notes Platform</title>
        <meta name="description" content="Verify or reject teacher accounts on the SSUET Notes admin panel. Manage pending teacher verifications and review documents." />
        <meta name="keywords" content="admin, teacher verification, SSUET, notes, educational platform, verify teacher, dashboard, pending teachers" />
        <meta name="robots" content="noindex, nofollow" />
        {/* Open Graph */}
        <meta property="og:title" content="Teacher Verification | Admin | SSUET Notes Platform" />
        <meta property="og:description" content="Verify or reject teacher accounts on the SSUET Notes admin panel. Manage pending teacher verifications and review documents." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/teacher-verification" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Teacher Verification | Admin | SSUET Notes Platform" />
        <meta name="twitter:description" content="Verify or reject teacher accounts on the SSUET Notes admin panel." />
        {/* Custom Meta */}
        <meta name="admin-panel-section" content="teacher-verification" />
      </Helmet>
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 md:p-8">
        <div className="bg-white rounded-2xl shadow p-2 sm:p-4 md:p-6 w-full max-w-5xl">
          <h2 className="text-2xl font-bold mb-6 font-sans">Teacher Verification</h2>
          {loading ? (
            <div className="text-center text-gray-500 font-sans">Loading...</div>
          ) : error ? (
            <div className="text-center text-red-500 font-sans">{error}</div>
          ) : teachers.length === 0 ? (
            <div className="text-center text-gray-500 font-sans">No pending verifications</div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="min-w-full table-auto font-sans">
                <thead>
                  <tr className="bg-gray-100 rounded-2xl">
                    <th className="px-4 py-2 text-center font-bold">Name</th>
                    <th className="px-4 py-2 text-center font-bold">Email</th>
                    <th className="px-4 py-2 text-center font-bold">Subjects</th>
                    <th className="px-4 py-2 text-center font-bold">University</th>
                    <th className="px-4 py-2 text-center font-bold">Documents</th>
                    <th className="px-4 py-2 text-center font-bold">Status</th>
                    <th className="px-4 py-2 text-center font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((teacher) => (
                    <tr key={teacher._id} className="border-b">
                      <td className="px-4 py-2 font-sans text-center">{teacher.name || 'N/A'}</td>
                      <td className="px-4 py-2 font-sans text-center">{teacher.email || 'N/A'}</td>
                      <td className="px-4 py-2 font-sans text-center">
                        {teacher.subjects ? 
                          (Array.isArray(teacher.subjects) ? teacher.subjects.join(', ') : 
                           typeof teacher.subjects === 'object' ? Object.values(teacher.subjects).join(', ') :
                           String(teacher.subjects)) 
                          : 'N/A'
                        }
                      </td>
                      <td className="px-4 py-2 font-sans text-center">
                        {teacher.university ? 
                          (typeof teacher.university === 'object' ? teacher.university.name : teacher.university) 
                          : 'N/A'
                        }
                      </td>
                      <td className="px-4 py-2 font-sans text-center">
                        {teacher.documents ? (
                          <button
                            className="text-[#6c63ff] font-semibold underline rounded-lg px-2 py-1 hover:bg-[#ecebfc] transition-colors"
                            onClick={() => window.open(`/api/users/teachers/${teacher._id}/documents`, '_blank')}
                          >
                            View Documents
                          </button>
                        ) : (
                          'No documents'
                        )}
                      </td>
                      <td className="px-4 py-2 font-sans text-center">
                        <span className={
                          teacher.verificationStatus === 'approved' ? 'text-green-700 font-semibold' :
                          teacher.verificationStatus === 'rejected' ? 'text-red-700 font-semibold' :
                          'text-yellow-700 font-semibold'
                        }>
                          {teacher.verificationStatus ? teacher.verificationStatus.charAt(0).toUpperCase() + teacher.verificationStatus.slice(1) : 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-sans flex flex-col sm:flex-row gap-2 justify-center items-center">
                        <button
                          className="bg-[#6c63ff] text-white px-3 py-1 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors disabled:opacity-50"
                          onClick={() => handleVerification(teacher._id, 'approved')}
                        >
                          Approve
                        </button>
                        <button
                          className="bg-red-600 text-white px-3 py-1 rounded-lg font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
                          onClick={() => handleVerification(teacher._id, 'rejected')}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}; 