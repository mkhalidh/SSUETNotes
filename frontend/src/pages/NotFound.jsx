import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-screen">
    <h1 className="text-3xl font-bold mb-4">404 - Page Not Found</h1>
    <Link to="/" className="text-blue-600 hover:underline">Go to Home</Link>
  </div>
);

export default NotFound; 