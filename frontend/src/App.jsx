import { Component, useState } from 'react';
import Layout from './components/Layout';
import { ThemeProvider } from './context/ThemeContext';
import AboutProject from './pages/AboutProject';
import BasisCalculator from './pages/BasisCalculator';
import HomeDashboard from './pages/HomeDashboard';
import IndependenceAnalyzer from './pages/IndependenceAnalyzer';
import RgbSimulator from './pages/RgbSimulator';
import SensorAnalyzer from './pages/SensorAnalyzer';
import VectorPlayground from './pages/VectorPlayground';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="p-6 rounded-2xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 text-rose-800 dark:text-rose-200 space-y-3">
          <h2 className="font-bold text-lg">Something went wrong rendering this module</h2>
          <pre className="text-xs font-mono whitespace-pre-wrap bg-white/70 dark:bg-slate-900 p-3 rounded-lg">
            {this.state.error?.message || String(this.state.error)}
          </pre>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const [activePage, setActivePage] = useState('home');

  const renderPage = () => {
    switch (activePage) {
      case 'playground':
        return <VectorPlayground />;
      case 'independence':
        return <IndependenceAnalyzer />;
      case 'basis':
        return <BasisCalculator />;
      case 'rgb':
        return <RgbSimulator />;
      case 'sensor':
        return <SensorAnalyzer />;
      case 'about':
        return <AboutProject />;
      case 'home':
      default:
        return <HomeDashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <Layout activePage={activePage} onNavigate={setActivePage}>
      <ErrorBoundary key={activePage}>{renderPage()}</ErrorBoundary>
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
