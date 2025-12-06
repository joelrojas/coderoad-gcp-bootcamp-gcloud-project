import React, { useState } from 'react';

const NoteList = ({ notes, onDelete, onUpdate }) => {
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');

    if (!notes.length) {
        return <div className="text-center text-gray-500 mt-10">No notes found. Create one!</div>;
    }

    const handleEditStart = (note) => {
        setEditingId(note.id);
        setEditTitle(note.title);
        setEditDescription(note.description);
    };

    const handleEditSave = async (id) => {
        await onUpdate(id, { title: editTitle, description: editDescription });
        setEditingId(null);
    };

    const handleEditCancel = () => {
        setEditingId(null);
        setEditTitle('');
        setEditDescription('');
    };

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
                <div key={note.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow relative">
                    {editingId === note.id ? (
                        <div className="space-y-3">
                            <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Title"
                            />
                            <textarea
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Description"
                                rows="3"
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEditSave(note.id)}
                                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={handleEditCancel}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-3 py-1 rounded text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="absolute top-2 right-2 flex gap-2">
                                <button
                                    onClick={() => handleEditStart(note)}
                                    className="text-blue-500 hover:text-blue-700 font-bold text-xl"
                                    title="Edit note"
                                >
                                    ✎
                                </button>
                                <button
                                    onClick={() => onDelete(note.id)}
                                    className="text-red-500 hover:text-red-700 font-bold text-xl"
                                    title="Delete note"
                                >
                                    ×
                                </button>
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-gray-800 pr-16">{note.title}</h3>
                            <p className="text-gray-600 mb-4">{note.description}</p>
                            <div className="text-xs text-gray-400">
                                {note.createdAt ? new Date(note.createdAt).toLocaleString() : 'Just now'}
                            </div>
                        </>
                    )}
                </div>
            ))}
        </div>
    );
};

export default NoteList;
