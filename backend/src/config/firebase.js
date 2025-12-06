const admin = require('firebase-admin');

let db;

// Simple in-memory mock for Firestore
class MockFirestore {
    constructor() {
        this.data = { notes: [] };
        console.log('Using In-Memory Mock Database');
    }

    collection(name) {
        if (!this.data[name]) this.data[name] = [];
        return {
            orderBy: () => this.collection(name), // Ignore orderBy for mock
            get: async () => {
                return {
                    docs: this.data[name].map(item => ({
                        id: item.id,
                        data: () => item
                    }))
                };
            },
            add: async (item) => {
                const id = Date.now().toString();
                const newItem = { ...item, id };
                this.data[name].push(newItem);
                return { id };
            }
        };
    }
}

try {
    if (!admin.apps.length) {
        admin.initializeApp({
            credential: admin.credential.applicationDefault()
        });
    }
    db = admin.firestore();
    console.log('Firebase Admin initialized. Using Firestore.');
} catch (error) {
    console.warn('Failed to initialize Firebase Admin or connect to Firestore.');
    console.warn('Falling back to In-Memory Mock Database for local development.');
    db = new MockFirestore();
}

// Fallback if credentials are missing in environment
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.K_SERVICE) {
    console.warn('No GCP credentials found and not in Cloud Run. Using Mock DB.');
    db = new MockFirestore();
}

module.exports = { db };
