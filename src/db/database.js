import Dexie from 'dexie';

export const db = new Dexie('ApexCoachOS');

db.version(1).stores({
  profiles: '++id, name',
  exercises: '++id, name, muscle, equipment',
  sessions: '++id, profileId, date',
  sets: '++id, sessionId, exerciseId, date',
  foods: '++id, name, halal',
  meals: '++id, profileId, date',
  recoveries: '++id, profileId, date'
});

export async function getActiveProfileId() {
  const v = localStorage.getItem('activeProfileId');
  return v ? Number(v) : null;
}

export function setActiveProfileId(id) {
  localStorage.setItem('activeProfileId', String(id));
}

export async function seedIfEmpty(seed) {
  if ((await db.exercises.count()) === 0) await db.exercises.bulkAdd(seed.exercises);
  if ((await db.foods.count()) === 0) await db.foods.bulkAdd(seed.foods);
}

export async function requestPersistence() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch (e) {
    /* ignoré */
  }
}
