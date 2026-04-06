import { openDB } from "idb";

const DB_NAME = "coachflow-db";
const DB_VERSION = 1;
const QUEUE_STORE = "offline-queue";

export async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: "id", autoIncrement: true });
      }
    },
  });
}

export async function addToSyncQueue(endpoint: string, payload: any) {
  const db = await initDB();
  const tx = db.transaction(QUEUE_STORE, "readwrite");
  await tx.store.add({
    endpoint,
    payload,
    timestamp: Date.now(),
  });
  await tx.done;

  if ("serviceWorker" in navigator && "SyncManager" in window) {
    try {
      const registration = await navigator.serviceWorker.ready;
      // @ts-ignore
      await registration.sync.register("sync-workouts");
    } catch (e) {
      console.error("Background sync failed", e);
    }
  }
}

export async function processSyncQueue() {
  if (typeof window === "undefined" || !navigator.onLine) return;

  const db = await initDB();
  const tx = db.transaction(QUEUE_STORE, "readwrite");
  const requests = await tx.store.getAll();

  if (requests.length === 0) return;

  for (const req of requests) {
    try {
      const response = await fetch(req.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req.payload),
      });

      if (response.ok) {
        const deleteTx = db.transaction(QUEUE_STORE, "readwrite");
        await deleteTx.store.delete(req.id);
        await deleteTx.done;
      }
    } catch (error) {
      console.error("Failed to sync request", req, error);
      break; 
    }
  }
}

// Client-side listener to process queue when coming back online
if (typeof window !== "undefined") {
  window.addEventListener("online", processSyncQueue);
  
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "SYNC_WORKOUTS") {
        processSyncQueue();
      }
    });
  }
}
