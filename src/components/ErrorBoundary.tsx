import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  label?: string;
}

interface State {
  error: Error | null;
}

/**
 * Tiny error boundary that surfaces render errors in the UI instead of
 * unmounting the whole tree. Useful in dev to see what's actually breaking.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[ErrorBoundary${this.props.label ? `: ${this.props.label}` : ""}]`, error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="border-destructive/40 bg-destructive/5 text-destructive rounded-lg border p-4 text-sm">
          <div className="font-medium">
            {this.props.label ? `${this.props.label} crashed` : "Something crashed"}
          </div>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-xs">
            {this.state.error.message}
            {"\n"}
            {this.state.error.stack?.split("\n").slice(0, 8).join("\n")}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
