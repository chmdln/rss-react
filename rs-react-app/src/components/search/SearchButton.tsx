import './SearchButton.css';

type Props = {
  onClickSearch: () => void;
};

export default function SearchButton({ onClickSearch }: Props) {
  return (
    <button onClick={onClickSearch} className="search-button">
      Search
    </button>
  );
}
