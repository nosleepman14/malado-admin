import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('MALADO ErrorBoundary:', error, info);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  private handleGoHome = () => {
    window.location.assign(ROUTES.DASHBOARD);
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="luxe-card max-w-lg space-y-4 p-8 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-full border border-rubis/40 bg-rubis/15 text-danger">
            <AlertTriangle className="size-6" />
          </div>
          <p className="eyebrow">Incident interface</p>
          <h1 className="display text-3xl sm:text-4xl">
            Une erreur inattendue est survenue
          </h1>
          <p className="text-sm text-muted-foreground">
            Le module affiché a rencontré un problème technique. Vous pouvez
            relancer l&apos;affichage ou revenir au tableau de bord.
          </p>

          {import.meta.env.DEV && this.state.error && (
            <pre className="max-h-40 overflow-auto rounded-lg border border-line bg-surface-2 p-3 text-left font-mono text-xs text-danger">
              {this.state.error.message}
            </pre>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button type="button" variant="outline" onClick={this.handleReset}>
              <RotateCcw className="size-4" /> Réessayer
            </Button>
            <Button type="button" onClick={this.handleGoHome}>
              Retour à l&apos;accueil
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
