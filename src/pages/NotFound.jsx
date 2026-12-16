
import { Link } from 'react-router-dom';

import {
    SiteHeader,
    SiteFooter
} from '../components/SiteChrome';


export default function NotFound() {

    return (

        <div>

            <SiteHeader />

            <main className="mx-auto flex min-h-[65vh] max-w-[1100px] flex-col items-center justify-center px-4 py-20 text-center sm:px-6">

                <p className="text-sm font-bold uppercase tracking-[.2em] text-pink-text">
                    404
                </p>

                <h1 className="mt-4">
                    That page is not on the ledger.
                </h1>

                <p className="mt-3 text-muted">
                    The route may have moved, or it may never have existed.
                </p>

                <div className="mt-7 flex gap-2">

                    <Link
                        className="btn btn-primary"
                        to="/"
                    >
                        Go home
                    </Link>

                    <Link
                        className="btn btn-ghost"
                        to="/dashboard"
                    >
                        Open dashboard
                    </Link>

                </div>

            </main>

            <SiteFooter />

        </div>

    );
}
