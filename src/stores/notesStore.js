import { create } from 'zustand';
import { getData, saveData } from '../services/storage';

export const useNotesStore = create((set, get) => ({

    notes: getData('notes', []),

    addNote: (text) => {
        const notes = [
            {
                id: crypto.randomUUID(),
                text,
                createdAt: new Date().toISOString()
            },
            ...get().notes
        ];

        saveData('notes', notes);

        set({ notes });
    },

    deleteNote: (id) => {
        const notes = get().notes.filter(n => n.id !== id);

        saveData('notes', notes);

        set({ notes });
    }

}));