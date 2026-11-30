export function formatApiTime(timestamp, options) {
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp);
  const date = new Date(hasTimezone ? timestamp : `${timestamp}Z`);

  return date.toLocaleTimeString(undefined, options);
}
