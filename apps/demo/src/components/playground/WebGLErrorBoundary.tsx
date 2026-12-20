import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/retroui/Button";

type WebGLErrorBoundaryProps = {
  children: ReactNode;
  label?: string;
};

type WebGLErrorBoundaryState = {
  hasError: boolean;
  message: string;
};

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): WebGLErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "WebGL rendering context could not be initialized.",
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  handleRetry = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--canvas-bg)] p-6 text-center text-[#f4f4f0]"
        >
          <p className="font-[var(--font-head)] text-lg uppercase">
            {this.props.label ?? "3D preview unavailable"}
          </p>
          <p className="max-w-md text-sm text-[#c7c7cf]">{this.state.message}</p>
          <Button type="button" onClick={this.handleRetry}>
            Retry preview
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
