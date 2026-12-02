import { useCallback, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/features/auth/context/AuthProvider';
import { useAsync } from '@/shared/hooks/useAsync';
import { requireOnline } from '@/core/network/isOnline';
import { deleteProfilePicture, fetchProfile, updateProfile, uploadProfilePicture } from '../api';
import type { Profile, ProfileChanges, ProfileResponse } from '../types';

/**
 * Perfil del usuario: lo carga, permite cambiar nombre/apellido y la foto.
 * Cada respuesta del backend trae un JWT nuevo con los datos actualizados; se guarda
 * con updateToken para que el nombre cambie también en el resto de la app.
 */
export function useProfile() {
  const { updateToken } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);

  const apply = useCallback(
    async ({ profile: updated, token }: ProfileResponse) => {
      setProfile(updated);
      await updateToken(token);
    },
    [updateToken]
  );

  const { loading, error, reload } = useAsync(async () => {
    await requireOnline('Necesitas conexión para ver tu perfil.');
    await apply(await fetchProfile());
  }, []);

  const run = useCallback(
    async (action: () => Promise<ProfileResponse>) => {
      setSaving(true);
      try {
        await requireOnline();
        await apply(await action());
      } finally {
        setSaving(false);
      }
    },
    [apply]
  );

  const saveNames = (changes: ProfileChanges) => run(() => updateProfile(changes));

  /** Abre la galería; devuelve false si el usuario canceló o negó el permiso. */
  const changePicture = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) throw new Error('Debes permitir el acceso a tus fotos para cambiar la foto de perfil.');

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return false;

    const asset = result.assets[0];
    const mimeType = asset.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
    const name = asset.fileName || `perfil.${mimeType === 'image/png' ? 'png' : 'jpg'}`;

    await run(() => uploadProfilePicture({ uri: asset.uri, name, mimeType }));
    return true;
  };

  const removePicture = () => run(deleteProfilePicture);

  return { profile, loading, error, reload, saving, saveNames, changePicture, removePicture };
}
