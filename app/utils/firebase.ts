import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCXAHbqC5EMJ9iBzsB3QIPthz3K_U1ybW4",
  authDomain: "ai-fitness-trainer-e13a2.firebaseapp.com",
  projectId: "ai-fitness-trainer-e13a2",
  storageBucket: "ai-fitness-trainer-e13a2.firebasestorage.app",
  messagingSenderId: "738872267893",
  appId: "1:738872267893:web:b304c67555ecd1bef1d43c",
  measurementId: "G-R9SML766S2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence for React Native
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

// Initialize Storage
const storage = getStorage(app);

export { auth, db, storage };
export default app;
