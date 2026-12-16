
import { useMemo, useState } from 'react';
import {
    Pencil,
    Plus,
    Trash2,
    Wallet
} from 'lucide-react';

import {
    PageHeader,
    Panel,
    StatCard,
    Modal,
    ConfirmDialog,
    EmptyState,
    Field,
    SelectField,
    MonthNav,
    ProgressBar
} from '../components/UI';

import {
    useAuth,
    useBudgets,
    useExpenses,
    useToast
} from '../context/AppContext';

import { budgetStatus } from '../utils/budget';
import { CATEGORIES } from '../utils/categorizeExpense';

import {
    formatCurrency,
    monthKey,
    monthLabel,
    shiftMonth
} from '../utils/format';

export default function Budget() {

    const { currentUser } = useAuth();

    const {
        budgets,
        addBudget,
        updateBudget,
        deleteBudget
    } = useBudgets();

    const { expenses } = useExpenses();

    const { toast } = useToast();

    const [month, setMonth] = useState(monthKey());

    const [modal, setModal] = useState(null);

    const [confirm, setConfirm] = useState(null);

    const rows = useMemo(
        () => budgetStatus(budgets, expenses, month).sort(
            (a, b) =>
                a.category === 'All'
                    ? -1
                    : b.category === 'All'
                        ? 1
                        : b.pct - a.pct
        ),
        [budgets, expenses, month]
    );

    const risk = rows.filter(
        b => b.status === 'warn'
    ).length;

    const over = rows.filter(
        b => b.status === 'over'
    ).length;

    const spent = expenses
        .filter(e => e.date?.startsWith(month))
        .reduce(
            (s, e) => s + Number(e.amount || 0),
            0
        );

    const available = CATEGORIES.filter(
        c => !budgets.some(
            b => b.month === month && b.category === c
        )
    );

    if (!rows.length) {

        return (
            <div>

                <PageHeader
                    title="Budget"
                    description="Give your money a lane, then watch the pace."
                    actions={
                        <button
                            className="btn btn-primary"
                            onClick={() => setModal({})}
                        >
                            <Plus size={17} />
                            Set budget
                        </button>
                    }
                />

                <div className="mb-6 flex justify-end">

                    <MonthNav
                        month={month}
                        label={monthLabel(month)}
                        onChange={d => setMonth(m => shiftMonth(m, d))}
                    />

                </div>

                <EmptyState
                    icon={Wallet}
                    title="No budgets yet"
                    message="A monthly budget makes the health score and alerts more useful."
                    action={
                        <button
                            className="btn btn-primary"
                            onClick={() => setModal({})}
                        >
                            Set your first budget
                        </button>
                    }
                />

                {modal && (

                    <BudgetModal
                        month={month}
                        available={available}
                        onClose={() => setModal(null)}
                        onSave={b => {
                            addBudget(b);
                            setModal(null);
                            toast('Budget set');
                        }}
                    />

                )}

            </div>
        );
    }

    return (
        <div>

            <PageHeader
                title="Budget"
                description="Give your money a lane, then watch the pace."
                actions={
                    <>

                        <button
                            className="btn btn-ghost"
                            onClick={() => {
                                const previous = shiftMonth(month, -1);

                                const copies = budgets.filter(
                                    b =>
                                        b.month === previous &&
                                        !budgets.some(
                                            x =>
                                                x.month === month &&
                                                x.category === b.category
                                        )
                                );

                                if (!copies.length) {
                                    toast(
                                        'Nothing to copy from last month',
                                        'error'
                                    );
                                    return;
                                }

                                copies.forEach(
                                    b => addBudget({
                                        ...b,
                                        month
                                    })
                                );

                                toast(
                                    `${copies.length} budget${copies.length > 1 ? 's' : ''} copied`
                                );
                            }}
                        >
                            Copy last month
                        </button>

                        <button
                            className="btn btn-primary"
                            onClick={() => setModal({})}
                        >
                            <Plus size={17} />
                            Set budget
                        </button>

                    </>
                }
            />

            <div className="mb-6 flex justify-end">

                <MonthNav
                    month={month}
                    label={monthLabel(month)}
                    onChange={d => setMonth(m => shiftMonth(m, d))}
                />

            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">

                <StatCard
                    label="Spent this month"
                    value={formatCurrency(spent, currentUser.currency)}
                    icon={Wallet}
                />

                <StatCard
                    label="Budgets at risk"
                    value={risk}
                    hint="80% used or more"
                    tone="warn"
                />

                <StatCard
                    label="Budgets exceeded"
                    value={over}
                    hint="Needs attention"
                    tone="danger"
                />

            </div>

            <div className="mt-6 space-y-4">

                {rows.map(b => (

                    <div
                        className="rounded-card border bg-surface p-5"
                        key={b.id}
                    >

                        <div className="flex flex-wrap items-start justify-between gap-3">

                            <div>

                                <div className="flex items-center gap-2">

                                    <h2 className="text-base">
                                        {b.category === 'All'
                                            ? 'Overall'
                                            : b.category
                                        }
                                    </h2>

                                    <span
                                        className={`rounded-full px-2 py-1 text-xs ${
                                            b.status === 'over'
                                                ? 'bg-danger-soft text-danger'
                                                : b.status === 'warn'
                                                    ? 'bg-warn-soft text-warn'
                                                    : 'bg-good-soft text-good'
                                        }`}
                                    >
                                        {b.status === 'over'
                                            ? 'Over budget'
                                            : b.status === 'warn'
                                                ? 'At risk'
                                                : 'On track'
                                        }
                                    </span>

                                </div>

                                <p className="mt-1 text-sm text-muted">
                                    {formatCurrency(b.spent, currentUser.currency)}
                                    {' of '}
                                    {formatCurrency(b.limit, currentUser.currency)}
                                    {' · '}
                                    {Math.round(b.pct)}%
                                </p>

                            </div>

                            <div className="flex gap-1">

                                <button
                                    className="icon-btn"
                                    aria-label={`Edit ${b.category} budget`}
                                    onClick={() => setModal(b)}
                                >
                                    <Pencil size={16} />
                                </button>

                                <button
                                    className="icon-btn text-danger"
                                    aria-label={`Delete ${b.category} budget`}
                                    onClick={() => setConfirm(b)}
                                >
                                    <Trash2 size={16} />
                                </button>

                            </div>

                        </div>

                        <div className="mt-4">

                            <ProgressBar
                                value={b.pct}
                                status={b.status}
                            />

                        </div>

                        <p
                            className={`mt-3 text-sm ${
                                b.status === 'over'
                                    ? 'text-danger'
                                    : b.status === 'warn'
                                        ? 'text-warn'
                                        : 'text-muted'
                            }`}
                        >
                            {b.status === 'over'
                                ? `Over by ${formatCurrency(Math.abs(b.remaining), currentUser.currency)}`
                                : `${formatCurrency(b.remaining, currentUser.currency)} left`
                            }
                        </p>

                    </div>

                ))}

            </div>

            {modal && (

                <BudgetModal
                    month={month}
                    available={available}
                    initial={modal.id ? modal : null}
                    onClose={() => setModal(null)}
                    onSave={b => {
                        modal.id
                            ? updateBudget(modal.id, b)
                            : addBudget(b);

                        setModal(null);

                        toast(
                            modal.id
                                ? 'Budget updated'
                                : 'Budget set'
                        );
                    }}
                />

            )}

            {confirm && (

                <ConfirmDialog
                    title="Delete budget?"
                    message={`Remove the ${confirm.category} budget for ${monthLabel(confirm.month)}?`}
                    onClose={() => setConfirm(null)}
                    onConfirm={() => {
                        deleteBudget(confirm.id);
                        setConfirm(null);
                        toast('Budget deleted');
                    }}
                />

            )}

        </div>
    );
}

