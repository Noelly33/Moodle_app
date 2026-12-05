import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Crypto from 'expo-crypto';
import { offlineFirst } from '@/core/offline/offlineFirst';
import { getAuthToken } from '@/core/http/authSession';
import { requireOnline } from '@/core/network/isOnline';
import { fetchCourseResources, getDownloadUrl } from './api';
import {
  getSavedCourseResources,
  getSavedOfflineResourceFile,
  getSavedOfflineResourceFiles,
  replaceCourseResources,
  deleteSavedOfflineResourceFile,
  saveOfflineResourceFile,
  type OfflineResourceFile,
} from './repository';
import type { ResourceFile } from './types';

export function getCourseResources(courseId: number) {
  return offlineFirst({
    remote: () => fetchCourseResources(courseId),
    save: resources => replaceCourseResources(courseId, resources),
    local: () => getSavedCourseResources(courseId),
  });
}

export async function downloadAndOpen(file: ResourceFile) {
  await requireOnline('Necesitas conexión para descargar el archivo.');

  const safeName = safeFilename(file.filename);
  const result = await FileSystem.downloadAsync(
    getDownloadUrl(file),
    `${FileSystem.documentDirectory}${safeName}`,
    { headers: { Authorization: `Bearer ${getAuthToken()}` } }
  );

  if (result.status !== 200) {
    throw new Error(`No se pudo descargar el archivo (HTTP ${result.status})`);
  }

  await openDownloadedResource(file, result.uri);
}

export async function getOfflineResourceFile(file: ResourceFile) {
  const saved = await getSavedOfflineResourceFile(file.fileurl);
  if (!saved) return null;

  const info = await FileSystem.getInfoAsync(saved.localUri);
  if (!info.exists) return null;

  return {
    ...saved,
    isOutdated: saved.remoteModified !== file.timemodified,
  };
}

export async function getDownloadedResources() {
  const savedFiles = await getSavedOfflineResourceFiles();
  const courseResources = new Map();
  await Promise.all([...new Set(savedFiles.map(file => file.courseId))].map(async courseId => {
    const result = await getCourseResources(courseId);
    courseResources.set(courseId, result.data);
  }));

  return Promise.all(savedFiles.map(async saved => {
    const info = await FileSystem.getInfoAsync(saved.localUri);
    const resource = courseResources.get(saved.courseId)
      ?.find(item => item.id === saved.resourceId);
    const currentFile = resource?.files.find(file => file.fileurl === saved.fileUrl);
    return {
      ...saved,
      size: info.exists ? info.size ?? 0 : 0,
      available: info.exists,
      mimetype: currentFile?.mimetype ?? '',
      isOutdated: currentFile ? currentFile.timemodified !== saved.remoteModified : false,
    };
  }));
}

export async function removeDownloadedResource(fileUrl: string, localUri: string) {
  await FileSystem.deleteAsync(localUri, { idempotent: true });
  await deleteSavedOfflineResourceFile(fileUrl);
}

export async function saveResourceForOffline(
  file: ResourceFile,
  courseId: number,
  resourceId: number
): Promise<OfflineResourceFile & { isOutdated: false }> {
  await requireOnline('Necesitas conexión para guardar el recurso.');

  const existing = await getOfflineResourceFile(file);
  if (existing && !existing.isOutdated) return { ...existing, isOutdated: false };

  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, file.fileurl);
  const directory = `${FileSystem.documentDirectory}offline-resources/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });

  const localUri = `${directory}${digest}-${file.timemodified}-${safeFilename(file.filename)}`;
  const localInfo = await FileSystem.getInfoAsync(localUri);
  if (!localInfo.exists) {
    const result = await FileSystem.downloadAsync(getDownloadUrl(file), localUri, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (result.status !== 200) {
      throw new Error(`No se pudo guardar el archivo (HTTP ${result.status})`);
    }
  }

  const saved: OfflineResourceFile = {
    fileUrl: file.fileurl,
    courseId,
    resourceId,
    filename: file.filename,
    localUri,
    remoteModified: file.timemodified,
    downloadedAt: Math.floor(Date.now() / 1000),
  };
  await saveOfflineResourceFile(saved);

  if (existing && existing.localUri !== localUri) {
    await FileSystem.deleteAsync(existing.localUri, { idempotent: true }).catch(error => {
      console.warn('No se pudo eliminar la versión anterior del recurso:', error);
    });
  }

  return { ...saved, isOutdated: false };
}

export async function openDownloadedResource(file: ResourceFile, localUri: string) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Este dispositivo no permite abrir el archivo descargado.');
  }

  await Sharing.shareAsync(localUri, {
    mimeType: file.mimetype || undefined,
    dialogTitle: 'Abrir archivo',
  });
}

function safeFilename(filename: string) {
  return filename.replace(/[^\w.\-]+/g, '_').slice(-80) || 'archivo';
}
