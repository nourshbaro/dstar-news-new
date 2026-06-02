export const oneSignalConfigured = false;

export async function initializeNotifications() {
  return;
}

export async function requestNotificationPermission(_options?: { fallbackToSettings?: boolean }) {
  return false;
}

export function subscribeToNotificationPostOpen(_handler: (postId: number) => void) {
  return () => {
    return;
  };
}
