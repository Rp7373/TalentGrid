import { useState, useEffect } from 'react';

export default function App() {
  const [connectionStatus, setConnectionStatus] = useState('connecting'); // 'connecting' | 'success' | 'failed'
  const [backendData, setBackendData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const checkBackendHealth = async () => {
    setConnectionStatus('connecting');
    setErrorMessage('');
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    
    try {
      const response = await fetch(`${apiBaseUrl}/health`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setBackendData(data);
      setConnectionStatus('success');
    } catch (err) {
      console.error('Backend health check failed:', err);
      setErrorMessage(err.message || 'Unable to establish connection with server');
      setConnectionStatus('failed');
    }
  };

  useEffect(() => {
    checkBackendHealth();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col justify-between p-6">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-4 border-b border-indigo-800/40">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/30">
            TG
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">TalentGrid</span>
            <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Phase 0
            </span>
          </div>
        </div>
        <div className="text-sm text-slate-400">
          Environment: <span className="text-indigo-400 font-mono">Development</span>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto py-16 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          University–Industry Freelance & Project Collaboration Marketplace
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-4">
          TalentGrid
        </h1>

        <p className="text-xl md:text-2xl text-slate-300 font-light mb-12 max-w-2xl">
          Where Talent Meets Opportunity.
        </p>

        {/* Backend Connectivity Status Card */}
        <div className="w-full max-w-lg bg-slate-800/80 backdrop-blur border border-slate-700/80 rounded-2xl p-6 shadow-2xl text-left">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/60 mb-4">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Backend Connectivity Test
            </span>
            <button
              onClick={checkBackendHealth}
              className="text-xs bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 px-3 py-1.5 rounded-lg border border-indigo-500/30 transition-colors"
            >
              Test Again
            </button>
          </div>

          {/* State 1: Connecting State */}
          {connectionStatus === 'connecting' && (
            <div className="flex items-center gap-4 py-4 text-amber-300">
              <svg className="animate-spin h-6 w-6 text-amber-400 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <div>
                <p className="font-medium text-amber-200">Connecting to Backend...</p>
                <p className="text-xs text-amber-300/70">Pinging GET /api/health endpoint</p>
              </div>
            </div>
          )}

          {/* State 2: Successful Connection */}
          {connectionStatus === 'success' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-emerald-400">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-emerald-300">Successful Backend Connection</p>
                  <p className="text-xs text-emerald-400/70">API responded with status code 200 OK</p>
                </div>
              </div>

              {backendData && (
                <div className="mt-3 p-3 bg-slate-900/90 rounded-xl border border-slate-700/50 font-mono text-xs text-slate-300 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className="text-emerald-400 font-bold">{backendData.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Message:</span>
                    <span>{backendData.message}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Environment:</span>
                    <span className="text-indigo-300">{backendData.environment}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Database:</span>
                    <span className={backendData.database === 'connected' ? 'text-emerald-400' : 'text-amber-400'}>
                      {backendData.database}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Timestamp:</span>
                    <span className="text-slate-400">{backendData.timestamp}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* State 3: Failed Connection */}
          {connectionStatus === 'failed' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-rose-400">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-rose-300">Failed Backend Connection</p>
                  <p className="text-xs text-rose-400/80">Could not reach Express server</p>
                </div>
              </div>

              <div className="mt-2 p-3 bg-rose-950/40 rounded-xl border border-rose-800/40 text-xs text-rose-200">
                <p className="font-mono">{errorMessage}</p>
                <p className="mt-2 text-rose-300/80">
                  Ensure the backend server is running on <code className="bg-rose-900/50 px-1 py-0.5 rounded">http://localhost:5000</code>
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto py-4 text-center text-xs text-slate-500 border-t border-indigo-900/30">
        TalentGrid © 2026 – Master of Computer Applications (CAP646 Project)
      </footer>
    </div>
  );
}
