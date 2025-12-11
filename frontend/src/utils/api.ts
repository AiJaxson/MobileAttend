import type { Employee, AttendanceStatus, ServerInfo, CheckInRecord } from '../types';

const API_BASE = '/api';

/**
 * Creates a fetch request with timeout
 */
const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeoutMs = 2000
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

/**
 * Fetch all employees for autocomplete
 */
export const fetchEmployees = async (): Promise<Employee[]> => {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/employees`, {}, 2000);
    if (!response.ok) throw new Error('Failed to fetch employees');
    return await response.json();
  } catch (error) {
    console.error('[API] Failed to fetch employees:', error);
    // Return empty array - component will handle fallback
    return [];
  }
};

/**
 * Submit a check-in
 */
export const submitCheckIn = async (
  employeeId: number,
  employeeName: string,
  department: string,
  selfie: Blob
): Promise<CheckInRecord | null> => {
  const formData = new FormData();
  formData.append('employeeId', String(employeeId));
  formData.append('employeeName', employeeName);
  formData.append('department', department);
  formData.append('selfie', selfie, 'selfie.jpg');

  try {
    const response = await fetchWithTimeout(
      `${API_BASE}/checkin`,
      {
        method: 'POST',
        body: formData,
      },
      3000
    );
    
    if (!response.ok) throw new Error('Check-in failed');
    return await response.json();
  } catch (error) {
    console.error('[API] Check-in failed:', error);
    return null;
  }
};

/**
 * Fetch today's attendance status
 */
export const fetchAttendance = async (): Promise<AttendanceStatus | null> => {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/attendance`, {}, 2000);
    if (!response.ok) throw new Error('Failed to fetch attendance');
    return await response.json();
  } catch (error) {
    console.error('[API] Failed to fetch attendance:', error);
    return null;
  }
};

/**
 * Fetch server info (local IP)
 */
export const fetchServerInfo = async (): Promise<ServerInfo | null> => {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/server-info`, {}, 2000);
    if (!response.ok) throw new Error('Failed to fetch server info');
    return await response.json();
  } catch (error) {
    console.error('[API] Failed to fetch server info:', error);
    return null;
  }
};

