import { useState, useEffect } from 'preact/hooks';
import { Link } from 'preact-router/match';
import type { AttendanceStatus, ServerInfo } from '../types';
import { fetchAttendance, fetchServerInfo } from '../utils/api';

export const Admin = () => {
  const [attendance, setAttendance] = useState<AttendanceStatus | null>(null);
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'in' | 'out'>('in');

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    const [attendanceData, serverData] = await Promise.all([
      fetchAttendance(),
      fetchServerInfo(),
    ]);

    if (attendanceData) {
      setAttendance(attendanceData);
    } else {
      setError('Failed to load attendance data');
    }

    setServerInfo(serverData);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkInPercentage = attendance
    ? Math.round((attendance.checkInCount / attendance.totalEmployees) * 100)
    : 0;

  return (
    <div className="min-h-full flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-brand-primary text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 -ml-2 hover:bg-white/10 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="font-bold text-lg">Admin Dashboard</h1>
          </div>
          <button
            onClick={loadData}
            disabled={isLoading}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <svg
              className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        {/* Server Info Card */}
        {serverInfo && (
          <div className="card p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Check-in URL (Share with employees)</p>
                <p className="font-mono text-brand-primary font-semibold">{serverInfo.url}</p>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(serverInfo.url)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Copy URL"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="card p-4 mb-6 bg-red-50 border-red-200">
            <p className="text-red-600">{error}</p>
            <button
              onClick={loadData}
              className="mt-2 text-sm text-red-600 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Stats Cards */}
        {attendance && (
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{attendance.checkInCount}</p>
                  <p className="text-sm text-gray-500">Checked In</p>
                </div>
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{attendance.notCheckedIn.length}</p>
                  <p className="text-sm text-gray-500">Not Checked In</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress bar */}
        {attendance && (
          <div className="card p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Attendance Progress</span>
              <span className="text-sm text-gray-500">{checkInPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-brand-primary h-3 rounded-full transition-all duration-500"
                style={{ width: `${checkInPercentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {attendance.checkInCount} of {attendance.totalEmployees} employees checked in
            </p>
          </div>
        )}

        {/* Tab buttons */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('in')}
            className={`flex-1 py-2 px-4 rounded-xl font-medium transition-colors ${
              activeTab === 'in'
                ? 'bg-brand-primary text-white'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            Checked In ({attendance?.checkInCount || 0})
          </button>
          <button
            onClick={() => setActiveTab('out')}
            className={`flex-1 py-2 px-4 rounded-xl font-medium transition-colors ${
              activeTab === 'out'
                ? 'bg-brand-primary text-white'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            Not Checked In ({attendance?.notCheckedIn.length || 0})
          </button>
        </div>

        {/* Employee lists */}
        {isLoading ? (
          <div className="card p-8 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-brand-100 border-t-brand-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="card overflow-hidden">
            {activeTab === 'in' ? (
              // Checked in list
              attendance?.checkedIn.length ? (
                <div className="divide-y divide-gray-100">
                  {attendance.checkedIn.map((record) => (
                    <div key={record.id} className="p-4 flex items-center gap-4">
                      <img
                        src={record.selfieUrl}
                        alt={record.employeeName}
                        className="w-12 h-12 rounded-full object-cover bg-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{record.employeeName}</p>
                        <p className="text-sm text-gray-500">{record.department}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-brand-primary">
                          {new Date(record.timestamp).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true,
                          })}
                        </p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Present
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <p>No check-ins yet</p>
                </div>
              )
            ) : (
              // Not checked in list
              attendance?.notCheckedIn.length ? (
                <div className="divide-y divide-gray-100">
                  {attendance.notCheckedIn.map((employee) => (
                    <div key={employee.id} className="p-4 flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 font-semibold">
                        {employee.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{employee.name}</p>
                        <p className="text-sm text-gray-500">{employee.department}</p>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        Absent
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-3 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p>Everyone has checked in!</p>
                </div>
              )
            )}
          </div>
        )}
      </main>
    </div>
  );
};

