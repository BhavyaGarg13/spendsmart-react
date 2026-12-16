import { lazy, Suspense } from 'react';

import {
    Navigate,
    Route,
    Routes,
    useLocation
} from 'react-router-dom';

import AppLayout from './layouts/AppLayout';

import {
    ErrorBoundary,
    ProtectedRoute
} from './components/Guards';


// Lazy loading all pages

const Home = lazy(() => import('./pages/Home'));
const Auth = lazy(() => import('./pages/Auth'));
const About = lazy(() => import('./pages/About'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Expenses = lazy(() => import('./pages/Expenses'));
const Budget = lazy(() => import('./pages/Budget'));
const Groups = lazy(() => import('./pages/Groups'));
const Settlement = lazy(() => import('./pages/Settlement'));
const Analytics = lazy(() => import('./pages/Analytics'));
const AIInsights = lazy(() => import('./pages/AIInsights'));
const Profile = lazy(() => import('./pages/Profile'));
const Notes = lazy(() => import('./pages/Notes'));
const NotFound = lazy(() => import('./pages/NotFound'));


// Application Routes

function AppRoutes() {

    const location = useLocation();

    return (
        <ErrorBoundary location={location.pathname}>

            <Suspense
                fallback={
                    <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
                        Loading…
                    </div>
                }
            >

                <Routes>

                    {/* Public Routes */}

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/auth"
                        element={<Auth />}
                    />

                    <Route
                        path="/about"
                        element={<About />}
                    />


                    {/* Protected Routes */}

                    <Route
                        element={
                            <ProtectedRoute>
                                <AppLayout />
                            </ProtectedRoute>
                        }
                    >

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/expenses"
                            element={<Expenses />}
                        />

                        <Route
                            path="/budget"
                            element={<Budget />}
                        />

                        <Route
                            path="/groups"
                            element={<Groups />}
                        />

                        <Route
                            path="/settlement"
                            element={<Settlement />}
                        />

                        <Route
                            path="/analytics"
                            element={<Analytics />}
                        />

                        <Route
                            path="/ai-insights"
                            element={<AIInsights />}
                        />

                        <Route
                            path="/notes"
                            element={<Notes />}
                        />

                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                    </Route>


                    {/* Not Found Route */}

                    <Route
                        path="/404"
                        element={<NotFound />}
                    />

                    <Route
                        path="*"
                        element={<NotFound />}
                    />


                    {/* Redirect Route */}

                    <Route
                        path="/home"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </Suspense>

        </ErrorBoundary>
    );
}


// Main App Component

export default function App() {
    return <AppRoutes />;
}