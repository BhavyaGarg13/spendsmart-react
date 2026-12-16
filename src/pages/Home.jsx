
import { Link, useNavigate } from 'react-router-dom';

import {
    ArrowRight,
    ArrowUpRight,
    BarChart3,
    BrainCircuit,
    Check,
    CircleDollarSign,
    Receipt,
    ShieldCheck,
    Target,
    TrendingUp,
    Users,
    Wallet
} from 'lucide-react';

import {
    SiteHeader,
    SiteFooter
} from '../components/SiteChrome';

import { ScoreRing } from '../components/UI';

import { useAuth } from '../context/AppContext';


// Features displayed on the home page
const features = [

    [
        'Smart categorisation',
        'Merchant patterns suggest a category while you stay in control.',
        BrainCircuit
    ],

    [
        'Budget planner',
        'Set monthly limits and see pace warnings before the month runs away.',
        Wallet
    ],

    [
        'Group expenses',
        'Split shared costs with friends, flatmates or your project team.',
        Users
    ],

    [
        'Fewer payments',
        'A clear net balance turns a tangle of IOUs into a short payment plan.',
        ArrowRight
    ],

    [
        'Analytics and reports',
        'Understand monthly trends, categories and top merchants at a glance.',
        BarChart3
    ],

    [
        'Insights and badges',
        'Transparent rules highlight patterns and celebrate consistent habits.',
        ShieldCheck
    ]

];


// Data used for the preview chart
const previewBars = [

    ['Food', 62, 'var(--accent)'],
    ['Shopping', 42, 'var(--pink)'],
    ['Transport', 29, 'var(--good)'],
    ['Bills', 19, 'var(--muted)']

];


