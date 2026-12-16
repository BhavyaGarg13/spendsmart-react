
import { useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
    BarChart3,
    Download,
    FileText
} from 'lucide-react';

import {
    PageHeader,
    Panel,
    StatCard,
    EmptyState,
    SelectField
} from '../components/UI';

import {
    useAuth,
    useExpenses,
    useToast
} from '../context/AppContext';

import {
    categoryTotals,
    lastMonths,
    monthlyTotals,
    shortMonth,
    topMerchants
} from '../utils/analytics';

import {
    formatCompact,
    formatCurrency,
    monthKey
} from '../utils/format';

import { saveData } from '../services/storage';

import {
    CHART,
    CHART_COLORS
} from '../utils/palette';

// Prevent CSV formula injection
const safeCell = value => {
    const v = String(value ?? '');

    return /^[=+\-@\t\r]/.test(v)
        ? `'${v}`
        : v;
};

// Format CSV cells
const csvCell = value => {
    const v = safeCell(value);

    return /[",\n]/.test(v)
        ? `"${v.replaceAll('"', '""')}"`
        : v;
};

export default function Analytics() {

    const { currentUser } = useAuth();

    const { expenses } = useExpenses();

    const { toast } = useToast();

    const months = lastMonths(6);

    const [selected, setSelected] = useState(monthKey());

    const totals = monthlyTotals(expenses, months);

    const cats = categoryTotals(expenses, selected);

    const previous = categoryTotals(
        expenses,
        months[Math.max(0, months.indexOf(selected) - 1)]
    );

    const merchants = topMerchants(expenses, months).slice(0, 5);

    // Download CSV report
    const downloadCsv = () => {

        const rows = [
            [
                'Date',
                'Title',
                'Merchant',
                'Category',
                'Amount',
                'Payment Method'
            ],

            ...expenses
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date))
                .map(e => [
                    e.date,
                    e.title,
                    e.merchant,
                    e.category,
                    e.amount,
                    e.paymentMethod
                ])
        ];

        const blob = new Blob(
            [
                `\ufeff${rows
                    .map(r => r.map(csvCell).join(','))
                    .join('\n')}`
            ],
            {
                type: 'text/csv;charset=utf-8'
            }
        );

        const a = document.createElement('a');

        a.href = URL.createObjectURL(blob);

        a.download = `spendsmart-expenses-${new Date().toLocaleDateString('en-CA')}.csv`;

        a.click();

        URL.revokeObjectURL(a.href);

        saveData(
            `${currentUser.id}:activity`,
            { exported: true }
        );

        toast('CSV exported');
    };

    // Download PDF report
    const downloadPdf = async () => {

        try {

            const { jsPDF } = await import('jspdf');

            const doc = new jsPDF();

            const selectedRows = expenses.filter(
                e => e.date?.startsWith(selected)
            );

            doc.setFontSize(18);

            doc.text(
                'SpendSmart report',
                14,
                18
            );

            doc.setFontSize(10);

            doc.text(
                `${currentUser.name} · ${selected} · Generated ${new Date().toLocaleDateString('en-IN')}`,
                14,
                26
            );

            doc.setFontSize(13);

            doc.text(
                `Total spent: Rs. ${selectedRows.reduce((s, e) => s + Number(e.amount || 0), 0).toFixed(2)}`,
                14,
                40
            );

            doc.text(
                `Transactions: ${selectedRows.length}`,
                14,
                48
            );

            doc.setFontSize(11);

            doc.text(
                'By category',
                14,
                62
            );

            let y = 70;

            Object.entries(cats)
                .sort((a, b) => b[1] - a[1])
                .forEach(([cat, amount]) => {

                    doc.text(
                        `${cat}: Rs. ${amount.toFixed(2)}`,
                        18,
                        y
                    );

                    y += 7;

                });

            y += 6;

            doc.text(
                'Transactions',
                14,
                y
            );

            y += 8;

            selectedRows.forEach(e => {

                if (y > 280) {
                    doc.addPage();
                    y = 18;
                }

                doc.setFontSize(9);

                doc.text(
                    `${e.date}  ${(e.title || '').slice(0, 38)}  ${e.category}  Rs. ${Number(e.amount).toFixed(2)}`,
                    14,
                    y
                );

                y += 6;

            });

            doc.save(`spendsmart-report-${selected}.pdf`);

            saveData(
                `${currentUser.id}:activity`,
                { exported: true }
            );

            toast('PDF report exported');

        } catch {

            toast(
                'Could not create the PDF report',
                'error'
            );

        }
    };

    if (!expenses.length) {

        return (
            <div>

                <PageHeader
                    title="Analytics"
                    description="See the shape of your spending over time."
                />

                <EmptyState
                    icon={BarChart3}
                    title="Analytics needs a few transactions"
                    message="Add an expense to unlock monthly charts and reports."
                />

            </div>
        );
    }

    // Monthly spending chart data
    const barData = {
        labels: months.map(shortMonth),

        datasets: [
            {
                label: 'Spending',
                data: totals.map(x => x.total),

                backgroundColor: months.map(
                    m => m === selected
                        ? CHART.pink
                        : CHART.blue
                ),

                borderRadius: 5
            }
        ]
    };

    // Category comparison chart data
    const catLabels = Object.keys({
        ...previous,
        ...cats
    }).sort(
        (a, b) => (cats[b] || 0) - (cats[a] || 0)
    );

    const catData = {
        labels: catLabels,

        datasets: [
            {
                label: 'Previous month',
                data: catLabels.map(c => previous[c] || 0),
                backgroundColor: CHART.grey
            },

            {
                label: 'Selected month',
                data: catLabels.map(c => cats[c] || 0),
                backgroundColor: CHART.blue
            }
        ]
    };

    const activeMonths = totals.filter(
        x => x.total > 0
    );

    const highest = totals
        .slice()
        .sort((a, b) => b.total - a.total)[0];

    return (
        <div>

            <PageHeader
                title="Analytics"
                description="See the shape of your spending over time."
                actions={
                    <>

                        <button
                            className="btn btn-ghost"
                            onClick={downloadCsv}
                        >
                            <Download size={16} />
                            CSV (all)
                        </button>

                        <button
                            className="btn btn-primary"
                            onClick={downloadPdf}
                        >
                            <FileText size={16} />
                            PDF report
                        </button>

                    </>
                }
            />

            <div className="mb-6 max-w-xs">

                <SelectField
                    label="Selected month"
                    aria-label="Selected month"
                    value={selected}
                    onChange={e => setSelected(e.target.value)}
                >

                    {months.map(m => (
                        <option
                            key={m}
                            value={m}
                        >
                            {m}
                        </option>
                    ))}

                </SelectField>

            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">

                <StatCard
                    label="Average per active month"
                    value={formatCurrency(
                        activeMonths.length
                            ? activeMonths.reduce((s, x) => s + x.total, 0) / activeMonths.length
                            : 0,
                        currentUser.currency
                    )}
                    icon={BarChart3}
                />

                <StatCard
                    label="Highest last 6 months"
                    value={formatCurrency(
                        highest.total,
                        currentUser.currency
                    )}
                    hint={highest.month}
                    icon={BarChart3}
                />

                <StatCard
                    label="Transactions selected"
                    value={
                        expenses.filter(
                            e => e.date?.startsWith(selected)
                        ).length
                    }
                    icon={FileText}
                />

            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">

                <Panel
                    title="Monthly spending"
                    description="Selected month is highlighted in pink."
                >

                    <div className="chart-wrap">

                        <Bar
                            role="img"
                            aria-label="Bar chart of monthly spending"
                            data={barData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,

                                scales: {
                                    y: {
                                        ticks: {
                                            callback: v => formatCompact(v)
                                        }
                                    }
                                },

                                plugins: {
                                    tooltip: {
                                        callbacks: {
                                            label: c =>
                                                formatCurrency(
                                                    c.raw,
                                                    currentUser.currency
                                                )
                                        }
                                    }
                                }
                            }}
                        />

                    </div>

                </Panel>

                <Panel
                    title="Category comparison"
                    description="Previous month versus selected month."
                >

                    <div className="chart-wrap">

                        <Bar
                            role="img"
                            aria-label="Grouped bar chart comparing category totals"
                            data={catData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,

                                plugins: {
                                    tooltip: {
                                        callbacks: {
                                            label: c =>
                                                formatCurrency(
                                                    c.raw,
                                                    currentUser.currency
                                                )
                                        }
                                    }
                                }
                            }}
                        />

                    </div>

                </Panel>

            </div>

            <Panel
                className="mt-6"
                title="Top merchants"
                description="Grouped case-insensitively across the last six months."
            >

                <div className="space-y-4">

                    {merchants.map((m, i) => (

                        <div key={m.merchant}>

                            <div className="flex justify-between text-sm">

                                <span>
                                    {i + 1}. {m.merchant}
                                </span>

                                <span className="text-muted">
                                    {m.count} payments · {formatCurrency(
                                        m.total,
                                        currentUser.currency
                                    )}
                                </span>

                            </div>

                            <div className="mt-2 h-1.5 rounded-full bg-surface-2">

                                <div
                                    className="h-full rounded-full bg-brand"
                                    style={{
                                        width: `${m.total / (merchants[0]?.total || 1) * 100}%`
                                    }}
                                />

                            </div>

                        </div>

                    ))}

                </div>

            </Panel>

        </div>
    );
}