function BudgetModal({
    month,
    available,
    initial,
    onClose,
    onSave
}) {

    const [category, setCategory] = useState(
        initial?.category || available[0] || 'All'
    );

    const [limit, setLimit] = useState(
        initial?.limit || ''
    );

    return (
        <Modal
            title={initial ? 'Edit budget' : 'Set budget'}
            onClose={onClose}
        >

            <form
                className="space-y-4"
                onSubmit={e => {
                    e.preventDefault();

                    if (Number(limit) > 0) {
                        onSave({
                            month,
                            category,
                            limit: Number(limit)
                        });
                    }
                }}
            >

                {initial ? (

                    <Field
                        label="Category"
                        value={
                            initial.category === 'All'
                                ? 'Overall (all categories)'
                                : initial.category
                        }
                        disabled
                    />

                ) : (

                    <SelectField
                        label="Category"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                    >

                        <option value="All">
                            Overall (all categories)
                        </option>

                        {available.map(c => (
                            <option key={c}>
                                {c}
                            </option>
                        ))}

                    </SelectField>

                )}

                <Field
                    label="Monthly limit"
                    type="number"
                    min="1"
                    step="1"
                    value={limit}
                    onChange={e => setLimit(e.target.value)}
                    placeholder="10000"
                />

                <div className="flex justify-end gap-2">

                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button className="btn btn-primary">
                        Save budget
                    </button>

                </div>

            </form>

        </Modal>
    );
}
