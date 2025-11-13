'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PencilIcon, TrashIcon, ArrowLeftIcon, UserIcon, MapPinIcon, PhoneIcon, HomeIcon, UserGroupIcon, AcademicCapIcon, BuildingOfficeIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function StudentDetail() {
  const params = useParams();
  const router = useRouter();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchStudent();
    // eslint-disable-next-line
  }, [params.id]);

  const fetchStudent = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/students/${params.id}`);
      const data = await res.json();
      console.log('API returned:', data); // debug
      if (!res.ok) {
        setError(data.error || 'Failed to fetch student.');
        setStudent(null);
      } else if (data.error) {
        setError(data.error);
        setStudent(null);
      } else {
        setStudent(data);
        setFormData(data);
      }
    } catch (err) {
      setError('Network error');
      setStudent(null);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await fetch(`/api/students/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    setEditing(false);
    fetchStudent();
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      await fetch(`/api/students/${params.id}`, { method: 'DELETE' });
      router.push('/');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading student details...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <XCircleIcon className="h-6 w-6 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error</h3>
          <p className="text-gray-700 mb-6">{error}</p>
          <button 
            onClick={fetchStudent}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    </div>
  );
  
  if (!student) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-md w-full mx-4 text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
          <UserIcon className="h-6 w-6 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Student Not Found</h3>
        <p className="text-gray-700 mb-6">The student record you're looking for doesn't exist.</p>
        <button 
          onClick={() => router.push('/')}
          className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          Back to Search
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => router.push('/')}
                className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Back to search"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Student Profile</h1>
                <p className="text-sm text-gray-500">View and manage student details</p>
              </div>
            </div>
            {!editing && (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <PencilIcon className="h-4 w-4" />
                  <span>Edit Profile</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {editing ? (
            <form onSubmit={handleUpdate} className="p-8">
              <div className="space-y-6 mb-8">
                {/* Personal Information Section */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <UserIcon className="w-5 h-5 text-indigo-600 mr-2" />
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                      <div className="relative">
                        <UserIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="name"
                          name="name"
                          value={formData.name || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="place" className="block text-sm font-medium text-gray-700 mb-2">Place *</label>
                      <div className="relative">
                        <MapPinIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="place"
                          name="place"
                          value={formData.place || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                      <div className="relative">
                        <HomeIcon className="absolute left-3 top-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <textarea
                          id="address"
                          name="address"
                          value={formData.address || ''}
                          onChange={handleChange}
                          rows={3}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors resize-none"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                      <div className="relative">
                        <PhoneIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="phone"
                          name="phone"
                          value={formData.phone || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                      <div className="relative">
                        <CheckCircleIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <select
                          id="status"
                          name="status"
                          value={formData.status || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 bg-white transition-colors"
                        >
                          <option value="active">Active</option>
                          <option value="Moved">Moved</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Family Information Section */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <UserGroupIcon className="w-5 h-5 text-indigo-600 mr-2" />
                    Family Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="fatherName" className="block text-sm font-medium text-gray-700 mb-2">Father's Name *</label>
                      <div className="relative">
                        <UserIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="fatherName"
                          name="fatherName"
                          value={formData.fatherName || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="fatherPhone" className="block text-sm font-medium text-gray-700 mb-2">Father's Phone *</label>
                      <div className="relative">
                        <PhoneIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="fatherPhone"
                          name="fatherPhone"
                          value={formData.fatherPhone || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Education Information Section */}
                <div className="pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <AcademicCapIcon className="w-5 h-5 text-indigo-600 mr-2" />
                    Education Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label htmlFor="education" className="block text-sm font-medium text-gray-700 mb-2">Education Level *</label>
                      <div className="relative">
                        <AcademicCapIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="education"
                          name="education"
                          value={formData.education || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">Year *</label>
                      <div className="relative">
                        <BuildingOfficeIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="year"
                          name="year"
                          value={formData.year || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="university" className="block text-sm font-medium text-gray-700 mb-2">University/School *</label>
                      <div className="relative">
                        <BuildingOfficeIcon className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none w-5 h-5 text-gray-400" />
                        <input
                          id="university"
                          name="university"
                          value={formData.university || ''}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Update Student
                </button>
              </div>
            </form>
          ) : (
            <div className="p-8">
              <div className="space-y-6 mb-8">
                {/* Personal Information Section */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <UserIcon className="w-5 h-5 text-indigo-600 mr-2" />
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                      <p className="text-lg font-semibold text-gray-900">{student.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Place</label>
                      <p className="text-gray-700">{student.place}</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                      <p className="text-gray-700 whitespace-pre-wrap">{student.address}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                      <p className="text-gray-700">{student.phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        student.status === 'active' ? 'bg-green-100 text-green-800' :
                        student.status === 'Moved' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {student.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Family Information Section */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <UserGroupIcon className="w-5 h-5 text-indigo-600 mr-2" />
                    Family Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Father's Name</label>
                      <p className="text-gray-700">{student.fatherName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Father's Phone</label>
                      <p className="text-gray-700">{student.fatherPhone}</p>
                    </div>
                  </div>
                </div>

                {/* Education Information Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <AcademicCapIcon className="w-5 h-5 text-indigo-600 mr-2" />
                    Education Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Education Level</label>
                      <p className="text-gray-700">{student.education}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Year</label>
                      <p className="text-gray-700">{student.year}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">University/School</label>
                      <p className="text-gray-700">{student.university}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-6 border-t border-gray-200">
                <label className="block text-sm font-medium text-gray-500 mb-1">Created Date</label>
                <p className="text-gray-700">{student.createdAt ? new Date(student.createdAt).toLocaleDateString() : '-'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}