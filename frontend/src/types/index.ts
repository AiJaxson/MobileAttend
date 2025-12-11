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

export interface AttendanceStatus {
  checkedIn: CheckInRecord[];
  notCheckedIn: Employee[];
  totalEmployees: number;
  checkInCount: number;
}

export interface ServerInfo {
  ip: string;
  port: number;
  url: string;
}

export interface CheckInData {
  employeeId: number;
  employeeName: string;
  department: string;
  selfie: Blob;
}

export type CameraError = 
  | 'NotAllowedError' 
  | 'NotFoundError' 
  | 'NotReadableError' 
  | 'OverconstrainedError' 
  | 'camera_timeout'
  | 'unknown';

