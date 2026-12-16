
import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
    Plus,
    Users,
    Trash2,
    UserPlus
} from 'lucide-react';

import {
    PageHeader,
    Panel,
    Modal,
    ConfirmDialog,
    EmptyState,
    Field,
    SelectField,
    Tabs
} from '../components/UI';

import {
    useAuth,
    useGroups,
    useToast
} from '../context/AppContext';

import {
    formatCurrency,
    today
} from '../utils/format';


// Main Groups Component
export default function Groups() {

    const { currentUser } = useAuth();

    const {
        groups,
        sharedExpenses,
        addGroup,
        updateGroup,
        deleteGroup,
        addSharedExpense,
        deleteSharedExpense,
        loadDemo
    } = useGroups();

    const { toast } = useToast();

    const [selected, setSelected] = useState(
        groups[0]?.id || null
    );

    const [modal, setModal] = useState(null);

    const [confirm, setConfirm] = useState(null);

    const group =
        groups.find(g => g.id === selected) || groups[0];

    const entries = sharedExpenses.filter(
        e => e.groupId === group?.id
    );


    return (

        <div>

            <PageHeader
                title="Groups"
                description="Keep shared costs clear before they become awkward."
                actions={
                    <button
                        className="btn btn-primary"
                        onClick={() => setModal('group')}
                    >
                        <Plus size={17} />
                        New group
                    </button>
                }
            />


            {!groups.length ? (

                <EmptyState
                    icon={Users}
                    title="No groups yet"
                    message="Create a group for a trip, flat, or team project."
                    action={
                        <div className="flex gap-2">

                            <button
                                className="btn btn-primary"
                                onClick={() => setModal('group')}
                            >
                                Create group
                            </button>

                            <button
                                className="btn btn-ghost"
                                onClick={() => {
                                    loadDemo();
                                    toast('Goa Trip loaded');
                                }}
                            >
                                Load demo group
                            </button>

                        </div>
                    }
                />

            ) : (

                <>

                    {/* Groups List */}
                    <div className="grid gap-4 md:grid-cols-3">

                        {groups.map(g => (

                            <button
                                key={g.id}
                                aria-pressed={group?.id === g.id}
                                onClick={() => setSelected(g.id)}
                                className={`card-lift rounded-card border p-5 text-left ${
                                    group?.id === g.id
                                        ? 'border-brand bg-brand-soft'
                                        : 'bg-surface'
                                }`}
                            >

                                <div className="flex items-start justify-between">

                                    <Users
                                        size={20}
                                        className="text-brand-text"
                                    />

                                    <span className="text-xs text-muted">
                                        {g.members.length} members
                                    </span>

                                </div>

                                <h2 className="mt-5 text-base">
                                    {g.name}
                                </h2>

                                <p className="mt-1 text-sm text-muted">

                                    {formatCurrency(
                                        sharedExpenses
                                            .filter(
                                                e =>
                                                    e.groupId === g.id &&
                                                    !e.isSettlement
                                            )
                                            .reduce(
                                                (s, e) =>
                                                    s + Number(e.amount || 0),
                                                0
                                            ),
                                        currentUser.currency
                                    )}

                                    {' '}shared

                                </p>

                            </button>

                        ))}

                    </div>


                    {/* Selected Group Details */}
                    {group && (

                        <div className="mt-6 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">


                            {/* Group Members Panel */}
                            <Panel
                                title={group.name}
                                description={`${group.members.length} members`}
                                actions={
                                    <div className="flex gap-2">

                                        <Link
                                            className="btn btn-ghost"
                                            to={`/settlement?group=${group.id}`}
                                        >
                                            View settlement
                                        </Link>

                                        <button
                                            className="icon-btn text-danger"
                                            aria-label="Delete group"
                                            onClick={() =>
                                                setConfirm({
                                                    type: 'group',
                                                    item: group
                                                })
                                            }
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>
                                }
                            >

                                <div className="flex flex-wrap gap-2">

                                    {group.members.map(m => (

                                        <span
                                            key={m.id}
                                            className="rounded-full border bg-surface-2 px-3 py-2 text-sm"
                                        >
                                            {m.name}

                                            {m.id === currentUser.id
                                                ? ' (you)'
                                                : ''
                                            }

                                        </span>

                                    ))}

                                </div>


                                <button
                                    className="btn btn-ghost mt-5"
                                    onClick={() => setModal('member')}
                                >
                                    <UserPlus size={16} />
                                    Add member
                                </button>

                            </Panel>


                            {/* Shared Expenses Panel */}
                            <Panel
                                title="Shared expenses"
                                actions={
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => setModal('expense')}
                                    >
                                        <Plus size={16} />
                                        Add shared expense
                                    </button>
                                }
                            >

                                {entries.length === 0 ? (

                                    <EmptyState
                                        title="No shared expenses"
                                        message="Add the first shared cost to start a settlement."
                                    />

                                ) : (

                                    <div className="divide-y">

                                        {entries.map(e => (

                                            <div
                                                className="flex items-center justify-between gap-4 py-4"
                                                key={e.id}
                                            >

                                                <div className="min-w-0">

                                                    <div className="flex items-center gap-2">

                                                        <p className="truncate font-medium">
                                                            {e.description}
                                                        </p>

                                                        {e.isSettlement && (

                                                            <span className="rounded-full bg-good-soft px-2 py-1 text-xs text-good">
                                                                Settlement
                                                            </span>

                                                        )}

                                                    </div>

                                                    <p className="mt-1 text-xs text-muted">

                                                        {e.date}

                                                        {' · Paid by '}

                                                        {group.members.find(
                                                            m => m.id === e.paidBy
                                                        )?.name || 'Unknown'}

                                                        {' · '}

                                                        {e.splitType === 'equal'
                                                            ? `Split equally among ${e.participantIds.length}`
                                                            : 'Custom split'
                                                        }

                                                    </p>

                                                </div>


                                                <div className="flex items-center gap-3">

                                                    <strong>
                                                        {formatCurrency(
                                                            e.amount,
                                                            currentUser.currency
                                                        )}
                                                    </strong>

                                                    <button
                                                        className="icon-btn text-danger"
                                                        aria-label={`Delete ${e.description}`}
                                                        onClick={() =>
                                                            setConfirm({
                                                                type: 'expense',
                                                                item: e
                                                            })
                                                        }
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>

                                                </div>

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </Panel>

                        </div>

                    )}

                </>

            )}


            {/* Create Group Modal */}
            {modal === 'group' && (

                <GroupModal
                    currentUser={currentUser}
                    onClose={() => setModal(null)}
                    onSave={g => {
                        addGroup(g);
                        setModal(null);
                        toast('Group created');
                    }}
                />

            )}


            {/* Add Member Modal */}
            {modal === 'member' && (

                <MemberModal
                    onClose={() => setModal(null)}
                    onSave={name => {

                        if (
                            group.members.some(
                                m =>
                                    m.name.toLowerCase() === name.toLowerCase()
                            )
                        ) {
                            toast(
                                'That member is already in the group',
                                'error'
                            );

                            return;
                        }

                        updateGroup(group.id, {
                            members: [
                                ...group.members,
                                {
                                    id: crypto.randomUUID(),
                                    name
                                }
                            ]
                        });

                        setModal(null);

                        toast('Member added');

                    }}
                />

            )}


            {/* Add Shared Expense Modal */}
            {modal === 'expense' && (

                <SharedExpenseModal
                    group={group}
                    currentUser={currentUser}
                    onClose={() => setModal(null)}
                    onSave={e => {
                        addSharedExpense({
                            ...e,
                            groupId: group.id
                        });

                        setModal(null);

                        toast('Shared expense added');
                    }}
                />

            )}


            {/* Confirmation Dialog */}
            {confirm && (

                <ConfirmDialog

                    title={
                        confirm.type === 'group'
                            ? 'Delete group?'
                            : 'Delete shared expense?'
                    }

                    message={
                        confirm.type === 'group'
                            ? 'This deletes the group and all its shared expenses.'
                            : 'This removes the shared expense from the group.'
                    }

                    onClose={() => setConfirm(null)}

                    onConfirm={() => {

                        if (confirm.type === 'group') {

                            deleteGroup(confirm.item.id);

                        } else {

                            deleteSharedExpense(confirm.item.id);

                        }

                        setConfirm(null);

                        toast('Deleted');

                    }}

                />

            )}

        </div>

    );

}


// Create New Group Modal
function GroupModal({
    currentUser,
    onClose,
    onSave
}) {

    const [name, setName] = useState('');

    const [members, setMembers] = useState('');


    return (

        <Modal
            title="New group"
            onClose={onClose}
        >

            <form
                className="space-y-4"
                onSubmit={e => {

                    e.preventDefault();

                    const names = members
                        .split(',')
                        .map(x => x.trim())
                        .filter(Boolean);

                    if (!name.trim() || !names.length) return;

                    onSave({

                        name: name.trim(),

                        members: [

                            {
                                id: currentUser.id,
                                name: currentUser.name
                            },

                            ...names.map(n => ({
                                id: crypto.randomUUID(),
                                name: n
                            }))

                        ]

                    });

                }}
            >

                <Field
                    label="Group name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Goa Trip"
                />

                <Field
                    label="Other members"
                    value={members}
                    onChange={e => setMembers(e.target.value)}
                    placeholder="Rahul, Priya"
                    hint="Separate names with commas. Add at least one other member."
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
                        Create group
                    </button>

                </div>

            </form>

        </Modal>

    );

}


// Add Member Modal
function MemberModal({
    onClose,
    onSave
}) {

    const [name, setName] = useState('');


    return (

        <Modal
            title="Add member"
            onClose={onClose}
        >

            <form
                onSubmit={e => {

                    e.preventDefault();

                    if (name.trim()) {
                        onSave(name.trim());
                    }

                }}
                className="space-y-4"
            >

                <Field
                    label="Member name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    autoFocus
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
                        Add member
                    </button>

                </div>

            </form>

        </Modal>

    );

}


// Add Shared Expense Modal
function SharedExpenseModal({
    group,
    currentUser,
    onClose,
    onSave
}) {

    const [description, setDescription] = useState('');

    const [amount, setAmount] = useState('');

    const [paidBy, setPaidBy] = useState(currentUser.id);

    const [split, setSplit] = useState('equal');

    const [participants, setParticipants] = useState(
        group.members.map(m => m.id)
    );

    const [shares, setShares] = useState({});


    const total = Number(amount || 0);

    const assigned = Object.values(shares).reduce(
        (s, v) => s + Number(v || 0),
        0
    );


    return (

        <Modal
            title="Add shared expense"
            onClose={onClose}
        >

            <form
                className="space-y-4"
                onSubmit={e => {

                    e.preventDefault();

                    if (
                        !(total > 0) ||
                        !description.trim() ||
                        !participants.length
                    ) {
                        return;
                    }

                    const shareObj = Object.fromEntries(
                        participants.map(id => [
                            id,
                            Number(shares[id] || 0)
                        ])
                    );

                    if (
                        split === 'custom' &&
                        Math.round(assigned * 100) !== Math.round(total * 100)
                    ) {
                        return;
                    }

                    onSave({

                        description: description.trim(),

                        amount: total,

                        paidBy,

                        splitType: split,

                        participantIds: participants,

                        shares: split === 'custom'
                            ? shareObj
                            : undefined,

                        date: today()

                    });

                }}
            >

                <Field
                    label="Description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Hotel"
                />


                <div className="grid gap-4 sm:grid-cols-2">

                    <Field
                        label="Amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="6000"
                    />

                    <SelectField
                        label="Paid by"
                        value={paidBy}
                        onChange={e => setPaidBy(e.target.value)}
                    >

                        {group.members.map(m => (

                            <option
                                key={m.id}
                                value={m.id}
                            >
                                {m.name}
                            </option>

                        ))}

                    </SelectField>

                </div>


                {/* Split Type Selection */}
                <Tabs
                    items={[
                        {
                            id: 'equal',
                            label: 'Split equally'
                        },
                        {
                            id: 'custom',
                            label: 'Custom amounts'
                        }
                    ]}
                    value={split}
                    onChange={setSplit}
                />


                {/* Participants and Custom Shares */}
                <div className="space-y-2">

                    {group.members.map(m => (

                        <label
                            key={m.id}
                            className="flex items-center justify-between rounded-lg border p-3 text-sm"
                        >

                            <span className="flex items-center gap-2">

                                <input
                                    type={split === 'equal' ? 'checkbox' : 'hidden'}
                                    checked={participants.includes(m.id)}
                                    onChange={e =>
                                        setParticipants(p =>
                                            e.target.checked
                                                ? [...p, m.id]
                                                : p.filter(id => id !== m.id)
                                        )
                                    }
                                />

                                {m.name}

                            </span>


                            {split === 'custom' && (

                                <input
                                    className="w-28"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={shares[m.id] || ''}
                                    onChange={e =>
                                        setShares(s => ({
                                            ...s,
                                            [m.id]: e.target.value
                                        }))
                                    }
                                />

                            )}

                        </label>

                    ))}


                    {/* Custom Split Validation */}
                    {split === 'custom' && (

                        <p
                            className={`text-xs ${
                                Math.round(assigned * 100) === Math.round(total * 100)
                                    ? 'text-good'
                                    : 'text-warn'
                            }`}
                        >

                            {Math.round(assigned * 100) === Math.round(total * 100)
                                ? 'Shares match the total'
                                : `${formatCurrency(
                                    Math.abs(total - assigned),
                                    currentUser.currency
                                )} still to assign`
                            }

                        </p>

                    )}

                </div>


                {/* Modal Buttons */}
                <div className="flex justify-end gap-2">

                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button className="btn btn-primary">
                        Save expense
                    </button>

                </div>

            </form>

        </Modal>

    );

}
