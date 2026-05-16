"use client";

import { openDB, type IDBPDatabase } from "idb";
import type { Itinerary, TripInput } from "../schemas";

const DB_NAME = "travel-itinerary";
const DB_VERSION = 1;
const STORE = "trips";

export interface StoredTrip {
  tripInput: TripInput;
  itinerary: Itinerary;
  updatedAt: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB only available in the browser");
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "tripInput.id" });
          store.createIndex("updatedAt", "updatedAt");
        }
      },
    });
  }
  return dbPromise;
}

export async function saveTrip(
  tripInput: TripInput,
  itinerary: Itinerary,
): Promise<void> {
  const db = await getDb();
  const record: StoredTrip = {
    tripInput,
    itinerary,
    updatedAt: new Date().toISOString(),
  };
  await db.put(STORE, record);
}

export async function getTrip(id: string): Promise<StoredTrip | undefined> {
  const db = await getDb();
  return db.get(STORE, id);
}

export async function listTrips(): Promise<StoredTrip[]> {
  const db = await getDb();
  const all = (await db.getAll(STORE)) as StoredTrip[];
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function deleteTrip(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, id);
}
