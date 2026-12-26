import React from 'react';
import { HashRouter } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { DemoWorkspaceProvider } from './contexts/DemoWorkspaceContext';
import { Prompt3Provider } from './contexts/Prompt3Context';
import { ErrorBoundary } from './components/feedback/ErrorBoundary';
import { ToastContainer } from './components/feedback/ToastContainer';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <DemoWorkspaceProvider>
            <Prompt3Provider>
              <HashRouter>
                <AppRoutes />
                <ToastContainer />
              </HashRouter>
            </Prompt3Provider>
          </DemoWorkspaceProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
