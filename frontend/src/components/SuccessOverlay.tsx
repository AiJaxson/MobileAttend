interface SuccessOverlayProps {
  employeeName: string;
  department: string;
  timestamp: string;
  onReset: () => void;
}

export const SuccessOverlay = ({ 
  employeeName, 
  department, 
  timestamp, 
  onReset 
}: SuccessOverlayProps) => {
  const formattedTime = new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const formattedDate = new Date(timestamp).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="success-overlay">
      <div className="flex flex-col items-center px-6 animate-slide-up">
        {/* Success icon */}
        <div className="success-icon mb-6">
          <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Check-In Successful!</h1>
        
        {/* Employee info */}
        <div className="text-center mb-8">
          <p className="text-lg font-medium text-gray-900">{employeeName}</p>
          <p className="text-gray-500">{department}</p>
        </div>

        {/* Time info */}
        <div className="bg-gray-50 rounded-2xl px-8 py-4 text-center mb-8">
          <p className="text-3xl font-bold text-brand-primary">{formattedTime}</p>
          <p className="text-sm text-gray-500 mt-1">{formattedDate}</p>
        </div>

        {/* Action button */}
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary"
        >
          Check In Another Employee
        </button>
      </div>
    </div>
  );
};

