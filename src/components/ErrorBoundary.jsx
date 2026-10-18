import { Component } from "react";
import "./ui.css";
import "./site.css";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("UI error:", error, info.componentStack);
  }

  // Clear the error when the route changes
  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="notfound" role="alert">
        <h1>Something went wrong</h1>
        <p className="muted">An unexpected error occurred. Your saved data is stored in this browser and was not deleted.</p>
        <div className="row">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload page</button>
          <a className="btn btn-ghost" href="/">Go to Home</a>
        </div>
      </div>
    );
  }
}