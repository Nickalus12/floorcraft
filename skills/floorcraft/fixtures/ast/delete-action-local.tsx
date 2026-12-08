// floorcraft-corpus
export function FilterChips({ filters, clear }) {
  const handleRemoveFilter = (name) => clear(name);
  useEffect(() => {
    fetch("/api/filters").then((response) => response.json());
  }, []);
  return filters.map((name) => <Chip key={name} onClick={() => handleRemoveFilter(name)} />);
}
