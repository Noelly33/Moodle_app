import { api } from '@/core/http/apiClient';

export async function loginWithGoogle(idToken: string): Promise<string> {
  const data = await api.post<{ ok: boolean; token: string }>('/auth/login/google', undefined, {
    auth: false,
    headers: { Authorization: `Bearer ${idToken}` },
  });
  return data.token;
}

export async function fetchCourseRole(courseId: number): Promise<string | null> {
  const data = await api.get<{ role: string | null }>(`/auth/role/${courseId}`);
  return data.role;
}
