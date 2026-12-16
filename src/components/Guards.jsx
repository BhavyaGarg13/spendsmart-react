
import { Component } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AppContext';

export function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  const location = useLocation();

  return currentUser ? (
    children
  ) : (
    <Navigate
      to="/auth"
      replace
      state={{ from: location.pathname }}
    />
  );
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      error: null
    };
  }

  static getDerivedStateFromError(error) {
    return {
      error
    };
  }

  componentDidCatch(error, info) {
    console.error(error, info);
  }

  componentDidUpdate(prev) {
    if (
      prev.location !== this.props.location &&
      this.state.error
    ) {
      this.setState({
        error: null
      });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
          <div className="max-w-md text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-danger">
              Something went wrong
            </p>

            <h1 className="mt-3">
              Let’s reset this view.
            </h1>

            <p className="mt-3 text-muted">
              The app hit an unexpected render error. Your local data is still untouched.
            </p>

            <div className="mt-6 flex justify-center gap-2">
              <button
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>

              <a
                className="btn btn-ghost"
                href="/"
              >
                Go home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
