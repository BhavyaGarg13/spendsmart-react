
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';

import {
    PageHeader,
    Panel,
    StatCard,
    SelectField,
    EmptyState
} from '../components/UI';

import {
    useAuth,
    useGroups,
    useToast
} from '../context/AppContext';

import { settleGroup } from '../utils/settlement';
import {
    formatCurrency,
    today
} from '../utils/format';


export default function Settlement() {

    const { currentUser } = useAuth();

    const {
        groups,
        sharedExpenses,
        addSharedExpense
    } = useGroups();

    const { toast } = useToast();

    const [params, setParams] = useSearchParams();

    const group =
        groups.find(g => g.id === params.get('group')) ||
        groups[0];

    const [paid, setPaid] = useState({});

    const entries = sharedExpenses.filter(
        e => e.groupId === group?.id
    );

    const result = useMemo(
        () => group
            ? settleGroup(
                group.members.map(m => m.id),
                entries
            )
            : {
                balances: {},
                transfers: []
            },
        [group, entries]
    );

    if (!group) {
        return (
            <div>
                <PageHeader
                    title="Settlement"
                    description="Choose a group to see who owes what."
                />

                <EmptyState
                    icon={ArrowLeftRight}
                    title="No groups yet"
                    message="Create a group first, then settlement will appear here."
                />
            </div>
        );
    }

    const name = id =>
        group.members.find(m => m.id === id)?.name || 'Unknown';

    const mark = transfer => {

        const key = `${transfer.from}-${transfer.to}`;

        if (paid[key]) return;

        addSharedExpense({
            groupId: group.id,
            description: `Settlement: ${name(transfer.from)} paid ${name(transfer.to)}`,
            amount: transfer.amount,
            paidBy: transfer.from,
            splitType: 'equal',
            participantIds: [transfer.to],
            date: today(),
            isSettlement: true
        });

        setPaid(p => ({
            ...p,
            [key]: true
        }));

        toast('Payment marked as paid');
    };

    const total = entries
        .filter(e => !e.isSettlement)
        .reduce(
            (s, e) => s + Number(e.amount || 0),
            0
        );

    return (
        <div>

            <PageHeader
                title="Settlement"
                description="Net balances first. Then the fewest practical payments."
                actions={
                    <div className="min-w-52">
                        <SelectField
                            label="Select group"
                            value={group.id}
                            onChange={e => setParams({
                                group: e.target.value
                            })}
                        >
                            {groups.map(g => (
                                <option
                                    key={g.id}
                                    value={g.id}
                                >
                                    {g.name}
                                </option>
                            ))}
                        </SelectField>
                    </div>
                }
            />

            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">

                <StatCard
                    label="Total group spending"
                    value={formatCurrency(total, currentUser.currency)}
                    icon={ArrowLeftRight}
                />

                <StatCard
                    label="Members"
                    value={group.members.length}
                    icon={CheckCircle2}
                />

                <StatCard
                    label="Payments needed"
                    value={result.transfers.length}
                    icon={ArrowLeftRight}
                />

            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">

                <Panel
                    title="Net balances"
                    description="Positive means gets back. Negative means owes."
                >

                    <div className="space-y-3">

                        {group.members.map(m => {

                            const balance = result.balances[m.id] || 0;

                            return (
                                <div
                                    key={m.id}
                                    className="flex items-center justify-between rounded-lg border bg-canvas p-4"
                                >

                                    <div>

                                        <p className="font-medium">
                                            {m.name}
                                            {m.id === currentUser.id && ' (you)'}
                                        </p>

                                        <p className="mt-1 text-xs text-muted">
                                            {balance > 0
                                                ? `gets back ${formatCurrency(balance, currentUser.currency)}`
                                                : balance < 0
                                                    ? `owes ${formatCurrency(Math.abs(balance), currentUser.currency)}`
                                                    : 'settled up'
                                            }
                                        </p>

                                    </div>

                                    <span
                                        className={
                                            balance > 0
                                                ? 'text-good'
                                                : balance < 0
                                                    ? 'text-danger'
                                                    : 'text-muted'
                                        }
                                    >
                                        {formatCurrency(balance, currentUser.currency)}
                                    </span>

                                </div>
                            );

                        })}

                    </div>

                    <p className="mt-5 border-t pt-4 text-sm text-muted">
                        Balance check: net total is{' '}
                        {formatCurrency(
                            Object.values(result.balances).reduce(
                                (s, v) => s + v,
                                0
                            ),
                            currentUser.currency
                        )}
                        {' '}✓
                    </p>

                </Panel>

                <Panel
                    title="Suggested payments"
                    description="Greedy matching gives a low number of payments, but not always the global minimum."
                >

                    {result.transfers.length === 0 ? (

                        <EmptyState
                            title="All settled"
                            message="Nobody owes anything in this group."
                        />

                    ) : (

                        <div className="space-y-3">

                            {result.transfers.map(t => {

                                const key = `${t.from}-${t.to}`;

                                return (
                                    <div
                                        className="flex items-center justify-between gap-3 rounded-lg border bg-canvas p-4"
                                        key={key}
                                    >

                                        <div>

                                            <p className="font-medium">
                                                {name(t.from)} → {name(t.to)}
                                            </p>

                                            <p className="mt-1 text-sm text-brand-text">
                                                {formatCurrency(t.amount, currentUser.currency)}
                                            </p>

                                        </div>

                                        <button
                                            className="btn btn-primary"
                                            disabled={paid[key]}
                                            onClick={() => mark(t)}
                                        >
                                            {paid[key] ? 'Paid' : 'Mark as paid'}
                                        </button>

                                    </div>
                                );

                            })}

                        </div>

                    )}

                </Panel>

            </div>

        </div>
    );
}
