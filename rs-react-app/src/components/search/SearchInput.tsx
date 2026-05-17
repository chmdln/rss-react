import './SearchInput.css';

type Props = {
  searchTerm: string;
  onInputChange: (value: string) => void;
};

export default function SearchInput({ searchTerm, onInputChange }: Props) {
  return (
    <input
      value={searchTerm}
      type="text"
      placeholder="Search for the movie ..."
      className="search-input"
      onChange={(e) => onInputChange(e.target.value)}
    />
  );
}
