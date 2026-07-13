import { Component } from 'react';
import SearchInput from './SearchInput';
import SearchButton from './SearchButton';
import './Search.css';

type Props = {
    searchTerm: string;
    onInputChange: (value: string) => void; 
    onClickSearch: () => void;
}

export default class Search extends Component<Props> {
  render() {
    return (
      <div id="search">
        <SearchInput 
          searchTerm={this.props.searchTerm}
          onInputChange={this.props.onInputChange}
        />

        <SearchButton 
          onClickSearch={this.props.onClickSearch}
        />
      </div>
    );
  }
}