import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Test Connection
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "_test_", "connection"));
    console.log("Firebase connection established");
  } catch (error) {
    if (error instanceof Error && (error.message.includes("offline") || error.message.includes("permission-denied"))) {
      console.warn("Firestore connection check: Expected behavior during initial setup or if rules are strict.");
    }
  }
}

testConnection();
