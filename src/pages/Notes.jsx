
import { useState } from 'react';

import {
    StickyNote,
    Trash2,
    Plus
} from 'lucide-react';

import {
    PageHeader,
    Panel,
    EmptyState,
    ConfirmDialog,
    Field
} from '../components/UI';

import { useNotesStore } from '../stores/notesStore';


export default function Notes() {

    const {
        notes,
        addNote,
        deleteNote
    } = useNotesStore();

    const [text, setText] = useState('');

    const [confirm, setConfirm] = useState(null);


    return (

        <div>

            <PageHeader
                title="Notes"
                description="Keep a lightweight local scratchpad for a budget idea, a trip plan, or a question to revisit."
            />


            <Panel title="Add a note">

                <form
                    className="flex flex-col gap-3 sm:flex-row"
                    onSubmit={e => {

                        e.preventDefault();

                        if (text.trim()) {

                            addNote(text.trim());

                            setText('');

                        }

                    }}
                >

                    <Field
                        label="New note"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Try a smaller lunch budget next month"
                    />

                    <button className="btn btn-primary sm:mt-7">

                        <Plus size={16} />

                        Add note

                    </button>

                </form>

            </Panel>


            <div className="mt-6">

                {!notes.length ? (

                    <EmptyState
                        icon={StickyNote}
                        title="Nothing here yet"
                        message="A small note can make the next money decision easier."
                    />

                ) : (

                    <div className="grid gap-4 md:grid-cols-2">

                        {notes.map(n => (

                            <article
                                className="rounded-card border bg-surface p-5"
                                key={n.id}
                            >

                                <div className="flex items-start justify-between gap-4">

                                    <p className="whitespace-pre-wrap text-sm leading-6">
                                        {n.text}
                                    </p>

                                    <button
                                        className="icon-btn text-danger"
                                        aria-label="Delete note"
                                        onClick={() => setConfirm(n)}
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                </div>

                                <p className="mt-4 text-xs text-muted">
                                    {new Date(n.createdAt).toLocaleDateString('en-IN')}
                                </p>

                            </article>

                        ))}

                    </div>

                )}

            </div>


            {confirm && (

                <ConfirmDialog

                    title="Delete note?"

                    message="This removes the note from this browser."

                    onClose={() => setConfirm(null)}

                    onConfirm={() => {

                        deleteNote(confirm.id);

                        setConfirm(null);

                    }}

                />

            )}

        </div>

    );
}
