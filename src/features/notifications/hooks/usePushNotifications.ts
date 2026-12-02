import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import Toast from 'react-native-toast-message';
import { routes } from '@/shared/navigation/routes';
import { registerPushToken } from '../api';
import { getExpoPushToken } from '../push';

export function useRegisterPushToken(authToken: string | null) {
  const registeredFor = useRef<string | null>(null);

  useEffect(() => {
    if (!authToken) {
      registeredFor.current = null;
      return;
    }
    if (registeredFor.current === authToken) return;

    (async () => {
      try {
        const pushToken = await getExpoPushToken();
        if (!pushToken) return;
        await registerPushToken(pushToken);
        registeredFor.current = authToken;
      } catch (err) {
        console.warn('No se pudo registrar el push token:', (err as Error).message);
      }
    })();
  }, [authToken]);
}

export function usePushListeners() {
  useEffect(() => {
    const received = Notifications.addNotificationReceivedListener(notification => {
      const { title, body } = notification.request.content;
      Toast.show({ type: 'info', text1: title || 'Notificación', text2: body || '' });
    });

    // Al tocar la notificación se abre la pantalla relacionada (tipos que envían los jobs del backend).
    const tapped = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data as Record<string, unknown>;
      const courseId = data?.courseId as number | undefined;
      if (!courseId) return;

      if (data.type === 'forum-reminder' && data.forumId) routes.forum(courseId, data.forumId as number);
      else if (data.type === 'assign-reminder' && data.assignId) routes.assignment(courseId, data.assignId as number);
      else if (data.type === 'grade') routes.courseGrades(courseId);
    });

    return () => {
      received.remove();
      tapped.remove();
    };
  }, []);
}
