export function convertToCsv<T extends Record<string, any>>(
  data: T[],
  columns: { key: keyof T | string; label: string; format?: (val: any, row: T) => string }[]
): string {
  if (!data || data.length === 0) return '';

  const headers = columns.map((col) => `"${col.label.replace(/"/g, '""')}"`).join(',');

  const rows = data.map((row) => {
    return columns
      .map((col) => {
        let val: any;
        if (typeof col.key === 'string' && col.key.includes('.')) {
          // Handle nested keys like 'member.firstName'
          const keys = col.key.split('.');
          val = keys.reduce((acc, k) => (acc ? acc[k] : undefined), row);
        } else {
          val = row[col.key as keyof T];
        }

        if (col.format) {
          val = col.format(val, row);
        }

        if (val === null || val === undefined) {
          return '""';
        }

        if (val instanceof Date) {
          val = val.toISOString().split('T')[0];
        }

        const stringVal = String(val).replace(/"/g, '""');
        return `"${stringVal}"`;
      })
      .join(',');
  });

  return [headers, ...rows].join('\n');
}
