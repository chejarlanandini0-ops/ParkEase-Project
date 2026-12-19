export function calculateAmount(hourlyRate, hours) {
  const safeHours = Math.max(1, Math.ceil(Number(hours) || 1));
  return Number((hourlyRate * safeHours).toFixed(2));
}
