
import { useState } from 'react';
import {
    Download,
    RefreshCw,
    User,
    ShieldCheck,
    Trash2
} from 'lucide-react';

import {
    PageHeader,
    Panel,
    Field,
    SelectField,
    Tabs,
    ConfirmDialog
} from '../components/UI';

import {
    useAuth,
    useBudgets,
    useExpenses,
    useGroups,
    useTheme,
    useToast
} from '../context/AppContext';

import useExchangeRates from '../hooks/useExchangeRates';

import {
    formatCurrency,
    today
} from '../utils/format';


export default function Profile() {

    const {
        currentUser,
        users,
        updateUser,
        changePassword,
        deleteAccount
    } = useAuth();

    const {
        expenses,
        setExpenses,
        loadDemo: loadExpenses
    } = useExpenses();

    const {
        budgets,
        setBudgets,
        loadDemo: loadBudgets
    } = useBudgets();

    const {
        groups,
        setGroups,
        sharedExpenses,
        setSharedExpenses,
        loadDemo: loadGroups
    } = useGroups();

    const { theme, setTheme } = useTheme();

    const { toast } = useToast();

    const rates = useExchangeRates();

    const [profile, setProfile] = useState({
        name: currentUser.name,
        email: currentUser.email,
        income: currentUser.monthlyIncome || ''
    });

    const [password, setPassword] = useState({
        current: '',
        next: '',
        confirm: ''
    });

    const [confirm, setConfirm] = useState(null);

    const initials = currentUser.name
        .split(' ')
        .map(x => x[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();


    // Save profile details
    const saveProfile = e => {

        e.preventDefault();

        if (
            users.some(
                u =>
                    u.id !== currentUser.id &&
                    u.email.toLowerCase() === profile.email.toLowerCase()
            )
        ) {
            toast('That email is used by another account', 'error');
            return;
        }

        updateUser({
            name: profile.name.trim(),
            email: profile.email.trim(),
            monthlyIncome: Number(profile.income) || 0
        });

        toast('Profile updated');
    };


    // Export expenses as CSV
    const exportCsv = () => {

        if (!expenses.length) return;

        const blob = new Blob(
            [
                `\ufeffDate,Title,Merchant,Category,Amount,Payment Method\n${expenses
                    .map(e =>
                        [
                            e.date,
                            e.title,
                            e.merchant,
                            e.category,
                            e.amount,
                            e.paymentMethod
                        ]
                            .map(v =>
                                `"${String(v ?? '').replaceAll('"', '""')}"`
                            )
                            .join(',')
                    )
                    .join('\n')}`
            ],
            {
                type: 'text/csv'
            }
        );

        const a = document.createElement('a');

        a.href = URL.createObjectURL(blob);

        a.download = `spendsmart-expenses-${today()}.csv`;

        a.click();

        localStorage.setItem(
            `spendsmart_${currentUser.id}:activity`,
            JSON.stringify({
                exported: true
            })
        );

        toast('Expenses exported');
    };


    // Download full backup
    const backup = () => {

        const blob = new Blob(
            [
                JSON.stringify(
                    {
                        exportedAt: new Date().toISOString(),
                        user: {
                            ...currentUser,
                            password: undefined
                        },
                        expenses,
                        budgets,
                        groups,
                        sharedExpenses
                    },
                    null,
                    2
                )
            ],
            {
                type: 'application/json'
            }
        );

        const a = document.createElement('a');

        a.href = URL.createObjectURL(blob);

        a.download = `spendsmart-backup-${today()}.json`;

        a.click();

        toast('Backup downloaded');
    };


    return (
        <div>

            <PageHeader
                title="Profile"
                description="Control how SpendSmart looks, formats numbers, and keeps your local data."
            />

            <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">

                {/* Your Profile */}
                <Panel
                    title="Your profile"
                    description="Your account is local-only demo auth."
                >

                    <div className="mb-6 flex items-center gap-4">

                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-xl font-bold text-brand-text">
                            {initials}
                        </div>

                        <div>
                            <p className="font-semibold">
                                {currentUser.name}
                            </p>

                            <p className="text-sm text-muted">
                                {currentUser.email}
                            </p>
                        </div>

                    </div>

                    <form
                        className="space-y-4"
                        onSubmit={saveProfile}
                    >

                        <Field
                            label="Full name"
                            value={profile.name}
                            onChange={e =>
                                setProfile({
                                    ...profile,
                                    name: e.target.value
                                })
                            }
                        />

                        <Field
                            label="Email"
                            type="email"
                            value={profile.email}
                            onChange={e =>
                                setProfile({
                                    ...profile,
                                    email: e.target.value
                                })
                            }
                        />

                        <Field
                            label="Monthly income"
                            type="number"
                            min="0"
                            value={profile.income}
                            onChange={e =>
                                setProfile({
                                    ...profile,
                                    income: e.target.value
                                })
                            }
                            hint="Optional. Used only for the simple savings-rate score."
                        />

                        <button className="btn btn-primary">
                            Save profile
                        </button>

                    </form>

                </Panel>


                <div className="space-y-6">

                    {/* Preferences */}
                    <Panel title="Preferences">

                        <div className="space-y-5">

                            <SelectField
                                label="Currency"
                                value={currentUser.currency}
                                onChange={e => {
                                    updateUser({
                                        currency: e.target.value
                                    });

                                    toast('Currency preference updated');
                                }}
                            >
                                <option>INR</option>
                                <option>USD</option>
                                <option>EUR</option>
                                <option>GBP</option>
                            </SelectField>

                            <p className="-mt-3 text-xs text-muted">
                                This changes how amounts are displayed.
                                It does not convert them.
                            </p>

                            <div>

                                <p className="mb-2 text-sm font-medium">
                                    Theme
                                </p>

                                <Tabs
                                    items={[
                                        {
                                            id: 'dark',
                                            label: 'Dark'
                                        },
                                        {
                                            id: 'light',
                                            label: 'Light'
                                        }
                                    ]}
                                    value={theme}
                                    onChange={setTheme}
                                />

                            </div>

                        </div>

                    </Panel>


                    {/* Exchange Rates */}
                    <Panel
                        title="Exchange rates"
                        description="For information only."
                    >

                        <div className="flex items-center justify-between">

                            <p className="text-sm text-muted">
                                INR reference rates
                            </p>

                            <button
                                className="btn btn-ghost"
                                onClick={rates.refresh}
                            >
                                <RefreshCw
                                    size={15}
                                    className={
                                        rates.status === 'loading'
                                            ? 'animate-spin'
                                            : ''
                                    }
                                />

                                Refresh
                            </button>

                        </div>

                        {rates.error && (
                            <p className="mt-3 rounded-lg bg-danger-soft p-3 text-sm text-danger">

                                {rates.error}

                                <button
                                    className="ml-2 underline"
                                    onClick={rates.refresh}
                                >
                                    Retry
                                </button>

                            </p>
                        )}

                        {rates.data && (

                            <div className="mt-4 space-y-2">

                                {Object.entries(rates.data.rates).map(
                                    ([currency, rate]) => (

                                        <p
                                            key={currency}
                                            className="text-sm"
                                        >
                                            1 {currency} = ₹
                                            {(1 / rate).toFixed(2)}
                                        </p>

                                    )
                                )}

                                <p className="pt-2 text-xs text-muted">
                                    Rates dated {rates.data.date}.
                                    European Central Bank reference rates
                                    via Frankfurter, updated once per working day.
                                </p>

                            </div>

                        )}

                    </Panel>

                </div>

            </div>


            {/* Change Password */}
            <Panel
                className="mt-6"
                title="Change password"
            >

                <form
                    className="grid gap-4 md:grid-cols-3"
                    onSubmit={e => {

                        e.preventDefault();

                        if (
                            password.next.length < 6 ||
                            password.next !== password.confirm ||
                            !changePassword(
                                password.current,
                                password.next
                            )
                        ) {
                            toast(
                                'Check your current password and new password',
                                'error'
                            );

                            return;
                        }

                        setPassword({
                            current: '',
                            next: '',
                            confirm: ''
                        });

                        toast('Password changed');
                    }}
                >

                    <Field
                        label="Current password"
                        type="password"
                        value={password.current}
                        onChange={e =>
                            setPassword({
                                ...password,
                                current: e.target.value
                            })
                        }
                    />

                    <Field
                        label="New password"
                        type="password"
                        value={password.next}
                        onChange={e =>
                            setPassword({
                                ...password,
                                next: e.target.value
                            })
                        }
                    />

                    <Field
                        label="Confirm password"
                        type="password"
                        value={password.confirm}
                        onChange={e =>
                            setPassword({
                                ...password,
                                confirm: e.target.value
                            })
                        }
                    />

                    <div className="md:col-span-3">

                        <button className="btn btn-primary">
                            Change password
                        </button>

                    </div>

                </form>

                <p className="mt-4 text-xs text-muted">
                    Demo-only auth: passwords are stored unhashed in this browser.
                    Do not reuse a real password.
                </p>

            </Panel>


            {/* Your Data */}
            <Panel
                className="mt-6"
                title="Your data"
                description="Everything lives only in this browser."
            >

                <div className="flex flex-wrap gap-2">

                    <button
                        className="btn btn-ghost"
                        disabled={!expenses.length}
                        onClick={exportCsv}
                    >
                        <Download size={16} />
                        Export expenses
                    </button>

                    <button
                        className="btn btn-ghost"
                        onClick={backup}
                    >
                        Full backup
                    </button>

                    <button
                        className="btn btn-ghost"
                        onClick={() => setConfirm({
                            type: 'demo'
                        })}
                    >
                        Load demo data
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={() => setConfirm({
                            type: 'data'
                        })}
                    >
                        <Trash2 size={16} />
                        Delete my data
                    </button>

                </div>

            </Panel>


            {/* Logout and Delete Account */}
            <div className="mt-6 flex flex-wrap gap-2">

                <button
                    className="btn btn-ghost"
                    onClick={() => {
                        localStorage.removeItem('spendsmart_session');
                        window.location.href = '/auth';
                    }}
                >
                    Log out
                </button>

                <button
                    className="btn btn-danger"
                    onClick={() => setConfirm({
                        type: 'account'
                    })}
                >
                    Delete account
                </button>

            </div>


            {/* Confirmation Dialog */}
            {confirm && (

                <ConfirmDialog

                    title={
                        confirm.type === 'account'
                            ? 'Delete account?'
                            : confirm.type === 'data'
                                ? 'Delete your data?'
                                : 'Load demo data?'
                    }

                    message={
                        confirm.type === 'account'
                            ? 'This removes your account and all local data.'
                            : confirm.type === 'data'
                                ? 'This clears expenses, budgets, groups and shared expenses but keeps your account.'
                                : 'This replaces your expenses, budgets and groups with the demo set.'
                    }

                    confirmLabel={
                        confirm.type === 'demo'
                            ? 'Load demo'
                            : 'Delete'
                    }

                    onClose={() => setConfirm(null)}

                    onConfirm={() => {

                        if (confirm.type === 'account') {

                            deleteAccount();

                            window.location.href = '/auth';

                        } else if (confirm.type === 'data') {

                            setExpenses([]);
                            setBudgets([]);
                            setGroups([]);
                            setSharedExpenses([]);

                            setConfirm(null);

                            toast('Your data was deleted');

                        } else {

                            loadExpenses();
                            loadBudgets();
                            loadGroups();

                            setConfirm(null);

                            toast('Demo data loaded');

                        }

                    }}

                />

            )}

        </div>
    );
}