// Product Dashboard Preview Component
function ProductPreview() {

    return (

        <div className="hero-preview relative rounded-[20px] border border-brand/45 bg-surface p-3 shadow-2xl sm:p-4">

            <div className="absolute -right-3 -top-3 rounded-full border border-pink/60 bg-canvas px-3 py-1.5 text-[11px] font-semibold text-pink-text shadow-lg">
                Live clarity
            </div>

            <div className="rounded-[14px] border bg-canvas p-4 sm:p-5">

                <div className="flex items-center justify-between">

                    <div>

                        <div className="flex items-center gap-2">

                            <span className="brand-mark scale-75 origin-left">
                                <i />
                                <i />
                                <i />
                            </span>

                            <span className="text-sm font-semibold">
                                SpendSmart
                            </span>

                        </div>

                        <p className="mt-3 text-xs uppercase tracking-[.16em] text-brand-text">
                            October overview
                        </p>

                        <p className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                            ₹6,837

                            <span className="ml-1 text-xs font-normal text-muted">
                                spent this month
                            </span>

                        </p>

                    </div>

                    <button
                        className="icon-btn h-9 w-9"
                        aria-label="Dashboard preview menu"
                    >
                        <span className="text-lg text-muted">
                            ···
                        </span>
                    </button>

                </div>


                {/* Budget Pace and Health Score */}
                <div className="mt-5 grid grid-cols-2 gap-3">

                    <div className="rounded-xl border bg-surface p-3">

                        <div className="flex items-center justify-between text-xs text-muted">

                            <span>Budget pace</span>

                            <Target
                                size={14}
                                className="text-warn"
                            />

                        </div>

                        <p className="mt-3 text-lg font-bold">
                            68%
                        </p>

                        <div className="mt-2 h-1.5 rounded-full bg-surface-2">

                            <div className="h-full w-[68%] rounded-full bg-warn" />

                        </div>

                        <p className="mt-2 text-[11px] text-warn">
                            Shopping needs a look
                        </p>

                    </div>


                    <div className="rounded-xl border bg-surface p-3">

                        <div className="flex items-center justify-between text-xs text-muted">

                            <span>Health score</span>

                            <TrendingUp
                                size={14}
                                className="text-good"
                            />

                        </div>

                        <p className="mt-3 text-lg font-bold">

                            78

                            <span className="text-xs font-normal text-good">
                                Healthy
                            </span>

                        </p>

                        <div className="mt-2 flex items-end gap-1">

                            <i className="h-3 w-1.5 rounded-sm bg-brand" />
                            <i className="h-5 w-1.5 rounded-sm bg-brand" />
                            <i className="h-7 w-1.5 rounded-sm bg-good" />
                            <i className="h-9 w-1.5 rounded-sm bg-pink" />
                            <i className="h-6 w-1.5 rounded-sm bg-brand" />
                            <i className="h-10 w-1.5 rounded-sm bg-good" />

                        </div>

                        <p className="mt-2 text-[11px] text-good">
                            +12% from last month
                        </p>

                    </div>

                </div>


                {/* Spending Category Chart */}
                <div className="mt-3 rounded-xl border bg-surface p-4">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm font-semibold">
                                Where it goes
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Current month by category
                            </p>

                        </div>

                        <CircleDollarSign
                            size={18}
                            className="text-brand-text"
                        />

                    </div>


                    <div className="mt-4 space-y-3">

                        {previewBars.map(([label, width, color]) => (

                            <div key={label}>

                                <div className="mb-1.5 flex justify-between text-xs">

                                    <span>{label}</span>

                                    <span className="text-muted">
                                        {width}%
                                    </span>

                                </div>

                                <div className="h-2 rounded-full bg-surface-2">

                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${width}%`,
                                            backgroundColor: color
                                        }}
                                    />

                                </div>

                            </div>

                        ))}

                    </div>

                </div>


                {/* Group Settlement Preview */}
                <div className="mt-3 flex items-center justify-between rounded-xl border bg-surface px-4 py-3">

                    <div className="flex items-center gap-3">

                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-good-soft text-good">

                            <Check size={16} />

                        </span>

                        <div>

                            <p className="text-xs font-semibold">
                                Goa Trip is almost settled
                            </p>

                            <p className="text-[11px] text-muted">
                                2 suggested payments · ₹2,700 back
                            </p>

                        </div>

                    </div>

                    <ArrowUpRight
                        size={16}
                        className="text-brand-text"
                    />

                </div>

            </div>

        </div>

    );

}


// Home Page Component
export default function Home() {

    const nav = useNavigate();

    const {
        startDemo,
        currentUser
    } = useAuth();


    return (

        <div className="bg-canvas">

            <SiteHeader />

            <main>


                {/* Hero Section */}
                <section className="relative overflow-hidden border-b">

                    <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-4 pb-20 pt-16 sm:px-6 md:pb-24 md:pt-24 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">


                        <div className="relative z-10">

                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/50 bg-brand-soft px-3 py-1.5 text-xs font-semibold tracking-wide text-brand-text">

                                <span className="h-1.5 w-1.5 rounded-full bg-good" />

                                Your money, made legible

                            </div>


                            <h1 className="max-w-2xl text-4xl leading-[1.08] sm:text-6xl">

                                Know where your money goes.

                                <span className="bg-linear-to-r from-brand-text to-pink-text bg-clip-text text-transparent">
                                    {' '}Always.
                                </span>

                            </h1>


                            <p className="prose-limit mt-6 text-base leading-7 text-muted sm:text-lg sm:leading-8">
                                SpendSmart brings personal spending and shared
                                costs into one clear view — with local-only data,
                                calm dashboards, and rules you can inspect.
                            </p>


                            <div className="mt-8 flex flex-wrap gap-3">

                                <button
                                    className="btn btn-primary px-5"
                                    onClick={() =>
                                        nav('/auth', {
                                            state: {
                                                mode: 'register'
                                            }
                                        })
                                    }
                                >
                                    Get started

                                    <ArrowRight size={17} />

                                </button>


                                <button
                                    className="btn btn-ghost px-5"
                                    onClick={() => {
                                        startDemo();
                                        nav('/dashboard');
                                    }}
                                >
                                    {currentUser ? 'Open demo' : 'Explore demo'}
                                </button>

                            </div>


                            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">

                                <span className="flex items-center gap-1.5">
                                    <Check size={14} className="text-good" />
                                    No server account
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <Check size={14} className="text-good" />
                                    Built for India
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <Check size={14} className="text-good" />
                                    Explainable rules
                                </span>

                            </div>

                        </div>


                        <ProductPreview />

                    </div>

                </section>


                {/* Main Features Overview */}
                <section className="border-b bg-surface">

                    <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-muted sm:px-6">

                        <span className="font-semibold uppercase tracking-[.17em] text-brand-text">
                            One clear view
                        </span>

                        <span>Personal spending</span>

                        <span className="hidden h-4 w-px bg-line sm:block" />

                        <span>Monthly budgets</span>

                        <span className="hidden h-4 w-px sm:block" />

                        <span>Group settlement</span>

                        <span className="hidden h-4 w-px sm:block" />

                        <span>Transparent insights</span>

                    </div>

                </section>


                {/* Features Section */}
                <section
                    id="features"
                    className="bg-surface"
                >

                    <div className="mx-auto max-w-[1180px] px-4 py-20 sm:px-6 md:py-24">

                        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

                            <div>

                                <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-text">
                                    Everything in one rhythm
                                </p>

                                <h2 className="mt-3 max-w-xl text-3xl sm:text-4xl">
                                    Less guessing. More signal.
                                </h2>

                            </div>

                            <p className="max-w-sm text-sm leading-6 text-muted">
                                Designed for people who want a useful answer,
                                not another dashboard to maintain.
                            </p>

                        </div>


                        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                            {features.map(([title, copy, Icon], i) => (

                                <article
                                    className={`card-lift rounded-card border p-5 sm:p-6 ${
                                        i === 0
                                            ? 'border-brand/70 bg-brand-soft'
                                            : 'bg-canvas'
                                    }`}
                                    key={title}
                                >

                                    <div className="flex items-center justify-between">

                                        <span
                                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                                i === 0
                                                    ? 'bg-brand text-on-brand'
                                                    : 'bg-surface-2 text-brand-text'
                                            }`}
                                        >
                                            <Icon size={20} />
                                        </span>

                                        <span className="text-xs font-semibold text-muted">
                                            0{i + 1}
                                        </span>

                                    </div>

                                    <h3 className="mt-6">
                                        {title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-muted">
                                        {copy}
                                    </p>

                                </article>

                            ))}

                        </div>

                    </div>

                </section>


                {/* How It Works Section */}
                <section
                    id="how"
                    className="mx-auto max-w-[1180px] px-4 py-20 sm:px-6 md:py-24"
                >

                    <div className="max-w-xl">

                        <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-text">
                            How it works
                        </p>

                        <h2 className="mt-3 text-3xl sm:text-4xl">
                            A simpler financial rhythm.
                        </h2>

                    </div>


                    <div className="mt-10 grid gap-4 md:grid-cols-3">

                        {[
                            [
                                '01',
                                'Add expenses',
                                'Record a payment in a few seconds. Merchant patterns suggest a category.'
                            ],
                            [
                                '02',
                                'Get insights',
                                'Budgets, trends and a health score explain what your data says.'
                            ],
                            [
                                '03',
                                'Settle groups',
                                'See the fewest practical payments needed to square up.'
                            ]
                        ].map(([num, title, copy]) => (

                            <div
                                key={num}
                                className="rounded-card border bg-surface p-6"
                            >

                                <span className="text-sm font-bold text-brand-text">
                                    {num}
                                </span>

                                <h3 className="mt-8 text-lg">
                                    {title}
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-muted">
                                    {copy}
                                </p>

                                <div className="mt-8 h-1 w-12 rounded-full bg-brand" />

                            </div>

                        ))}

                    </div>

                </section>


                {/* Why SpendSmart Section */}
                <section className="bg-surface">

                    <div className="mx-auto max-w-[1180px] px-4 py-20 sm:px-6 md:py-24">

                        <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center">


                            <div>

                                <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-text">
                                    Why SpendSmart
                                </p>

                                <h2 className="mt-3 text-3xl sm:text-4xl">
                                    The useful middle ground between
                                    a spreadsheet and a black box.
                                </h2>

                                <p className="mt-5 text-sm leading-7 text-muted">
                                    Every result has a visible rule behind it.
                                    Your data stays in this browser, and the
                                    product is honest about what is still planned.
                                </p>

                                <div className="mt-7 flex items-center gap-3 text-sm text-good">

                                    <ShieldCheck size={18} />

                                    Explainable by design

                                </div>

                            </div>


                            <div className="overflow-x-auto rounded-card border">

                                <table className="w-full min-w-[520px] text-left text-sm">

                                    <thead className="bg-surface-2">

                                        <tr>

                                            <th
                                                scope="col"
                                                className="p-4"
                                            >
                                                By hand
                                            </th>

                                            <th
                                                scope="col"
                                                className="p-4"
                                            >
                                                SpendSmart
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {[
                                            [
                                                'Categorising',
                                                'Search old statements',
                                                'Merchant patterns suggest'
                                            ],
                                            [
                                                'Budgets',
                                                'Static spreadsheet',
                                                'Live pace warnings'
                                            ],
                                            [
                                                'Group splits',
                                                'Long message threads',
                                                'Net balances and transfers'
                                            ],
                                            [
                                                'Reports',
                                                'Manual formulas',
                                                'CSV and PDF in one click'
                                            ]
                                        ].map(([a, b, c]) => (

                                            <tr
                                                className="border-t"
                                                key={a}
                                            >

                                                <th
                                                    scope="row"
                                                    className="p-4 font-medium"
                                                >

                                                    {a}

                                                    <span className="block text-xs font-normal text-muted">
                                                        {b}
                                                    </span>

                                                </th>

                                                <td className="p-4 text-brand-text">
                                                    {c}
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                </section>


                {/* Health Score Section */}
                <section className="mx-auto flex max-w-[1180px] flex-col items-center gap-6 px-4 py-20 text-center sm:px-6 md:py-24">

                    <ScoreRing score={78} />

                    <h2>
                        Healthy, by the numbers.
                    </h2>

                    <p className="max-w-md text-sm leading-6 text-muted">
                        A sample financial health score built from budgets,
                        savings rate and same-day spending trends.
                        It is a simple rule of thumb, not financial advice.
                    </p>

                </section>


                {/* Sample Feedback Section */}
                <section className="border-y bg-surface">

                    <div className="mx-auto max-w-[1180px] px-4 py-20 sm:px-6 md:py-24">

                        <h2 className="text-center">
                            Sample feedback written for this demo, not real reviews
                        </h2>


                        <div className="mt-8 grid gap-4 md:grid-cols-3">

                            {[
                                'Sample user A',
                                'Sample user B',
                                'Sample user C'
                            ].map((name, i) => (

                                <blockquote
                                    key={name}
                                    className="rounded-card border bg-canvas p-5"
                                >

                                    <p className="text-sm leading-6">

                                        “{
                                            [
                                                'I can finally see which categories take the most room.',
                                                'The group settlement view removed the awkward spreadsheet step.',
                                                'The explanations make the dashboard feel trustworthy.'
                                            ][i]
                                        }”

                                    </p>

                                    <footer className="mt-5 text-xs font-semibold text-brand-text">
                                        {name}
                                    </footer>

                                </blockquote>

                            ))}

                        </div>

                    </div>

                </section>


                {/* FAQ Section */}
                <section
                    id="faq"
                    className="mx-auto max-w-[760px] px-4 py-20 sm:px-6 md:py-24"
                >

                    <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-text">
                        FAQ
                    </p>

                    <h2 className="mt-3 text-3xl sm:text-4xl">
                        Good questions deserve clear answers.
                    </h2>


                    <div className="mt-8 divide-y rounded-card border">

                        {[
                            [
                                'Is it free?',
                                'This is a student project with no pricing.'
                            ],
                            [
                                'Where is my data stored?',
                                'Data stays in browser localStorage. Nothing is sent to a server, so keep a backup.'
                            ],
                            [
                                'Is this real AI?',
                                'No. Categorisation and insights use transparent rules and pattern matching. An API is planned.'
                            ],
                            [
                                'How does settlement work?',
                                'Net balances are calculated first, then a greedy matching method suggests a low number of payments. It is not always provably minimum.'
                            ],
                            [
                                'Can I use it on my phone?',
                                'Yes. The layout is responsive and installable as a PWA.'
                            ],
                            [
                                'Is my password safe?',
                                'This is demo auth only. Passwords are stored unhashed in the browser. Do not reuse a real password.'
                            ]
                        ].map(([q, a]) => (

                            <details
                                key={q}
                                className="group p-5"
                            >

                                <summary className="cursor-pointer list-none font-semibold">
                                    {q}
                                </summary>

                                <p className="mt-3 max-w-prose text-sm leading-6 text-muted">
                                    {a}
                                </p>

                            </details>

                        ))}

                    </div>

                </section>

            </main>

            <SiteFooter />

        </div>

    );

}
