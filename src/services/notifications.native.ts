import { ONESIGNAL_APP_ID } from "@/constants/config";
import type { NotificationClickEvent } from "react-native-onesignal";

let initialized = false;
let clickListenerRegistered = false;
let pendingPostId: number | null = null;
const postOpenHandlers = new Set<(postId: number) => void>();

export const oneSignalConfigured = Boolean(ONESIGNAL_APP_ID);

export async function initializeNotifications() {
  if (!oneSignalConfigured || initialized) {
    return;
  }

  const { LogLevel, OneSignal } = await import("react-native-onesignal");

  if (__DEV__) {
    OneSignal.Debug.setLogLevel(LogLevel.Verbose);
  }

  OneSignal.initialize(ONESIGNAL_APP_ID);
  initialized = true;
  await registerNotificationClickListener();
}

export async function requestNotificationPermission({
  fallbackToSettings = true,
}: { fallbackToSettings?: boolean } = {}) {
  if (!oneSignalConfigured) {
    return false;
  }

  await initializeNotifications();
  const { OneSignal } = await import("react-native-onesignal");
  await OneSignal.Notifications.requestPermission(fallbackToSettings);
  return true;
}

export function subscribeToNotificationPostOpen(handler: (postId: number) => void) {
  postOpenHandlers.add(handler);
  void registerNotificationClickListener();

  if (pendingPostId) {
    const postId = pendingPostId;
    pendingPostId = null;
    setTimeout(() => handler(postId), 0);
  }

  return () => {
    postOpenHandlers.delete(handler);
  };
}

async function registerNotificationClickListener() {
  if (!oneSignalConfigured || clickListenerRegistered) {
    return;
  }

  if (!initialized) {
    await initializeNotifications();
    return;
  }

  const { OneSignal } = await import("react-native-onesignal");

  OneSignal.Notifications.addEventListener("click", (event: NotificationClickEvent) => {
    const postId = extractPostId(event);
    if (!postId) {
      return;
    }

    if (!postOpenHandlers.size) {
      pendingPostId = postId;
      return;
    }

    postOpenHandlers.forEach((handler) => handler(postId));
  });

  clickListenerRegistered = true;
}

function extractPostId(event: unknown) {
  const payload = asRecord(event);
  const notification = asRecord(payload.notification);
  const result = asRecord(payload.result);
  const additionalData = asRecord(notification.additionalData);

  const directId = firstNumericValue(additionalData, [
    "id",
    "post_id",
    "postId",
    "postID",
    "wp_post_id",
    "wpPostId",
    "article_id",
    "articleId",
  ]);

  if (directId) {
    return directId;
  }

  return firstIdFromUrl([
    notification.launchURL,
    result.url,
    additionalData.url,
    additionalData.link,
    additionalData.post_url,
    additionalData.postUrl,
    additionalData.article_url,
    additionalData.articleUrl,
  ]);
}

function firstNumericValue(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    const numericValue = parsePostId(value);

    if (numericValue) {
      return numericValue;
    }
  }

  return null;
}

function firstIdFromUrl(values: unknown[]) {
  for (const value of values) {
    if (typeof value !== "string") {
      continue;
    }

    const match = value.match(/[?&](?:p|id|post|post_id)=([0-9]+)/i) ?? value.match(/\/posts\/([0-9]+)/i);
    const postId = parsePostId(match?.[1]);

    if (postId) {
      return postId;
    }
  }

  return null;
}

function parsePostId(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }

  if (typeof value === "string" && /^[0-9]+$/.test(value.trim())) {
    return Number(value);
  }

  return null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}
