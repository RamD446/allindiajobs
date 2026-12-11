export function jobPlainText(value: string): string {
  return (value || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h[1-6])>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').trim();
}

export function jobInformationRows(value: string): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  for (const line of jobPlainText(value).split('\n')) {
    const divider = line.indexOf(':');
    if (divider > 0) {
      const label = line.slice(0, divider).trim();
      const text = line.slice(divider + 1).trim();
      if (label && text) rows.push([label, text]);
    }
  }
  return rows;
}
