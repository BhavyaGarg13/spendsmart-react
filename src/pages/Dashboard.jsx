
import { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
    BarChart3,
    Receipt,
    TrendingUp,
    Wallet,
    ArrowUpRight
} from 'lucide-react';
import {
    useNavigate,
    Link
} from 'react-router-dom';

import {
    PageHeader,
    Panel,
    StatCard,
    EmptyState,
    ScoreRing,
    ProgressBar
} from '../components/UI';

import {
    useAuth,
    useBudgets,
    useExpenses
} from '../context/AppContext';

import { budgetStatus } from '../utils/budget';
import { categoryTotals } from '../utils/analytics';

import {
    formatCurrency,
    monthKey,
    prevMonthKey
} from '../utils/format';

import { CHART_COLORS } from '../utils/palette';
import { healthScore } from '../utils/health';

export default function Dashboard() {

    const { currentUser } = useAuth();

    const { expenses } = useExpenses();

    const { budgets } = useBudgets();

    const nav = useNavigate();

    const month = monthKey();

    const current = useMemo(
        () => expenses.filter(e => e.date?.startsWith(month)),
        [expenses, month]
    );

    const last = useMemo(
        () => expenses.filter(e => e.date?.startsWith(prevMonthKey(month))),
        [expenses, month]
    );

    const total = expenses.reduce(
        (s, e) => s + Number(e.amount || 0),
        0
    );

    const currentTotal = current.reduce(
        (s, e) => s + Number(e.amount || 0),
        0
    );

    const lastTotal = last.reduce(
        (s, e) => s + Number(e.amount || 0),
        0
    );

    const cats = categoryTotals(expenses, month);

    const top = Object.entries(cats)
        .sort((a, b) => b[1] - a[1])[0];

    const statuses = budgetStatus(
        budgets,
        expenses,
        month
    ).filter(b => b.status !== 'ok');

    const health = healthScore({
        expenses,
        budgets,
        income: currentUser?.monthlyIncome || 0
    });

    const chartData = {
        labels: Object.keys(cats),
        datasets: [
            {
                data: Object.values(cats),
                backgroundColor: CHART_COLORS,
                borderWidth: 0
            }
        ]
    };

    return (
        <div>

            <PageHeader
                eyebrow="Overview"
                title={`Good to see you, ${currentUser?.name?.split(' ')[0] || 'there'}.`}
                description="A calm view of what changed, what is on track, and where your attention might help."
                actions={
                    <button
                        className="btn btn-primary"
                        onClick={() => nav('/expenses')}
                    >
                        Add expense
                        <ArrowUpRight size={16} />
                    </button>
                }
            />

            {statuses.length > 0 && (
                <div className="mb-6 rounded-card border border-warn/50 bg-warn-soft p-4">

                    <p className="font-semibold text-warn">
                        Budget attention
                    </p>

                    <div className="mt-2 space-y-1 text-sm">

                        {statuses.map(b => (
                            <p key={b.id}>
                                {b.status === 'over'
                                    ? `${b.category === 'All' ? 'Overall' : b.category} budget exceeded by ${formatCurrency(Math.abs(b.remaining), currentUser.currency)}`
                                    : `${b.category === 'All' ? 'Overall' : b.category} budget at ${Math.round(b.pct)}% (${formatCurrency(Math.max(0, b.remaining), currentUser.currency)} left)`
                                }
                            </p>
                        ))}

                    </div>
                </div>
            )}

            {expenses.length === 0 ? (

                <EmptyState
                    icon={Receipt}
                    title="Your ledger is clear"
                    message="Add your first expense or load the demo to see the dashboard in motion."
                    action={
                        <div className="flex gap-2">

                            <Link
                                className="btn btn-primary"
                                to="/expenses"
                            >
                                Add expense
                            </Link>

                            <Link
                                className="btn btn-ghost"
                                to="/profile"
                            >
                                Load demo data
                            </Link>

                        </div>
                    }
                />

            ) : (

                <>

                    <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">

                        <StatCard
                            label="Total spent"
                            value={formatCurrency(total, currentUser.currency)}
                            hint={`${expenses.length} transactions all time`}
                            icon={Receipt}
                        />

                        <StatCard
                            label="This month"
                            value={formatCurrency(currentTotal, currentUser.currency)}
                            hint={
                                lastTotal
                                    ? `${currentTotal >= lastTotal ? '+' : ''}${Math.round((currentTotal - lastTotal) / lastTotal * 100)}% vs last month`
                                    : 'No data for last month'
                            }
                            icon={TrendingUp}
                        />

                        <StatCard
                            label="Last month"
                            value={formatCurrency(lastTotal, currentUser.currency)}
                            hint="Same calendar month"
                            icon={BarChart3}
                        />

                        <StatCard
                            label="Top category"
                            value={top ? top[0] : '—'}
                            hint={
                                top
                                    ? formatCurrency(top[1], currentUser.currency)
                                    : 'No spending yet'
                            }
                            icon={Wallet}
                        />

                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">

                        <Panel
                            title="Spending this month"
                            description="By category · current month"
                        >

                            <div className="chart-wrap">

                                {Object.keys(cats).length ? (

                                    <Doughnut
                                        data={chartData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: {
                                                    position: 'bottom',
                                                    labels: {
                                                        padding: 16,
                                                        usePointStyle: true
                                                    }
                                                },
                                                tooltip: {
                                                    callbacks: {
                                                        label: c =>
                                                            ` ${formatCurrency(c.raw, currentUser.currency)}`
                                                    }
                                                }
                                            }
                                        }}
                                    />

                                ) : (

                                    <EmptyState
                                        title="No expenses this month yet"
                                        message="Add an expense to see your category mix."
                                    />

                                )}

                            </div>

                        </Panel>

                        <Panel
                            title="Financial health"
                            description="A simple rule of thumb, not a credit score"
                        >

                            <div className="flex items-center gap-5">

                                <ScoreRing
                                    score={health.score ?? 0}
                                    size={118}
                                />

                                <div>

                                    <p className="text-xl font-semibold">
                                        {health.score == null
                                            ? 'Set up your score'
                                            : health.score >= 75
                                                ? 'Healthy'
                                                : health.score >= 50
                                                    ? 'Fair'
                                                    : 'Needs attention'
                                        }
                                    </p>

                                    <p className="mt-2 text-sm leading-6 text-muted">
                                        {health.score == null
                                            ? 'Set a budget, add monthly income, or spend across two months to get a score.'
                                            : `${health.components.length} transparent components are active.`
                                        }
                                    </p>

                                </div>

                            </div>

                            {health.components.length > 0 && (

                                <div className="mt-6 space-y-4">

                                    {health.components.map(c => (

                                        <div key={c.label}>

                                            <div className="mb-1 flex justify-between text-xs">

                                                <span>
                                                    {c.label}
                                                </span>

                                                <span className="text-muted">
                                                    {c.points} / {c.max}
                                                </span>

                                            </div>

                                            <ProgressBar
                                                value={c.points / c.max * 100}
                                            />

                                        </div>

                                    ))}

                                </div>

                            )}

                        </Panel>

                    </div>

                    <div className="mt-6">

                        <Panel
                            title="Recent transactions"
                            actions={
                                <Link
                                    className="text-sm font-semibold text-brand-text"
                                    to="/expenses"
                                >
                                    View all
                                </Link>
                            }
                        >

                            <div className="divide-y">

                                {[...expenses]
                                    .sort((a, b) => b.date.localeCompare(a.date))
                                    .slice(0, 5)
                                    .map(e => (

                                        <div
                                            key={e.id}
                                            className="flex items-center justify-between gap-4 py-4"
                                        >

                                            <div className="min-w-0">

                                                <p className="truncate font-medium">
                                                    {e.title}
                                                </p>

                                                <p className="mt-1 text-xs text-muted">
                                                    {e.date} · {e.category} · {e.merchant || 'No merchant'}
                                                </p>

                                            </div>

                                            <p className="shrink-0 font-semibold">
                                                {formatCurrency(e.amount, currentUser.currency)}
                                            </p>

                                        </div>

                                    ))}

                            </div>

                        </Panel>

                    </div>

                </>

            )}

        </div>
    );
}
