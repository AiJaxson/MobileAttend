import { useState, useEffect, useRef, useCallback } from 'preact/hooks';
import type { Employee } from '../types';
import { fetchEmployees } from '../utils/api';
import { mockEmployees } from '../data/mockEmployees';

interface NameAutocompleteProps {
  onSelect: (employee: Employee) => void;
  selectedEmployee: Employee | null;
  onClear: () => void;
}

export const NameAutocomplete = ({ onSelect, selectedEmployee, onClear }: NameAutocompleteProps) => {
  const [query, setQuery] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load employees on mount
  useEffect(() => {
    const loadEmployees = async () => {
      setIsLoading(true);
      const data = await fetchEmployees();
      // Fall back to mock data if API fails
      setEmployees(data.length > 0 ? data : mockEmployees);
      setIsLoading(false);
    };
    loadEmployees();
  }, []);

  // Filter employees based on query
  useEffect(() => {
    if (!query.trim()) {
      setFilteredEmployees([]);
      setIsOpen(false);
      return;
    }

    const filtered = employees.filter(emp =>
      emp.name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredEmployees(filtered);
    setIsOpen(filtered.length > 0);
    setActiveIndex(-1);
  }, [query, employees]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = useCallback((employee: Employee) => {
    onSelect(employee);
    setQuery(employee.name);
    setIsOpen(false);
  }, [onSelect]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => 
          prev < filteredEmployees.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => (prev > 0 ? prev - 1 : prev));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && filteredEmployees[activeIndex]) {
          handleSelect(filteredEmployees[activeIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  const handleClear = () => {
    setQuery('');
    onClear();
    inputRef.current?.focus();
  };

  // If employee is selected, show selected state
  if (selectedEmployee) {
    return (
      <div className="relative">
        <div className="input flex items-center justify-between bg-brand-50 border-brand-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center text-white font-semibold">
              {selectedEmployee.name.charAt(0)}
            </div>
            <div>
              <p className="font-medium text-gray-900">{selectedEmployee.name}</p>
              <p className="text-sm text-gray-500">{selectedEmployee.department}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Clear selection"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
          onFocus={() => query && filteredEmployees.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={isLoading ? 'Loading...' : 'Type your name...'}
          disabled={isLoading}
          className="input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div ref={dropdownRef} className="autocomplete-dropdown">
          {filteredEmployees.map((employee, index) => (
            <button
              key={employee.id}
              type="button"
              onClick={() => handleSelect(employee)}
              className={`autocomplete-item w-full text-left flex items-center gap-3 ${
                index === activeIndex ? 'active' : ''
              }`}
            >
              <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-primary font-semibold">
                {employee.name.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-gray-900">{employee.name}</p>
                <p className="text-sm text-gray-500">{employee.department}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

