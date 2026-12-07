export function csvCell(value: string | null | undefined): string {
  const raw = value ?? '';
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (
    neutralized.includes(',') ||
    neutralized.includes('"') ||
    neutralized.includes('\n') ||
    neutralized.includes('\r')
  ) {
    return `"${neutralized.replaceAll('"', '""')}"`;
  }
  return neutralized;
}
