import { Component } from 'react';
import { type ChangeEvent } from 'react';
import './SearchInput.css';

type State = {
    searchTerm: string;
}

export default class SearchInput extends Component<object, State> {
  state: State = {
    searchTerm: '',
  };

  componentDidMount(): void {
    this.checkLocalStorage();
  }

  checkLocalStorage(): void {
    const savedTerm = localStorage.getItem('searchTerm');
    if (savedTerm) {
      this.setState({
        searchTerm: savedTerm,
      });
    }
  }

  handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    this.setState({
      searchTerm: event.target.value,
    });
  };

  render() {
    return (
      <div>
        <input
          value={this.state.searchTerm}
          type="text"
          placeholder="Search for the movie ..."
          className="search-input"
          onChange={this.handleInputChange}
        />
      </div>
    );
  }
}
