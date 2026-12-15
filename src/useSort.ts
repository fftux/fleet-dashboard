import { useState } from 'react';
import type { ThProps } from '@patternfly/react-table';

type Dir = 'asc' | 'desc';

// Column sorting state for a PatternFly table.
// `columnIndex` maps each sortable key to its column position in the header
// (count every <Th>, including an expand-toggle column if the table has one).
export function useSort<K extends string>(columnIndex: Record<K, number>, initialKey: NoInfer<K>, initialDir: Dir = 'asc') {
  const [sortKey, setSortKey] = useState<K>(initialKey);
  const [sortDir, setSortDir] = useState<Dir>(initialDir);

  // Spread into <Th sort={sortParams('key')}> to make a header clickable.
  const sortParams = (key: K): ThProps['sort'] => ({
    sortBy: { index: columnIndex[sortKey], direction: sortDir },
    onSort: (_e, _i, dir) => {
      setSortKey(key);
      setSortDir(dir);
    },
    columnIndex: columnIndex[key],
  });

  // Compare two values (numbers or strings) in the current direction.
  const compare = (x: string | number, y: string | number) => {
    const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sortDir === 'asc' ? cmp : -cmp;
  };

  return { sortKey, sortDir, sortParams, compare };
}
