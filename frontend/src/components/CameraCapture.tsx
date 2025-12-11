import { useCamera } from '../hooks/useCamera';
import type { CameraError } from '../types';

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
  capturedImage: string | null;
  onRetake: () => void;
}

const ErrorMessages: Record<CameraError, string> = {
  NotAllowedError: 'Camera access denied. Please allow camera access in your browser settings.',
  NotFoundError: 'No camera found on this device.',
  NotReadableError: 'Camera is in use by another application.',
  OverconstrainedError: 'Camera does not meet requirements.',
  camera_timeout: 'Camera took too long to start.',
  unknown: 'Unable to access camera.',
};

export const CameraCapture = ({ onCapture, capturedImage, onRetake }: CameraCaptureProps) => {
  const { videoRef, isReady, error, capture, restart } = useCamera();

  const handleCapture = async () => {
    const blob = await capture();
    if (blob) {
      onCapture(blob);
    }
  };

  const handleFileUpload = (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      onCapture(file);
    }
  };

  // Show captured image
  if (capturedImage) {
    return (
      <div className="camera-container">
        <img
          src={capturedImage}
          alt="Captured selfie"
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
          <button
            type="button"
            onClick={onRetake}
            className="px-4 py-2 bg-white/90 text-gray-700 rounded-full text-sm font-medium shadow-lg hover:bg-white transition-colors"
          >
            ↺ Retake
          </button>
        </div>
      </div>
    );
  }

  // Show error state with file upload fallback
  if (error) {
    return (
      <div className="camera-container bg-gray-100 flex flex-col items-center justify-center p-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className="text-sm text-gray-600 mb-2">{ErrorMessages[error]}</p>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-xs">
          <label className="btn-primary cursor-pointer text-center">
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Upload Photo
            <input
              type="file"
              accept="image/*"
              capture="user"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={restart}
            className="btn-secondary"
          >
            Try Camera Again
          </button>
        </div>
      </div>
    );
  }

  // Show camera feed
  return (
    <div className="camera-container">
      {/* Video feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="camera-video"
      />

      {/* Loading overlay */}
      {!isReady && (
        <div className="camera-overlay bg-gray-900/80">
          <div className="text-center text-white">
            <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm">Starting camera...</p>
          </div>
        </div>
      )}

      {/* Capture button */}
      {isReady && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
          <button
            type="button"
            onClick={handleCapture}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
            aria-label="Take photo"
          >
            <div className="w-12 h-12 bg-brand-primary rounded-full" />
          </button>
        </div>
      )}

      {/* Guide overlay */}
      {isReady && (
        <div className="absolute top-4 left-0 right-0 text-center">
          <span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full">
            Position your face and tap to capture
          </span>
        </div>
      )}
    </div>
  );
};

