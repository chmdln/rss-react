import { Component } from 'react';
import './App.css';
import Search from './components/search/Search';
import { searchMovies } from './services/api';
import MovieList from './components/results/MovieList';
import Loader from './components/loader/Loader';

type State = {
  searchTerm: string; 
  data: any[]; // change to type! 
  loading: boolean; 
  error: string | null; 
}

export default class App extends Component<State> {

  state: State = {
    searchTerm: '',
    data: [],
    loading: false,
    error: null,
  }

  async componentDidMount() {
    const savedTerm = localStorage.getItem('searchTerm') || '';
    this.setState({
      searchTerm: savedTerm,
    });
    await this.fetchData(savedTerm);
  }

  fetchData = async (searchTerm: string) => {
    try {
      this.setState({
        loading: true,
        error: null,
      });

      const data = await searchMovies(searchTerm);
      this.setState({
        data: data.movies || [],
      });

    } catch (error) {
      this.setState({
        error: 'Failed to fetch data',
      });

    } finally {
      this.setState({
        loading: false,
        searchTerm: '',
      });
    }
  };

  handleInputChange = (value: string) => {
    this.setState({
      searchTerm: value,
    });
  };

  handleSearch = async () => {
    const trimmed = this.state.searchTerm.trim();
    localStorage.setItem('searchTerm', trimmed);
    await this.fetchData(trimmed);
  }

  render() {
      return (
      <>
        <Search 
          searchTerm={this.state.searchTerm}
          onInputChange={this.handleInputChange}
          onClickSearch={this.handleSearch}
        />
        { this.state.loading 
          ? <Loader /> 
          : <MovieList data={this.state.data} /> 
        }
      </>
    );
  }
}


