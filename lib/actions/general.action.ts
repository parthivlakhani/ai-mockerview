'use server';

import { db } from "@/firebase/admin";

const byNewestFirst = (a: Interview, b: Interview) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export async function getInterviewById(id: string): Promise<Interview | null> {
  if (!id) return null;

  try {
    const record = await db.collection('interviews').doc(id).get();

    if (!record.exists) return null;

    return { id: record.id, ...record.data() } as Interview;
  } catch (error) {
    console.error('Failed to load interview', id, error);
    return null;
  }
}

export async function getInterviewsByUserId(userId: string): Promise<Interview[]> {
  if (!userId) return [];

  try {
    const snapshot = await db.collection('interviews').where('userId', '==', userId).get();

    return snapshot.docs
      .map((record) => ({ id: record.id, ...record.data() }) as Interview)
      .sort(byNewestFirst);
  } catch (error) {
    console.error('Failed to load interviews for user', userId, error);
    return [];
  }
}

export async function getLatestInterviews(userId: string, limit = 20): Promise<Interview[]> {
  try {
    const snapshot = await db.collection('interviews').where('finalized', '==', true).limit(limit).get();

    return snapshot.docs
      .map((record) => ({ id: record.id, ...record.data() }) as Interview)
      .filter((interview) => interview.userId !== userId)
      .sort(byNewestFirst)
      .slice(0, limit);
  } catch (error) {
    console.error('Failed to load the latest interviews', error);
    return [];
  }
}
