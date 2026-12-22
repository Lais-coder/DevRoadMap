import AsyncStorage from '@react-native-async-storage/async-storage';

import { isValidStudyLink } from '../tasks/studyLink';
import { isStudyTrack } from '../tracks/trackTypes';
import {
  SUBJECT_COLORS,
  type Subject,
  type Topic,
  type TopicPriority,
  type TopicStatus,
} from './subjectTypes';

const SUBJECTS_STORAGE_KEY = '@devroadmap/subjects/v1';
const TOPICS_STORAGE_KEY = '@devroadmap/topics/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTopicStatus(value: unknown): value is TopicStatus {
  return (
    value === 'not_started' ||
    value === 'in_progress' ||
    value === 'completed' ||
    value === 'review'
  );
}

function isTopicPriority(value: unknown): value is TopicPriority {
  return value === 'low' || value === 'medium' || value === 'high';
}

function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

function isSubject(value: unknown): value is Subject {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    (value.description === undefined ||
      typeof value.description === 'string') &&
    isValidHexColor(value.color) &&
    typeof value.createdAt === 'string'
  );
}

function isTopic(value: unknown): value is Topic {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.subjectId === 'string' &&
    value.subjectId.length > 0 &&
    (value.parentId === undefined ||
      (typeof value.parentId === 'string' && value.parentId.length > 0)) &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    isTopicStatus(value.status) &&
    isTopicPriority(value.priority) &&
    (value.notes === undefined || typeof value.notes === 'string') &&
    (value.studyLink === undefined || isValidStudyLink(value.studyLink)) &&
    typeof value.createdAt === 'string'
  );
}

export interface SubjectsSnapshot {
  subjects: Subject[];
  topics: Topic[];
}

export async function loadSubjectsSnapshot(): Promise<SubjectsSnapshot> {
  const [rawSubjects, rawTopics] = await Promise.all([
    AsyncStorage.getItem(SUBJECTS_STORAGE_KEY),
    AsyncStorage.getItem(TOPICS_STORAGE_KEY),
  ]);

  let subjects: Subject[] = [];
  if (rawSubjects !== null) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawSubjects);
    } catch {
      throw new Error('Os dados das disciplinas estão corrompidos.');
    }
    if (!Array.isArray(parsed)) {
      throw new Error('Os dados salvos das disciplinas têm um formato inválido.');
    }
    subjects = parsed.filter(isSubject).map((subject) => ({
      ...subject,
      color: subject.color || SUBJECT_COLORS[0],
      // Disciplinas salvas antes das páginas de estudo não têm `tracks`.
      tracks: Array.isArray(subject.tracks)
        ? subject.tracks.filter(isStudyTrack)
        : [],
    }));
  }

  let topics: Topic[] = [];
  if (rawTopics !== null) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawTopics);
    } catch {
      throw new Error('Os dados dos conteúdos estão corrompidos.');
    }
    if (!Array.isArray(parsed)) {
      throw new Error('Os dados salvos dos conteúdos têm um formato inválido.');
    }
    const validSubjectIds = new Set(subjects.map((subject) => subject.id));
    topics = parsed
      .filter(isTopic)
      .filter((topic) => validSubjectIds.has(topic.subjectId));
  }

  return { subjects, topics };
}

export async function saveSubjectsSnapshot(snapshot: SubjectsSnapshot) {
  await Promise.all([
    AsyncStorage.setItem(
      SUBJECTS_STORAGE_KEY,
      JSON.stringify(snapshot.subjects),
    ),
    AsyncStorage.setItem(TOPICS_STORAGE_KEY, JSON.stringify(snapshot.topics)),
  ]);
}
