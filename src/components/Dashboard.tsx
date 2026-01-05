"use client";

import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Pedal Power Playground</h1>
        <button onClick={handleSignOut} className={styles.button}>
          Sign Out
        </button>
      </header>
      <main>
        <p>Welcome! Here you can configure your power supply.</p>
        {/* TODO: Add configuration components */}
      </main>
    </div>
  );
}
