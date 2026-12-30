"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type ChatErrorBoundaryProps = {
  children: ReactNode;
};

type ChatErrorBoundaryState = {
  hasError: boolean;
};

export default class ChatErrorBoundary extends Component<
  ChatErrorBoundaryProps,
  ChatErrorBoundaryState
> {
  state: ChatErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ChatErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("error al cargar la UI del chat", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5">
          <div
            className="alert alert-danger d-flex align-items-center justify-content-between flex-wrap gap-2"
            role="alert"
          >
            <span>No se pudo cargar el chat. Recargá la página.</span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => window.location.reload()}
            >
              Recargar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
