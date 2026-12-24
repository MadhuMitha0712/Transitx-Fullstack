export function extractError(err: unknown, fallback = 'Operation failed. Please try again.'): string {
  const e = err as { error?: { message?: string; fieldErrors?: Record<string, string> } };
  if (e?.error?.fieldErrors) {
    const msgs = Object.values(e.error.fieldErrors);
    if (msgs.length) return msgs.join(' ');
  }
  return e?.error?.message || fallback;
}

export function exportCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]): void {
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
