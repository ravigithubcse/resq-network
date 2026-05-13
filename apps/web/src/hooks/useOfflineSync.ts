import { useEffect, useState, useCallback } from 'react';

interface QueuedItem {
  id?: number;
  url: string;
  method: string;
  body: any;
  timestamp: number;
}

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      requestBackgroundSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    updatePendingCount();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const updatePendingCount = async () => {
    try {
      const db = await openDB();
      const tx = db.transaction('pending', 'readonly');
      const count = await tx.objectStore('pending').count();
      setPendingCount(count);
    } catch {
      setPendingCount(0);
    }
  };

  const queueSubmission = useCallback(async (item: Omit<QueuedItem, 'timestamp'>) => {
    const db = await openDB();
    const tx = db.transaction('pending', 'readwrite');
    await tx.objectStore('pending').add({ ...item, timestamp: Date.now() });
    await updatePendingCount();

    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      const registration = await navigator.serviceWorker.ready;
      await registration.sync.register('sync-resources');
    }
  }, []);

  const requestBackgroundSync = async () => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      const registration = await navigator.serviceWorker.ready;
      try {
        await registration.sync.register('sync-resources');
      } catch {
        console.log('Background sync not supported');
      }
    }
  };

  return { isOnline, pendingCount, queueSubmission, updatePendingCount };
};

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('resq-offline', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('pending')) {
        db.createObjectStore('pending', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}
