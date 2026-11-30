import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  async reset() {
    try {
      const regs = await navigator.serviceWorker?.getRegistrations();
      if (regs) await Promise.all(regs.map((r) => r.unregister()));
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch (e) {
      /* ignoré */
    }
    location.reload();
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 24, color: '#fff', background: '#000', minHeight: '100%' }}>
        <h1 style={{ color: '#c6ff00', fontWeight: 900, fontSize: 24 }}>Une erreur est survenue</h1>
        <pre style={{ whiteSpace: 'pre-wrap', color: '#f88', marginTop: 12, fontSize: 12 }}>
          {String(this.state.error?.stack || this.state.error)}
        </pre>
        <button
          onClick={() => this.reset()}
          style={{ marginTop: 16, padding: '10px 16px', background: '#c6ff00', color: '#000', fontWeight: 700, borderRadius: 8 }}
        >
          Vider le cache et recharger
        </button>
      </div>
    );
  }
}
