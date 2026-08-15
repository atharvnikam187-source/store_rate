import { useState, useMemo } from 'react';

/**
 * Reusable ascending/descending sorting for every table in the app.
 * Sorting is done client-side here for instant feedback; the API
 * supports the same sortBy/order params for server-side sorting.
 */
export function useSort(initialKey = 'name') {
  const [sort, setSort] = useState({ key: initialKey, dir: 'asc' });

  const toggle = (key) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));

  const sortRows = useMemo(
    () => (rows) =>
      [...rows].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        if (av === null || av === undefined) return 1;
        if (bv === null || bv === undefined) return -1;

        const cmp =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv), undefined, { sensitivity: 'base' });

        return sort.dir === 'asc' ? cmp : -cmp;
      }),
    [sort]
  );

  return { sort, toggle, sortRows };
}

export function SortHeader({ label, sortKey, sort, onSort, align }) {
  const active = sort.key === sortKey;
  return (
    <th className="sortable" style={{ textAlign: align }} onClick={() => onSort(sortKey)}>
      {label}
      <span className={`sort-arrow${active ? ' on' : ''}`}>
        {active ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}
      </span>
    </th>
  );
}
