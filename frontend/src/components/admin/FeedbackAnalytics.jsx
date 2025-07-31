import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function FeedbackAnalytics() {
  const { token } = useSelector((state) => state.auth) || {};
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    axios.get('/api/feedback/analytics/stats', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setStats(res.data.data || []))
      .catch(err => setError(err.response?.data?.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, [token]);

  // Prepare data for chart
  const chartData = stats.map(item => ({
    week: `Week ${item._id}`,
    total: item.total,
    replied: item.replied,
    published: item.published,
    helpful: item.helpful,
  }));

  return (
    <div className="bg-white rounded-2xl shadow p-4 sm:p-6 md:p-8 max-w-3xl mx-auto w-full mt-8">
      <h2 className="text-2xl font-bold mb-4 font-sans text-[#6c63ff]">Feedback Analytics</h2>
      {loading ? (
        <div className="text-center text-gray-500">Loading analytics...</div>
      ) : error ? (
        <div className="text-center text-red-500">{error}</div>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#6c63ff" name="Total Feedbacks" />
            <Bar dataKey="replied" fill="#34d399" name="Replied" />
            <Bar dataKey="published" fill="#fbbf24" name="Published" />
            <Bar dataKey="helpful" fill="#10b981" name="Helpful" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
} 