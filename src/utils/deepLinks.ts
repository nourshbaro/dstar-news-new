export function extractPostIdFromUrl(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const match =
    value.match(/[?&](?:p|id|post|post_id)=([0-9]+)/i) ??
    value.match(/\/single\/([0-9]+)(?:[/?#]|$)/i) ??
    value.match(/\/posts\/([0-9]+)(?:[/?#]|$)/i);

  return parsePostId(match?.[1]);
}

export function parsePostId(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }

  if (typeof value === "string" && /^[0-9]+$/.test(value.trim())) {
    return Number(value);
  }

  return null;
}
