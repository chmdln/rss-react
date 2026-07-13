import { Component } from 'react';
import './ErrorButton.css';

type Props = {
  onClickError: () => void;
};

export default class ErrorButton extends Component<Props> {
  render() {
    return (
      <>
        <button 
          onClick={this.props.onClickError} className="error-button"
        >
          Test Error
        </button>
      </>
    );
  }
}