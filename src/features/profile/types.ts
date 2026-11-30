/** Perfil tal como lo devuelve el backend (GET/PUT /profile). */
export type Profile = {
  id: number;
  firstname: string;
  lastname: string;
  fullname: string;
  email: string;
  phone1: string;
  phone2: string;
  address: string;
  city: string;
  country: string;
  description: string;
  profileImageUrl: string | null;
  profileImageUrlSmall: string | null;
};

/** Todas las respuestas de /profile traen un JWT nuevo (lleva el nombre del usuario). */
export type ProfileResponse = { profile: Profile; token: string };

export type ProfileChanges = Pick<Profile, 'firstname' | 'lastname'>;

export type PickedImage = { uri: string; name: string; mimeType: string };
