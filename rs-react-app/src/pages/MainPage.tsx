import { Component } from 'react';
import Search from '../components/search/Search';
import MovieList from '../components/results/MovieList';
import Loader from '../components/loader/Loader';
import ErrorMessage from '../components/error/ErrorMessage';
import ErrorButton from '../components/error/ErrorButton';
import ErrorBoundary from '../components/error/ErrorBoundary';
import CrashTest from '../components/error/CrashTest';
import { searchMovies } from '../services/api';
import './MainPage.css';

type Movie = {
  uid: string; 
  title: string;
  mainDirector: {
    name: string;
  };
  usReleaseDate: string;
}

type State = {
  searchTerm: string; 
  data: Movie[]; 
  loading: boolean; 
  error: string | null; 
  testError: boolean; 
}

type Props = {}

export default class MainPage extends Component<Props, State> {

  state: State = {
    searchTerm: '',
    data: [],
    loading: false,
    error: null,
    testError: false,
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
        error: 'Failed to fetch data. Please, try again.',
      });

    } finally {
      this.setState({
        loading: false,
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
    this.setState({ testError: false });
    await this.fetchData(trimmed);
  }

  handleError = () => {
    this.setState({
      testError: true,
    })
  }

  render() {
      return (
      <>
        <Search 
          searchTerm={this.state.searchTerm}
          onInputChange={this.handleInputChange}
          onClickSearch={this.handleSearch}
        />
        <ErrorBoundary key={this.state.testError ? 'error' : 'ok'}>
          {this.state.loading ? (
            <Loader />
          ) : this.state.error ? (
            <ErrorMessage message={this.state.error} />
          ) : (
            <>
              <CrashTest shouldCrash={this.state.testError} />
              {this.state.data.length === 0 ? (
                  <div className="no-results-container">
                    <div className='no-results-message'>No results found.</div>
                  </div>
                ) : (
                <MovieList data={this.state.data} />
                )
              }
            </>
          )}
        </ErrorBoundary>
        <ErrorButton onClickError={this.handleError} />
      </>
    );
  }
}