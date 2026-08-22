"use client";

import { Component, ReactNode, ErrorInfo } from "react";
import { MapFallback } from "@/src/features/promise-board/components/MapFallback";

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class MapErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false, error: null };

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        console.error("MapErrorBoundary caught an error:", error, errorInfo);
    }

    handleRetry = (): void => {
        this.setState({ hasError: false, error: null });
    };

    render(): ReactNode {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <MapFallback
                    variant="error"
                    message={this.state.error?.message ?? "An unexpected error occurred"}
                    onRetry={this.handleRetry}
                />
            );
        }

        return this.props.children;
    }
}