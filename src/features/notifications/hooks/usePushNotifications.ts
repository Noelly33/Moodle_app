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
  const lastHandled = useRef<{ id: string; at: number } | null>(null);

  useEffect(() => {
    const received = Notifications.addNotificationReceivedListener(notification => {
      const { title, body } = notification.request.content;
      Toast.show({ type: 'info', text1: title || 'Notificación', text2: body || '' });
    });

    const openFromNotification = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;

      const id = response.notification.request.identifier;
      const now = Date.now();
      if (lastHandled.current?.id === id && now - lastHandled.current.at < 1500) return;
      lastHandled.current = { id, at: now };

      const data = response.notification.request.content.data as Record<string, unknown>;
      const courseId = parsePositiveId(data.courseId);
      if (courseId && data.type === 'forum-reminder') {
        const forumId = parsePositiveId(data.forumId);
        if (forumId) routes.forum(courseId, forumId);
      } else if (courseId && data.type === 'assign-reminder') {
        const assignId = parsePositiveId(data.assignId);
        if (assignId) routes.assignment(courseId, assignId);
      } else if (courseId && data.type === 'grade') {
        routes.courseGrades(courseId);
      }

      Notifications.clearLastNotificationResponseAsync().catch(error =>
        console.warn('No se pudo limpiar la última notificación:', error)
      );
    };

    const tapped = Notifications.addNotificationResponseReceivedListener(openFromNotification);
    Notifications.getLastNotificationResponseAsync()
      .then(openFromNotification)
      .catch(error => console.warn('No se pudo leer la última notificación:', error));

    return () => {
      received.remove();
      tapped.remove();
    };
  }, []);
}

function parsePositiveId(value: unknown): number | undefined {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}
