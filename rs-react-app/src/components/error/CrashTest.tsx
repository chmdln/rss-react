import { Component } from 'react';

type Props = {
  shouldCrash: boolean;
};

export default class CrashTest extends Component<Props> {
  render() {
    if (this.props.shouldCrash) {
      throw new Error('Simulate render error.');
    }
    return null;
  }
}
