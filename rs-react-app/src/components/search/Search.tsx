import SearchInput from './SearchInput';
import SearchButton from './SearchButton';
import './Search.css';

type Props = {
  searchTerm: string;
  onInputChange: (value: string) => void;
  onClickSearch: () => void;
};

export default function Search({ 
  searchTerm, 
  onInputChange, 
  onClickSearch 
}: Props) {
  return (
    <div id="search">
      <SearchInput
        searchTerm={searchTerm}
        onInputChange={onInputChange}
      />
      <SearchButton onClickSearch={onClickSearch} />
    </div>
  );
}
