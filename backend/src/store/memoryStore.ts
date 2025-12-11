export interface Employee {
  id: number;
  name: string;
  department: string;
}

export interface CheckInRecord {
  id: string;
  employeeId: number;
  employeeName: string;
  department: string;
  timestamp: string;
  selfieUrl: string;
}

// Mock employee data
export const employees: Employee[] = [
  { id: 1, name: "Sarah Johnson", department: "Engineering" },
  { id: 2, name: "Michael Chen", department: "Engineering" },
  { id: 3, name: "Emily Rodriguez", department: "Marketing" },
  { id: 4, name: "David Kim", department: "Sales" },
  { id: 5, name: "Jessica Williams", department: "HR" },
  { id: 6, name: "James Brown", department: "Engineering" },
  { id: 7, name: "Amanda Martinez", department: "Finance" },
  { id: 8, name: "Christopher Lee", department: "Operations" },
  { id: 9, name: "Ashley Taylor", department: "Marketing" },
  { id: 10, name: "Matthew Anderson", department: "Sales" },
  { id: 11, name: "Stephanie Thomas", department: "Engineering" },
  { id: 12, name: "Daniel Jackson", department: "Finance" },
  { id: 13, name: "Nicole White", department: "HR" },
  { id: 14, name: "Kevin Harris", department: "Operations" },
  { id: 15, name: "Rachel Clark", department: "Marketing" },
];

// In-memory check-in storage (resets on server restart)
const checkIns: Map<number, CheckInRecord> = new Map();

// Generate unique ID
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Get all employees
export const getEmployees = (): Employee[] => {
  return employees;
};

// Add a check-in
export const addCheckIn = (
  employeeId: number,
  employeeName: string,
  department: string,
  selfieFilename: string
): CheckInRecord => {
  const record: CheckInRecord = {
    id: generateId(),
    employeeId,
    employeeName,
    department,
    timestamp: new Date().toISOString(),
    selfieUrl: `/uploads/${selfieFilename}`,
  };

  checkIns.set(employeeId, record);
  console.log(`[Store] Check-in recorded: ${employeeName} at ${record.timestamp}`);
  
  return record;
};

// Get today's check-ins
export const getTodayCheckIns = (): CheckInRecord[] => {
  const today = new Date().toDateString();
  
  return Array.from(checkIns.values()).filter(record => {
    const recordDate = new Date(record.timestamp).toDateString();
    return recordDate === today;
  });
};

// Get attendance status
export const getAttendanceStatus = () => {
  const todayCheckIns = getTodayCheckIns();
  const checkedInIds = new Set(todayCheckIns.map(r => r.employeeId));
  
  const notCheckedIn = employees.filter(emp => !checkedInIds.has(emp.id));

  return {
    checkedIn: todayCheckIns,
    notCheckedIn,
    totalEmployees: employees.length,
    checkInCount: todayCheckIns.length,
  };
};

// Check if employee has checked in today
export const hasCheckedInToday = (employeeId: number): boolean => {
  const record = checkIns.get(employeeId);
  if (!record) return false;
  
  const today = new Date().toDateString();
  const recordDate = new Date(record.timestamp).toDateString();
  
  return today === recordDate;
};

// Clear all check-ins (for testing)
export const clearCheckIns = (): void => {
  checkIns.clear();
  console.log('[Store] All check-ins cleared');
};

