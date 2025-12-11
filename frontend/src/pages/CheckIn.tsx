import { useState, useCallback } from 'preact/hooks';
import type { Employee } from '../types';
import { Header } from '../components/Header';
import { CameraCapture } from '../components/CameraCapture';
import { NameAutocomplete } from '../components/NameAutocomplete';
import { SuccessOverlay } from '../components/SuccessOverlay';
import { compressImage } from '../utils/imageCompressor';
import { submitCheckIn } from '../utils/api';
import { queueOfflineCheckIn } from '../utils/offlineQueue';

interface CheckInState {
  selectedEmployee: Employee | null;
  selfieBlob: Blob | null;
  selfiePreview: string | null;
  isSubmitting: boolean;
  success: {
    employeeName: string;
    department: string;
    timestamp: string;
  } | null;
  error: string | null;
}

export const CheckIn = () => {
  const [state, setState] = useState<CheckInState>({
    selectedEmployee: null,
    selfieBlob: null,
    selfiePreview: null,
    isSubmitting: false,
    success: null,
    error: null,
  });

  const handleEmployeeSelect = useCallback((employee: Employee) => {
    setState(prev => ({ ...prev, selectedEmployee: employee, error: null }));
  }, []);

  const handleEmployeeClear = useCallback(() => {
    setState(prev => ({ ...prev, selectedEmployee: null }));
  }, []);

  const handleCapture = useCallback(async (blob: Blob) => {
    // Compress the image
    const compressed = await compressImage(blob);
    const previewUrl = URL.createObjectURL(compressed);
    
    setState(prev => ({
      ...prev,
      selfieBlob: compressed,
      selfiePreview: previewUrl,
      error: null,
    }));
  }, []);

  const handleRetake = useCallback(() => {
    if (state.selfiePreview) {
      URL.revokeObjectURL(state.selfiePreview);
    }
    setState(prev => ({
      ...prev,
      selfieBlob: null,
      selfiePreview: null,
    }));
  }, [state.selfiePreview]);

  const handleSubmit = useCallback(async () => {
    const { selectedEmployee, selfieBlob } = state;
    
    if (!selectedEmployee || !selfieBlob) {
      setState(prev => ({
        ...prev,
        error: 'Please select your name and take a selfie',
      }));
      return;
    }

    setState(prev => ({ ...prev, isSubmitting: true, error: null }));
    
    const timestamp = new Date().toISOString();

    // Show success immediately (optimistic UI)
    setState(prev => ({
      ...prev,
      success: {
        employeeName: selectedEmployee.name,
        department: selectedEmployee.department,
        timestamp,
      },
    }));

    // Submit in background
    const result = await submitCheckIn(
      selectedEmployee.id,
      selectedEmployee.name,
      selectedEmployee.department,
      selfieBlob
    );

    if (!result) {
      // Queue for offline sync
      await queueOfflineCheckIn({
        employeeId: selectedEmployee.id,
        employeeName: selectedEmployee.name,
        department: selectedEmployee.department,
        selfie: selfieBlob,
      });
      console.log('[CheckIn] Queued for offline sync');
    }

    setState(prev => ({ ...prev, isSubmitting: false }));
  }, [state]);

  const handleReset = useCallback(() => {
    if (state.selfiePreview) {
      URL.revokeObjectURL(state.selfiePreview);
    }
    setState({
      selectedEmployee: null,
      selfieBlob: null,
      selfiePreview: null,
      isSubmitting: false,
      success: null,
      error: null,
    });
  }, [state.selfiePreview]);

  const canSubmit = state.selectedEmployee && state.selfieBlob && !state.isSubmitting;

  // Show success overlay
  if (state.success) {
    return (
      <SuccessOverlay
        employeeName={state.success.employeeName}
        department={state.success.department}
        timestamp={state.success.timestamp}
        onReset={handleReset}
      />
    );
  }

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-full flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        {/* Camera section - at top for immediate loading */}
        <div className="mb-6">
          <CameraCapture
            onCapture={handleCapture}
            capturedImage={state.selfiePreview}
            onRetake={handleRetake}
          />
        </div>

        {/* Name input */}
        <div className="mb-4">
          <NameAutocomplete
            onSelect={handleEmployeeSelect}
            selectedEmployee={state.selectedEmployee}
            onClear={handleEmployeeClear}
          />
        </div>

        {/* Time display */}
        <div className="flex items-center gap-2 text-gray-500 mb-6">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">
            {currentDate} • <span className="font-semibold text-gray-700">{currentTime}</span>
          </span>
        </div>

        {/* Error message */}
        {state.error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {state.error}
          </div>
        )}

        {/* Submit button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
            canSubmit
              ? 'bg-brand-primary text-white hover:bg-brand-primary-light active:bg-brand-primary-dark shadow-lg shadow-brand-primary/25'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {state.isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Checking In...
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Check In
            </>
          )}
        </button>

        {/* Helper text */}
        {!canSubmit && !state.error && (
          <p className="text-center text-sm text-gray-400 mt-4">
            {!state.selectedEmployee && !state.selfieBlob
              ? 'Take a selfie and enter your name to check in'
              : !state.selfieBlob
              ? 'Take a selfie to continue'
              : 'Enter your name to continue'}
          </p>
        )}
      </main>
    </div>
  );
};

