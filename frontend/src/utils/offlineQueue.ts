import type { CheckInData } from '../types';

const QUEUE_KEY = 'mobileattend_offline_queue';

interface QueuedCheckIn extends CheckInData {
  queuedAt: number;
  selfieBase64: string;
}

/**
 * Queue a check-in for later submission when offline
 */
export const queueOfflineCheckIn = async (data: CheckInData): Promise<void> => {
  try {
    // Convert blob to base64 for storage
    const selfieBase64 = await blobToBase64(data.selfie);
    
    const queue = getOfflineQueue();
    queue.push({
      ...data,
      selfieBase64,
      queuedAt: Date.now(),
    });
    
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    console.log('[OfflineQueue] Check-in queued for later sync');
  } catch (error) {
    console.error('[OfflineQueue] Failed to queue check-in:', error);
  }
};

/**
 * Get all queued check-ins
 */
export const getOfflineQueue = (): QueuedCheckIn[] => {
  try {
    const stored = localStorage.getItem(QUEUE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

/**
 * Clear the offline queue
 */
export const clearOfflineQueue = (): void => {
  localStorage.removeItem(QUEUE_KEY);
};

/**
 * Check if there are pending offline check-ins
 */
export const hasPendingCheckIns = (): boolean => {
  return getOfflineQueue().length > 0;
};

/**
 * Convert blob to base64 string
 */
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Convert base64 string back to blob
 */
export const base64ToBlob = (base64: string): Blob => {
  const parts = base64.split(',');
  const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(parts[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

