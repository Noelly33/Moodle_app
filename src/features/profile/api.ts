import { api, buildUrl } from '@/core/http/apiClient';
import type { PickedImage, ProfileChanges, ProfileResponse } from './types';

export function fetchProfile() {
  return api.get<ProfileResponse>('/profile');
}

export function updateProfile(changes: ProfileChanges) {
  return api.put<ProfileResponse>('/profile', changes);
}

export function uploadProfilePicture(image: PickedImage) {
  const form = new FormData();
  form.append('picture', { uri: image.uri, name: image.name, type: image.mimeType } as unknown as Blob);
  return api.put<ProfileResponse>('/profile/picture', form);
}

export function deleteProfilePicture() {
  return api.delete<ProfileResponse>('/profile/picture');
}

/**
 * URL para mostrar la foto de perfil a través del backend (Moodle no es accesible
 * directamente desde el teléfono). Devuelve null si el usuario no subió foto:
 * en ese caso Moodle da una imagen genérica del tema, que no es un archivo del usuario.
 */
export function getProfilePictureUrl(moodleUrl: string | null) {
  if (!moodleUrl || !moodleUrl.includes('/pluginfile.php/')) return null;
  return buildUrl('/files/download', { fileUrl: moodleUrl });
}
