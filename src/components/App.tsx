"use client";

import { useState, useEffect } from "react";
import { signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider, db } from "../lib/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
import styles from "./App.module.css";

interface AppProps {
  user: any; // Replace with proper User type from firebase/auth
}

export default function App({ user }: AppProps) {
  const [configuration, setConfiguration] = useState({
    powerSupply: {
      name: "",
      outputs: [] as {
        voltage: number;
        current: number;
        pedals: {
          brand: string;
          model: string;
          color: string;
          voltage: number;
          current: number;
        }[];
      }[],
    },
    pedals: [] as string[],
  });
  const [showSelect, setShowSelect] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPedalModal, setShowPedalModal] = useState(false);
  const [selectedOutputIndex, setSelectedOutputIndex] = useState<number | null>(
    null
  );
  const [editingOutputIndex, setEditingOutputIndex] = useState<number | null>(
    null
  );
  const [editingPedalIndex, setEditingPedalIndex] = useState<number | null>(
    null
  );
  const [newOutput, setNewOutput] = useState({ voltage: 0, current: 0 });
  const [newPedal, setNewPedal] = useState({
    brand: "",
    model: "",
    color: "#000000",
    voltage: 0,
    current: 0,
  });

  useEffect(() => {
    if (user) {
      const loadConfiguration = async () => {
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.configuration) {
              const savedPowerSupply = data.configuration.powerSupply;
              setConfiguration({
                powerSupply:
                  typeof savedPowerSupply === "string"
                    ? { name: savedPowerSupply, outputs: [] }
                    : {
                        name: savedPowerSupply.name || "",
                        outputs: (savedPowerSupply.outputs || []).map(
                          (output: any) => ({
                            voltage: output.voltage || 0,
                            current: output.current || 0,
                            pedals: (output.pedals || []).map((pedal: any) => ({
                              brand: pedal.brand || pedal.name || "",
                              model: pedal.model || "",
                              color: pedal.color || "#000000",
                              voltage: pedal.voltage || 0,
                              current: pedal.current || 0,
                            })),
                          })
                        ),
                      },
                pedals: data.configuration.pedals || [],
              });
            }
          }
        } catch (error) {
          console.error("Error loading configuration:", error);
        }
      };
      loadConfiguration();
    } else {
      // Reset to default when logged out
      setConfiguration({
        powerSupply: { name: "", outputs: [] },
        pedals: [],
      });
    }
  }, [user]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in with Google:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleAddOutput = () => {
    if (newOutput.voltage > 0 && newOutput.current > 0) {
      if (editingOutputIndex !== null) {
        // Edit existing output
        const updatedOutputs = [...configuration.powerSupply.outputs];
        updatedOutputs[editingOutputIndex] = {
          ...newOutput,
          pedals: updatedOutputs[editingOutputIndex].pedals,
        };
        setConfiguration({
          ...configuration,
          powerSupply: {
            ...configuration.powerSupply,
            outputs: updatedOutputs,
          },
        });
        setEditingOutputIndex(null);
      } else {
        // Add new output
        setConfiguration({
          ...configuration,
          powerSupply: {
            ...configuration.powerSupply,
            outputs: [
              ...configuration.powerSupply.outputs,
              { ...newOutput, pedals: [] },
            ],
          },
        });
      }
      setNewOutput({ voltage: 0, current: 0 });
      setShowModal(false);
    } else {
      alert("Please enter valid voltage and current.");
    }
  };

  const handleAddPedal = () => {
    if (
      newPedal.brand &&
      newPedal.model &&
      newPedal.color &&
      newPedal.voltage > 0 &&
      newPedal.current > 0 &&
      selectedOutputIndex !== null
    ) {
      const updatedOutputs = [...configuration.powerSupply.outputs];
      if (editingPedalIndex !== null) {
        // Edit existing pedal
        updatedOutputs[selectedOutputIndex].pedals[editingPedalIndex] =
          newPedal;
      } else {
        // Add new pedal
        updatedOutputs[selectedOutputIndex].pedals.push(newPedal);
      }
      setConfiguration({
        ...configuration,
        powerSupply: {
          ...configuration.powerSupply,
          outputs: updatedOutputs,
        },
      });
      setNewPedal({
        brand: "",
        model: "",
        color: "#000000",
        voltage: 0,
        current: 0,
      });
      setShowPedalModal(false);
      setSelectedOutputIndex(null);
      setEditingPedalIndex(null);
    } else {
      alert("Please fill all fields with valid values.");
    }
  };

  const handleRemoveOutput = (index: number) => {
    const updatedOutputs = configuration.powerSupply.outputs.filter(
      (_, i) => i !== index
    );
    setConfiguration({
      ...configuration,
      powerSupply: {
        ...configuration.powerSupply,
        outputs: updatedOutputs,
      },
    });
  };

  const handleRemovePedal = (outputIndex: number, pedalIndex: number) => {
    const updatedOutputs = [...configuration.powerSupply.outputs];
    updatedOutputs[outputIndex].pedals = updatedOutputs[
      outputIndex
    ].pedals.filter((_, p) => p !== pedalIndex);
    setConfiguration({
      ...configuration,
      powerSupply: {
        ...configuration.powerSupply,
        outputs: updatedOutputs,
      },
    });
  };

  const handleSave = async () => {
    if (!user) {
      alert("Please sign in to save your configuration.");
      return;
    }
    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName,
          email: user.email,
          configuration: {
            powerSupply: configuration.powerSupply,
            pedals: configuration.pedals,
            timestamp: new Date(),
          },
        },
        { merge: true }
      ); // Merge to preserve other user fields if added later
      alert("Configuration saved successfully!");
      setShowSelect(false);
    } catch (error) {
      console.error("Error saving configuration:", error);
      alert("Failed to save configuration. Please try again.");
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Pedal Power Playground</h1>
        {user ? (
          <div className={styles.nav}>
            <span>Welcome, {user.displayName}!</span>
            <button onClick={handleSignOut} className={styles.button}>
              Sign Out
            </button>
          </div>
        ) : (
          <button onClick={handleGoogleSignIn} className={styles.button}>
            Sign In with Google
          </button>
        )}
      </header>
      <main className={styles.main}>
        <div className={styles.supplyContainer}>
          <h2>Configure Your Power Supply</h2>
          <div>
            <label>
              Power Supply Name:
              <input
                type="text"
                value={configuration.powerSupply.name}
                onChange={(e) =>
                  setConfiguration({
                    ...configuration,
                    powerSupply: {
                      ...configuration.powerSupply,
                      name: e.target.value,
                    },
                  })
                }
                placeholder="e.g., Boss PSA-120S"
              />
            </label>
            <div className={styles.outputs}>
              <h3>Outputs:</h3>
              {configuration.powerSupply.outputs.map((output, index) => {
                const totalPedalCurrent = output.pedals.reduce(
                  (sum, pedal) => sum + pedal.current,
                  0
                );
                const isUnderCapacity = totalPedalCurrent <= output.current;
                const difference = Math.abs(output.current - totalPedalCurrent);
                return (
                  <div key={index} className={styles.output}>
                    <div>
                      {output.voltage}V / {output.current}mA{" "}
                      <button
                        onClick={() => {
                          setEditingOutputIndex(index);
                          setNewOutput({
                            voltage: output.voltage,
                            current: output.current,
                          });
                          setShowModal(true);
                        }}
                        className={styles.editButton}
                      >
                        ✏️
                      </button>{" "}
                      <button
                        onClick={() => {
                          if (
                            window.confirm(
                              "Are you sure you want to delete this output and all its pedals?"
                            )
                          ) {
                            handleRemoveOutput(index);
                          }
                        }}
                        className={styles.deleteButton}
                      >
                        🗑️
                      </button>{" "}
                      {isUnderCapacity ? (
                        <span style={{ color: "green", marginLeft: "10px" }}>
                          ✓ {difference}mA left
                        </span>
                      ) : (
                        <span style={{ color: "red", marginLeft: "10px" }}>
                          ✗ {difference}mA over
                        </span>
                      )}
                    </div>
                    <div className={styles.pedals}>
                      {output.pedals.map((pedal, pIndex) => (
                        <div key={pIndex} className={styles.pedal}>
                          <span
                            style={{
                              backgroundColor: pedal.color,
                              display: "inline-block",
                              width: "10px",
                              height: "10px",
                              marginRight: "5px",
                              border: "1px solid #000",
                            }}
                          ></span>
                          {pedal.brand} {pedal.model} ({pedal.voltage}V,{" "}
                          {pedal.current}mA)
                          <button
                            onClick={() => {
                              setSelectedOutputIndex(index);
                              setEditingPedalIndex(pIndex);
                              setNewPedal(pedal);
                              setShowPedalModal(true);
                            }}
                            className={styles.editButton}
                          >
                            ✏️
                          </button>{" "}
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to delete this pedal?"
                                )
                              ) {
                                handleRemovePedal(index, pIndex);
                              }
                            }}
                            className={styles.deleteButton}
                          >
                            🗑️
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          setSelectedOutputIndex(index);
                          setShowPedalModal(true);
                        }}
                        className={styles.button}
                      >
                        Add Pedal
                      </button>
                    </div>
                  </div>
                );
              })}
              <button
                onClick={() => setShowModal(true)}
                className={styles.button}
              >
                Add Output
              </button>
            </div>
            <button
              onClick={handleSave}
              className={`${styles.button} ${styles.saveButton}`}
            >
              {user ? "Save Configuration" : "Sign In to Save"}
            </button>
          </div>
          {showModal && (
            <div className={styles.modal}>
              <div className={styles.modalContent}>
                <h3>
                  {editingOutputIndex !== null ? "Edit Output" : "Add Output"}
                </h3>
                <label>
                  Voltage (V):
                  <input
                    type="text"
                    value={newOutput.voltage}
                    onChange={(e) =>
                      setNewOutput({
                        ...newOutput,
                        voltage: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <label>
                  Current (mA):
                  <input
                    type="text"
                    value={newOutput.current}
                    onChange={(e) =>
                      setNewOutput({
                        ...newOutput,
                        current: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <button onClick={handleAddOutput} className={styles.button}>
                  {editingOutputIndex !== null ? "Update" : "Add"}
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className={styles.button}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {showPedalModal && (
            <div className={styles.modal}>
              <div className={styles.modalContent}>
                <h3>
                  {editingPedalIndex !== null ? "Edit Pedal" : "Add Pedal"}
                </h3>
                <label>
                  Brand:
                  <input
                    type="text"
                    value={newPedal.brand}
                    onChange={(e) =>
                      setNewPedal({ ...newPedal, brand: e.target.value })
                    }
                  />
                </label>
                <label>
                  Model:
                  <input
                    type="text"
                    value={newPedal.model}
                    onChange={(e) =>
                      setNewPedal({ ...newPedal, model: e.target.value })
                    }
                  />
                </label>

                <label>
                  Color:
                  <input
                    type="color"
                    value={newPedal.color}
                    onChange={(e) =>
                      setNewPedal({ ...newPedal, color: e.target.value })
                    }
                  />
                </label>
                <label>
                  Voltage (V):
                  <input
                    type="text"
                    value={newPedal.voltage}
                    onChange={(e) =>
                      setNewPedal({
                        ...newPedal,
                        voltage: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <label>
                  Current (mA):
                  <input
                    type="text"
                    value={newPedal.current}
                    onChange={(e) =>
                      setNewPedal({
                        ...newPedal,
                        current: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <button onClick={handleAddPedal} className={styles.button}>
                  {editingPedalIndex !== null ? "Update" : "Add"}
                </button>
                <button
                  onClick={() => {
                    setShowPedalModal(false);
                    setSelectedOutputIndex(null);
                  }}
                  className={styles.button}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
