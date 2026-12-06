/**
 * Catches render errors and shows them.
 *
 * Without this, a single bad render unmounts the whole tree and the page just
 * goes white — which is indistinguishable from a server being down, a bad build,
 * or a stale cache, and gives nothing to act on. Showing the message turns
 * "it won't load" into a specific fault.
 */

import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
  stack: string | null;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null, stack: null };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Also to the console, where the full stack is easier to work with.
    console.error('render failed:', error, info.componentStack);
    this.setState({ stack: info.componentStack ?? null });
  }

  override render(): ReactNode {
    const { error, stack } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="crash">
        <h2>Something broke while rendering</h2>
        <p className="crash-message">{error.message}</p>
        {stack && <pre className="crash-stack">{stack.trim().split('\n').slice(0, 8).join('\n')}</pre>}
        <button
          type="button"
          className="ghost-btn"
          onClick={() => this.setState({ error: null, stack: null })}
        >
          Try again
        </button>
      </div>
    );
  }
}
