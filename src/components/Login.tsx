"use client";

import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import styles from "./Login.module.css";

export default function Login() {
  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in with Google:", error);
    }
  };

  return (
    <div className={styles.container}>
      <h1>Pedal Power Playground</h1>
      <p>Configure your power supply with pedals.</p>
      <button onClick={handleGoogleSignIn} className={styles.button}>
        Sign in with Google
      </button>
    </div>
  );
}
