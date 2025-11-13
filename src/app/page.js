'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { MagnifyingGlassIcon, UserPlusIcon, UsersIcon, InformationCircleIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [infoVisible, setInfoVisible] = useState(true);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  // Fetch students when the query changes (debounced + cancellable)
  useEffect(() => {
    // clear previous debounce
    if (debounceRef.current) clearTimeout(debounceRef.current);

    // if query is empty, clear results and don't call API
    if (!searchQuery || searchQuery.trim().length === 0) {
      setStudents([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    debounceRef.current = setTimeout(() => {
      // cancel previous fetch
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      fetch(`/api/students/search?q=${encodeURIComponent(searchQuery)}`, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error('Search failed');
          return res.json();
        })
        .then((data) => {
          setStudents(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return; // ignore cancels
          console.error('Search error:', err);
          setError('Unable to fetch results');
          setStudents([]);
        })
        .finally(() => {
          setLoading(false);
        });
    }, 300); // 300ms debounce

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [searchQuery]);

  const handleLogout = () => {
    // Clear cookie client-side (won't work for httpOnly, so use API if you have one)
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <MagnifyingGlassIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ADSA SmartDesk</h1>
                <p className="text-sm text-gray-500">Quick search of student records across departments and batches</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setInfoVisible((v) => !v)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                  infoVisible
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
                aria-pressed={infoVisible}
              >
                <InformationCircleIcon className="h-4 w-4" />
                <span>About</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Search Section */}
          <section className="lg:col-span-2 space-y-6">
            <div className="space-y-2">
              <label htmlFor="student-search" className="block text-sm font-semibold text-gray-900">
                Search Students
              </label>
              <p className="text-sm text-gray-600">Search by name, place, or phone number</p>
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="student-search"
                type="search"
                role="searchbox"
                aria-label="Search students by name, place or phone"
                placeholder="Start typing a name, place or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-3 px-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
              />
              <div className="absolute right-3 top-3">
                {loading && (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {!loading && students.length === 0 && searchQuery.trim().length > 0 && !error && (
                <div className="bg-gray-50 border border-gray-200 text-gray-600 px-4 py-3 rounded-xl text-center">
                  <p className="text-sm">No students found matching your search.</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {students.map((student) => (
                  <div
                    key={student._id}
                    className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">{student.name}</h3>
                          <p className="text-sm text-gray-500 mb-2">
                            <span className="font-medium text-gray-900">{student.place}</span> • {student.phone}
                          </p>
                          <p className="text-xs text-gray-400">{student.education} • {student.year}</p>
                        </div>
                        <div className="ml-4 flex-shrink-0">
                          <button
                            onClick={() => router.push(`/students/${student._id}`)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-lg text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Sidebar */}
          <aside className="space-y-6">
            {infoVisible && (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <InformationCircleIcon className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Alathurpadi Dars</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                Alathurpadi Dars is held at Alathurpadi Juma Masjid, a historical Masjid situated in Alathurpadi town, has a history of more than 100 years. With the boundless help of the natives of Mahall, our Dars has more than 200 full-time students and over 50 local students in between Isha-Maghrib and Morning under the supervision of four Usthads.                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                    <span><strong>Location:</strong>Alathurpadi, Melmuri, Malappuram, Kerala 676505</span>
                  </li>
                  
                </ul>
              </div>
            )}

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h4>
              <div className="space-y-2">
                <a
                  href="/students/add"
                  className="flex items-center justify-center space-x-2 w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                >
                  <UserPlusIcon className="h-5 w-5" />
                  <span>Add New Student</span>
                </a>
                <a
                  href="/students/all-students"
                  className="flex items-center justify-center space-x-2 w-full border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <UsersIcon className="h-5 w-5" />
                  <span>Browse All Students</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}