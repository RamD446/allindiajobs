export function jobPlainText(value: string): string {
  return (value || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h[1-6])>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').trim();
}

export function jobInformationRows(value: string): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  const lines = jobPlainText(value).split('\n').map((line) => line.trim()).filter(Boolean);
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (/^https?:\/\//i.test(line)) continue;
    const divider = line.indexOf(':');
    if (divider > 0) {
      const label = line.slice(0, divider).trim();
      let text = line.slice(divider + 1).trim();
      const next = lines[index + 1];
      if (!text && next && (/^https?:\/\//i.test(next) || !next.includes(':'))) {
        text = next;
        index++;
      }
      if (label && text) rows.push([label, text]);
    }
  }
  return rows;
}
