export function getScheduleValidationError(
  scheduledAt: string,
): string | undefined {
  if (!scheduledAt) return undefined;

  const scheduledDate = new Date(scheduledAt);

  if (Number.isNaN(scheduledDate.getTime())) {
    return "Enter a valid schedule.";
  }

  if (scheduledDate.getTime() <= Date.now()) {
    return "Schedule must be in the future.";
  }

  return undefined;
}
