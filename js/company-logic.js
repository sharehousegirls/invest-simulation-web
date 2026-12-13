// Pure company-list filtering and sorting helpers.
const finite = value => typeof value === 'number' && Number.isFinite(value);

export function filterAndSortCompanies(rows, filters = {}) {
  const query = String(filters.query ?? '').trim().toLocaleLowerCase();
  const sector = String(filters.sector ?? '');
  const minScoreValue = Number(filters.minScore);
  const minScore = Number.isFinite(minScoreValue) ? minScoreValue : 0;
  const sort = String(filters.sort ?? 'score');
  const metric = row => {
    if (sort === 'cap') return row.cap;
    if (sort === 'roe') return row.roe;
    if (sort === 'per') return finite(row.per) && row.per > 0 ? -row.per : null;
    if (sort === 'momentum') return row.factors?.momentum;
    return row.total;
  };
  return rows
    .filter(row => {
      const key = String(row.key ?? '');
      const name = String(row.name ?? '');
      if (query && !key.toLocaleLowerCase().includes(query) && !name.toLocaleLowerCase().includes(query)) return false;
      if (sector && row.sector !== sector) return false;
      if (minScore > 0 && (!finite(row.total) || row.total < minScore)) return false;
      return true;
    })
    .map((row, index) => ({ row, index, value: metric(row) }))
    .sort((a, b) => {
      const av = finite(a.value) ? a.value : null;
      const bv = finite(b.value) ? b.value : null;
      if (av === null && bv === null) return a.index - b.index;
      if (av === null) return 1;
      if (bv === null) return -1;
      return bv - av || a.index - b.index;
    })
    .map(item => item.row);
}
