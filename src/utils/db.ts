import { CardTrick, PracticeRoutine } from "../types";

const DB_NAME = "CardTricksDB";
const STORE_NAME = "tricks";
const ROUTINES_STORE_NAME = "routines";
const DB_VERSION = 2;

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(ROUTINES_STORE_NAME)) {
        db.createObjectStore(ROUTINES_STORE_NAME, { keyPath: "id" });
      }
    };
  });
}

export async function getAllTricks(): Promise<CardTrick[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result as CardTrick[]);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.warn("IndexedDB error, falling back to empty list:", error);
    return [];
  }
}

export async function saveTrick(trick: CardTrick): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(trick);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Failed to save trick to IndexedDB:", error);
    throw error;
  }
}

export async function deleteTrick(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Failed to delete trick from IndexedDB:", error);
    throw error;
  }
}

export async function getAllRoutines(): Promise<PracticeRoutine[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(ROUTINES_STORE_NAME, "readonly");
      const store = transaction.objectStore(ROUTINES_STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result as PracticeRoutine[]);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.warn("IndexedDB error with routines, falling back to empty list:", error);
    return [];
  }
}

export async function saveRoutine(routine: PracticeRoutine): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(ROUTINES_STORE_NAME, "readwrite");
      const store = transaction.objectStore(ROUTINES_STORE_NAME);
      const request = store.put(routine);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Failed to save routine to IndexedDB:", error);
    throw error;
  }
}

export async function deleteRoutine(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(ROUTINES_STORE_NAME, "readwrite");
      const store = transaction.objectStore(ROUTINES_STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Failed to delete routine from IndexedDB:", error);
    throw error;
  }
}
