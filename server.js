const express = require('express');
const cors = require('cors');
const path = require('path');
const admin = require('firebase-admin');
const { initializeApp } = require('firebase/app');
const { getFirestore } = require('firebase/firestore');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Ініціалізація Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://job-portal-d78e3.firebaseio.com"
});

const firebaseConfig = {
    apiKey: "AIzaSyDpCkVy2A6Cn60DH2GVjJyeNffjW2PfyYA",
    authDomain: "job-portal-d78e3.firebaseapp.com",
    projectId: "job-portal-d78e3",
    storageBucket: "job-portal-d78e3.appspot.com",
    messagingSenderId: "219423419791",
    appId: "1:219423419791:web:7173ca5ce6a428466eeffa",
    measurementId: "G-3PWW3DB7V1"
};

// Ініціалізація Firebase Client
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// API Routes
app.use('/api/applications', require('./routes/applications'));

// Обробка React маршрутів
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});