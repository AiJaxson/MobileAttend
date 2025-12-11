import type { Employee } from '../types';

export const mockEmployees: Employee[] = [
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

export const departments = [...new Set(mockEmployees.map(e => e.department))];

