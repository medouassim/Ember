"use client";

import { Component, type ReactNode } from "react";

// A failed chunk load or a crash in the 3D scene renders nothing here, and
// ForgeStage goes back to the static anvil for the rest of the page view.
type ForgeSceneBoundaryProps = {
  onError: () => void;
  children: ReactNode;
};

type ForgeSceneBoundaryState = {
  failed: boolean;
};

export default class ForgeSceneBoundary extends Component<ForgeSceneBoundaryProps, ForgeSceneBoundaryState> {
  state: ForgeSceneBoundaryState = { failed: false };

  static getDerivedStateFromError(): ForgeSceneBoundaryState {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
