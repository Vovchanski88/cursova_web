import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDpCkVy2A6Cn60DH2GVjJyeNffjW2PfyYA",
    authDomain: "job-portal-d78e3.firebaseapp.com",
    projectId: "job-portal-d78e3",
    storageBucket: "job-portal-d78e3.firebasestorage.app",
    messagingSenderId: "219423419791",
    appId: "1:219423419791:web:7173ca5ce6a428466eeffa",
    measurementId: "G-3PWW3DB7V1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider(); // Create Google provider

export { app, auth, db, googleProvider };
