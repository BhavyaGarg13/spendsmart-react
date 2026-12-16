
import {
    SiteHeader,
    SiteFooter
} from '../components/SiteChrome';

const stack = [
    'React',
    'Vite',
    'Tailwind CSS',
    'React Router',
    'Chart.js',
    'jsPDF',
    'Lucide icons',
    'localStorage'
];

export default function About() {

    return (
        <div>

            <SiteHeader />

            <main className="mx-auto max-w-[1100px] px-4 py-16 sm:px-6 md:py-24">

                <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-text">
                    About SpendSmart
                </p>

                <h1 className="mt-3">
                    Make the money story easier to read.
                </h1>

                <p className="prose-limit mt-6 text-lg leading-8 text-muted">
                    SpendSmart is a college project for people who make hundreds
                    of digital payments but rarely have a calm, explainable view
                    of where the money goes. It also turns shared costs between
                    friends, flatmates and teams into a transparent settlement plan.
                </p>

                <section className="mt-16">

                    <h2>
                        Built with
                    </h2>

                    <div className="mt-5 flex flex-wrap gap-2">

                        {stack.map(x => (
                            <span
                                key={x}
                                className="rounded-full border bg-surface px-3 py-2 text-sm text-muted"
                            >
                                {x}
                            </span>
                        ))}

                    </div>

                </section>

                <section className="mt-16">

                    <h2>
                        Now and next
                    </h2>

                    <div className="mt-5 overflow-x-auto rounded-card border">

                        <table className="w-full min-w-[600px] text-left text-sm">

                            <thead className="bg-surface-2">

                                <tr>

                                    <th
                                        scope="col"
                                        className="p-4"
                                    >
                                        This version
                                    </th>

                                    <th
                                        scope="col"
                                        className="p-4"
                                    >
                                        Planned
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {[
                                    ['localStorage', 'MySQL / PostgreSQL'],
                                    ['demo login (no hashing)', 'JWT with bcrypt'],
                                    ['keyword categorisation', 'OpenAI / Gemini language API'],
                                    ['jsPDF in browser', 'Server-side PDF'],
                                    ['manual entry', 'Bank statement CSV import'],
                                    ['no sync', 'Real-time sync'],
                                    ['no reminders', 'Email / SMS from a Node.js server']
                                ].map(([a, b]) => (

                                    <tr
                                        className="border-t"
                                        key={a}
                                    >

                                        <td className="p-4">
                                            {a}
                                        </td>

                                        <td className="p-4 text-muted">
                                            {b}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </section>

                <section className="mt-16">

                    <h2>
                        Team
                    </h2>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                        {[
                            ['Member 1', 'Product and research'],
                            ['Member 2', 'React and accessibility'],
                            ['Member 3', 'Data and settlement logic'],
                            ['Member 4', 'Testing and presentation']
                        ].map(([n, r]) => (

                            <div
                                key={n}
                                className="rounded-card border bg-surface p-5"
                            >

                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-text">

                                    {n.split(' ')[1]}

                                </div>

                                <h3 className="mt-4">
                                    {n}
                                </h3>

                                <p className="mt-1 text-sm text-muted">
                                    {r}
                                </p>

                            </div>

                        ))}

                    </div>

                </section>

                <section className="mt-16 rounded-card border bg-surface p-6">

                    <h2 className="text-base">
                        Help and privacy
                    </h2>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                        SpendSmart has no backend in this version. Your entries
                        live only in this browser. For the college project,
                        contact the team at team@spendsmart.example.
                    </p>

                </section>

            </main>

            <SiteFooter />

        </div>
    );
}
