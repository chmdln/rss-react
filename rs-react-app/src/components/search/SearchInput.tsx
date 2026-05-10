import { Component } from 'react';
import './SearchInput.css';

// type State = {
//   searchTerm: string;
// };
type Props = {
    searchTerm: string;
    onInputChange: (value: string) => void; 
}

export default class SearchInput extends Component<Props> {

  render() {
    return (
        <input
          value={this.props.searchTerm}
          type="text"
          placeholder="Search for the movie ..."
          className="search-input"
          onChange={(e) => this.props.onInputChange(e.target.value)}
        />
    );
  }
}
