import React from 'react';
import { ErrorView } from '../../screens/system/ErrorView';

export class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <ErrorView onRetry={() => this.setState({ failed: false })} />;
    return this.props.children;
  }
}
