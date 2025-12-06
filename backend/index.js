const functions = require('@google-cloud/functions-framework');
const admin = require('firebase-admin');

// Initialize Firebase Admin
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault()
    });
}

const db = admin.firestore();

// Main API handler
functions.http('api', async (req, res) => {
    // Enable CORS
    res.set('Access-Control-Allow-Origin', '*');

    if (req.method === 'OPTIONS') {
        res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
        res.set('Access-Control-Allow-Headers', 'Content-Type');
        res.status(204).send('');
        return;
    }

    const path = req.path;
    const method = req.method;

    try {
        // Health check
        if (path === '/' && method === 'GET') {
            return res.send('NoteX API is running');
        }

        // GET all notes
        if (path === '/notes' && method === 'GET') {
            const notesSnapshot = await db.collection('notes').orderBy('createdAt', 'desc').get();
            const notes = notesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate()
            }));
            return res.json(notes);
        }

        // POST new note
        if (path === '/notes' && method === 'POST') {
            const { title, description } = req.body;

            if (!title) {
                return res.status(400).json({ error: 'Title is required' });
            }

            const newNote = {
                title,
                description: description || '',
                createdAt: new Date()
            };

            const docRef = await db.collection('notes').add(newNote);
            return res.status(201).json({ id: docRef.id, ...newNote });
        }

        // PUT/DELETE note by ID
        const noteIdMatch = path.match(/^\/notes\/([^\/]+)$/);
        if (noteIdMatch) {
            const id = noteIdMatch[1];

            if (method === 'PUT') {
                const { title, description } = req.body;

                if (!title) {
                    return res.status(400).json({ error: 'Title is required' });
                }

                const updateData = {
                    title,
                    description: description || '',
                };

                await db.collection('notes').doc(id).update(updateData);
                return res.status(200).json({ id, ...updateData });
            }

            if (method === 'DELETE') {
                await db.collection('notes').doc(id).delete();
                return res.status(200).json({ message: 'Note deleted successfully' });
            }
        }

        // Route not found
        res.status(404).json({ error: 'Not found' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
