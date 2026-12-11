// Q12 - reorder log files: letter-logs first (sorted by content, then id),
// digit-logs after, in their original order.
//
// Split into two buckets, sort only the letter-logs. O(n * L * log n).
// Note: plain < / > on purpose, not localeCompare. The task asks for
// lexicographic order and localeCompare can order some characters differently.

function compare(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function reorderLogs(logs: string[]): string[] {
  const letterLogs: { id: string; content: string; log: string }[] = [];
  const digitLogs: string[] = [];

  for (const log of logs) {
    const space = log.indexOf(' ');
    const id = log.slice(0, space);
    const content = log.slice(space + 1);

    // all words after the id are the same type, so checking the first char is enough
    if (content[0] >= '0' && content[0] <= '9') {
      digitLogs.push(log);
    } else {
      letterLogs.push({ id, content, log });
    }
  }

  letterLogs.sort((a, b) => compare(a.content, b.content) || compare(a.id, b.id));

  return [...letterLogs.map((l) => l.log), ...digitLogs];
}
