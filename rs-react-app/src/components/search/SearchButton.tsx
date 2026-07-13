import { Component } from 'react';
import './SearchButton.css';

type Props = {
  onClickSearch: () => void;
};

export default class SearchButton extends Component<Props> {
  render() {
    return (
      <>
        <button 
          onClick={this.props.onClickSearch} className="search-button"
        >
          Search
        </button>
      </>
    );
  }
}