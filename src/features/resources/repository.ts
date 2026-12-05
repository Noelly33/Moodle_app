import { db } from '@/core/db/database';
import type { CourseResource } from './types';

type ResourceRow = { id: number; name: string; description: string; sectionName: string | null; files: string };

export type OfflineResourceFile = {
  fileUrl: string;
  courseId: number;
  resourceId: number;
  filename: string;
  localUri: string;
  remoteModified: number;
  downloadedAt: number;
};

export type SavedOfflineResourceFile = OfflineResourceFile & {
  courseName: string | null;
  resourceName: string | null;
};

export async function replaceCourseResources(courseId: number, resources: CourseResource[]) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM course_resources WHERE courseId = ?', [courseId]);
    for (const r of resources) {
      await db.runAsync(
        'INSERT OR REPLACE INTO course_resources (id, courseId, name, description, sectionName, files) VALUES (?, ?, ?, ?, ?, ?)',
        [r.id, courseId, r.name, r.description, r.section?.name ?? null, JSON.stringify(r.files)]
      );
    }
  });
}

export async function getSavedCourseResources(courseId: number): Promise<CourseResource[]> {
  const rows = await db.getAllAsync<ResourceRow>(
    'SELECT * FROM course_resources WHERE courseId = ? ORDER BY name',
    [courseId]
  );
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    description: row.description,
    section: row.sectionName ? { id: 0, name: row.sectionName } : null,
    files: JSON.parse(row.files),
  }));
}

export async function getSavedOfflineResourceFile(fileUrl: string): Promise<OfflineResourceFile | null> {
  return db.getFirstAsync<OfflineResourceFile>(
    'SELECT * FROM offline_resource_files WHERE fileUrl = ?',
    [fileUrl]
  );
}

export async function getSavedOfflineResourceFiles(): Promise<SavedOfflineResourceFile[]> {
  return db.getAllAsync<SavedOfflineResourceFile>(
    `SELECT f.*, c.name AS courseName, r.name AS resourceName
     FROM offline_resource_files f
     LEFT JOIN courses c ON c.id = f.courseId
     LEFT JOIN course_resources r ON r.id = f.resourceId AND r.courseId = f.courseId
     ORDER BY f.downloadedAt DESC`
  );
}

export async function saveOfflineResourceFile(file: OfflineResourceFile) {
  await db.runAsync(
    `INSERT OR REPLACE INTO offline_resource_files
      (fileUrl, courseId, resourceId, filename, localUri, remoteModified, downloadedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      file.fileUrl,
      file.courseId,
      file.resourceId,
      file.filename,
      file.localUri,
      file.remoteModified,
      file.downloadedAt,
    ]
  );
}

export async function deleteSavedOfflineResourceFile(fileUrl: string) {
  await db.runAsync('DELETE FROM offline_resource_files WHERE fileUrl = ?', [fileUrl]);
}
