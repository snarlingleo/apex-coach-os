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
  const exNames = new Set((await db.exercises.toArray()).map((e) => e.name));
  const newEx = seed.exercises.filter((e) => !exNames.has(e.name));
  if (newEx.length) await db.exercises.bulkAdd(newEx);

  const foodNames = new Set((await db.foods.toArray()).map((f) => f.name));
  const newFoods = seed.foods.filter((f) => !foodNames.has(f.name));
  if (newFoods.length) await db.foods.bulkAdd(newFoods);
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
