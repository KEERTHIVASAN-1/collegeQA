import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="text-center py-10">
      <h1 className="text-2xl font-semibold mb-4">Page Not Found</h1>
      <Link to="/" className="text-blue-400 hover:underline">Go Home</Link>
    </div>
  );
}
