import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-brand-vignette flex items-center justify-center px-4">
          <div className="glass w-full max-w-md rounded-xl p-6 text-center">
            <h1 className="text-xl font-semibold text-pure-white">Terjadi kesalahan</h1>
            <p className="mt-2 text-sm text-muted-gray">
              Halaman gagal ditampilkan. Muat ulang untuk mencoba lagi.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="rounded-lg bg-brand-1f4c74 px-4 py-2 text-sm font-medium text-pure-white hover:opacity-90"
              >
                Muat Ulang
              </button>
              <a
                href="/"
                className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-pure-white hover:bg-white/20"
              >
                Ke Beranda
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
