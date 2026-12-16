import { StrictMode } from 'react';

import { createRoot } from 'react-dom/client';

import { BrowserRouter } from 'react-router-dom';

import {
    ThemeProvider,
    ToastProvider,
    AuthProvider,
    ExpenseProvider,
    BudgetProvider,
    GroupProvider
} from './context/AppContext';

import './utils/chartSetup';
import './index.css';

import App from './App';

if (
    import.meta.env.PROD &&
    'serviceWorker' in navigator
) {
    window.addEventListener('load', () =>
        navigator.serviceWorker.register('/sw.js')
    );
}

createRoot(
    document.getElementById('root')
).render(
    <StrictMode>
        <BrowserRouter>
            <ThemeProvider>
                <ToastProvider>
                    <AuthProvider>
                        <ExpenseProvider>
                            <BudgetProvider>
                                <GroupProvider>
                                    <App />
                                </GroupProvider>
                            </BudgetProvider>
                        </ExpenseProvider>
                    </AuthProvider>
                </ToastProvider>
            </ThemeProvider>
        </BrowserRouter>
    </StrictMode>
);