export const oneSignalConfigured = false;

export async function initializeNotifications() {
  return;
}

export async function requestNotificationPermission() {
  return false;
}

export function subscribeToNotificationPostOpen(_handler: (postId: number) => void) {
  return () => {
    return;
  };
}
