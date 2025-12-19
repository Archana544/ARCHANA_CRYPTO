import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyAenkjovaxxy_FM-IDi542XPTQDBEQa2iM",
  authDomain: "react-native-crypto-3b636.firebaseapp.com",
  projectId: "react-native-crypto-3b636",
  storageBucket: "react-native-crypto-3b636.firebasestorage.app",
  messagingSenderId: "224577991730",
  appId: "1:224577991730:web:b318ba605bc94e0e39782b"
};

// Initialize Firebase
 export const app = initializeApp(firebaseConfig);



export const db = getFirestore(app);