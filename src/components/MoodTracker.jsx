import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import "./MoodTracker.css";



// --- StatCard component for Steps, Sleep, Water ---
function StatCard({ title, placeholder, buttonLabel, value, setValue, values, setValues, averageLabel }) {
  const handleAdd = () => {
    if (value === "" || isNaN(Number(value))) return;
    setValues([Number(value), ...values]);
    setValue("");
  };

  const average =
    values.length === 0
      ? 0
      : (values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(
          title.includes("Sleep") ? 1 : 0
        );

  return (
    <div className="stat-card">
      <h2>{title}</h2>
      <div style={{ display: "flex", marginBottom: "10px" }}>
        <input
          type="number"
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          style={{ flex: 1, marginRight: "12px" }}
        />
        <button type="button" onClick={handleAdd}>
          {buttonLabel}
        </button>
      </div>
      <div style={{ fontSize: "1.1em", marginTop: "8px" }}>
        {averageLabel}: {average}
      </div>
    </div>
  );
}

// --- Constants ---
const MOODS = [
  { label: "😊 Happy", value: "happy" },
  { label: "😔 Sad", value: "sad" },
  { label: "😡 Angry", value: "angry" },
  { label: "😰 Anxious", value: "anxious" },
  { label: "😴 Tired", value: "tired" },
  { label: "😃 Excited", value: "excited" },
];
const DIET_TYPES = ["Breakfast", "Lunch", "Snack", "Dinner", "Fruit"];
const CRITICAL_EVENTS = ["None", "Trauma", "Memory Lapse", "Accident"];

// --- Your EmailJS settings (replace with your actual keys) ---
const SERVICE_ID = "service_v2isyhw";
const TEMPLATE_ID = "template_y6rkg8q";
const PUBLIC_KEY = "JBW4Gba5asCYS6nk-";

// --- MoodTracker component ---
function MoodTracker({ summaryOnly }) {
  // Initialize EmailJS once
  useEffect(() => {
    emailjs.init(PUBLIC_KEY);
  }, []);

  // Load trusted contacts from localStorage
  const [trustedContacts, setTrustedContacts] = useState(() => {
    const saved = localStorage.getItem("trustedContacts");
    return saved ? JSON.parse(saved) : [];
  });

  const [sleep, setSleep] = useState("");
  const [sleepLogs, setSleepLogs] = useState([]);
  const [steps, setSteps] = useState("");
  const [stepLogs, setStepLogs] = useState([]);
  const [water, setWater] = useState("");
  const [waterLogs, setWaterLogs] = useState([]);

  // Load stat trackers from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("statTrackers");
    if (saved) {
      const s = JSON.parse(saved);
      setSleepLogs(s.sleepLogs || []);
      setStepLogs(s.stepLogs || []);
      setWaterLogs(s.waterLogs || []);
    }
  }, []);
  useEffect(() => {
    localStorage.setItem(
      "statTrackers",
      JSON.stringify({ sleepLogs, stepLogs, waterLogs })
    );
  }, [sleepLogs, stepLogs, waterLogs]);

  // Mood tracker states
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem("mindconnectEntries");
    return saved ? JSON.parse(saved) : [];
  });
  const [mood, setMood] = useState("");
  const [diet, setDiet] = useState([]);
  const [medTaken, setMedTaken] = useState(false);
  const [medications, setMedications] = useState([{ name: "", time: "" }]);
  const [routine, setRoutine] = useState("");
  const [criticalEvent, setCriticalEvent] = useState("");
  const [note, setNote] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("mindconnectEntries", JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (criticalEvent && criticalEvent !== "None") {
      navigate("/resources");
    }
  }, [criticalEvent, navigate]);

  const handleMoodClick = (label) => setMood(label);
  const handleDietChange = (type) =>
    setDiet((curr) =>
      curr.includes(type) ? curr.filter((item) => item !== type) : [...curr, type]
    );
  const handleMedicationChange = (idx, field, value) => {
    setMedications((meds) =>
      meds.map((med, i) => (i === idx ? { ...med, [field]: value } : med))
    );
  };
  const addMedicationField = () =>
    setMedications((meds) => [...meds, { name: "", time: "" }]);

  // Count sad & anxious moods in entries
  const countNegativeMood = (entries) =>
    entries.filter(
      (e) => e.mood === "😔 Sad" || e.mood === "😰 Anxious"
    ).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!mood) return;
    const newEntry = {
      date: new Date().toLocaleDateString(),
      mood,
      diet,
      medTaken,
      medications,
      routine,
      water: waterLogs[0] || 0,
      sleep: sleepLogs[0] || 0,
      steps: stepLogs[0] || 0,
      criticalEvent,
      note,
    };
    const updatedEntries = [newEntry, ...entries];

    setEntries(updatedEntries);
    setMood("");
    setDiet([]);
    setMedTaken(false);
    setMedications([{ name: "", time: "" }]);
    setRoutine("");
    setCriticalEvent("");
    setNote("");
    setSleepLogs([]);
    setStepLogs([]);
    setWaterLogs([]);

    // Trigger EmailJS alert if 'sad' or 'anxious' logged more than twice (3 or more)
    if (countNegativeMood(updatedEntries) >= 1 && trustedContacts.length > 0) {
      trustedContacts.forEach((contact) => {
        if (contact.email) {
          emailjs
            .send(SERVICE_ID, TEMPLATE_ID, {
              name: "Mind Connect Alert",
              time: new Date().toLocaleString(),
              message: `The user has logged a mood of: ${mood}`,
              to_name: contact.name,
              mood,
              note: note || "No additional note provided",
              to_email: contact.email,
            })
            .then(
              (result) => {
                console.log(`Alert email sent to ${contact.email}:`, result.text);
              },
              (error) => {
                console.error(`EmailJS error sending to ${contact.email}:`, error.text);
              }
            );
        }
      });
    }
  };

  // Utility
  const totalForField = (field) => {
    if (entries.length === 0) return 0;
    return entries.reduce((sum, entry) => sum + (Number(entry[field]) || 0), 0);
  };
  const averageForField = (field) => {
    if (entries.length === 0) return 0;
    return (totalForField(field) / entries.length).toFixed(
      field === "sleep" ? 1 : 0
    );
  };
  const printable = (field) => (Array.isArray(field) ? field.join(", ") : field || "N/A");

  if (summaryOnly) {
    const recent = entries.slice(0, 3);
    return (
      <div className="mood-summary">
        <h4>Recent Logs</h4>
        <ul>
          {recent.map((entry, idx) => (
            <li key={idx}>
              <strong>{entry.date}</strong> - Mood: {entry.mood}, Diet: {printable(entry.diet)}, Medications:{" "}
              {Array.isArray(entry.medications)
                ? entry.medications.map((m, i) =>
                    m.name ? (
                      <span key={i}>
                        {m.name} {m.time && `(reminder: ${m.time})`}{" "}
                      </span>
                    ) : null
                  )
                : "None"}
              , Water: {entry.water || "N/A"} glasses, Sleep: {entry.sleep || "N/A"} hr, Steps: {entry.steps || "N/A"}, Event:{" "}
              {entry.criticalEvent || "None"}
              {entry.note && (<> <em>{entry.note}</em></>)}
            </li>
          ))}
        </ul>
        <h4>Summary</h4>
        <p>Total Water Consumed: {totalForField("water")} glasses</p>
        <p>Average Water Intake: {averageForField("water")} glasses</p>
        <p>Total Sleep: {totalForField("sleep").toFixed(1)} hours</p>
        <p>Average Sleep: {averageForField("sleep")} hours</p>
        <p>Total Steps: {totalForField("steps")} steps</p>
        <p>Average Steps: {averageForField("steps")} steps</p>
      </div>
    );
  }

  return (
    <div className="main-content">
      <h2>Log Your Day</h2>
      <form className="mood-form" onSubmit={handleSubmit}>
        <label>Mood:</label>
        <div className="emoji-grid">
          {MOODS.map(({ label }) => (
            <button
              type="button"
              key={label}
              className={`emoji-btn${mood === label ? " active" : ""}`}
              onClick={() => handleMoodClick(label)}
            >
              {label}
            </button>
          ))}
        </div>

        <label>Diet:</label>
        <div className="checkbox-row">
          {DIET_TYPES.map((type) => (
            <label key={type} className="checkbox-label">
              <input
                type="checkbox"
                checked={diet.includes(type)}
                onChange={() => handleDietChange(type)}
              />{" "}
              {type}
            </label>
          ))}
        </div>

        <br />
        <br />

      <StatCard
        title="Step Count Tracker"
        placeholder="Enter steps today"
        buttonLabel="Add Steps"
        value={steps}
        setValue={setSteps}
        values={stepLogs}
        setValues={setStepLogs}
        averageLabel="Average daily steps"
      />
      <StatCard
        title="Sleep Tracker"
        placeholder="Enter hours slept"
        buttonLabel="Add Sleep"
        value={sleep}
        setValue={setSleep}
        values={sleepLogs}
        setValues={setSleepLogs}
        averageLabel="Average hours slept"
      />
      <StatCard
        title="Water Tracker"
        placeholder="Enter glasses drank"
        buttonLabel="Add Water"
        value={water}
        setValue={setWater}
        values={waterLogs}
        setValues={setWaterLogs}
        averageLabel="Average water intake"
      />


        <label>
          Medication taken today?
          <input
            type="checkbox"
            checked={medTaken}
            onChange={(e) => setMedTaken(e.target.checked)}
          />
        </label>
        {medTaken && (
          <>
            <label>
              Enter tablet name(s) 
              {medications.map((med, idx) => (
                <div key={idx} className="med-row">
                  <input
                    type="text"
                    placeholder="Tablet name"
                    value={med.name}
                    onChange={(e) =>
                      handleMedicationChange(idx, "name", e.target.value)
                    }
                    style={{ marginRight: "10px", width: "45%" }}
                  />
                  
                </div>
              ))}
              <button
                type="button"
                style={{ marginTop: "8px", background: "#e7f8f2" }}
                onClick={addMedicationField}
              >
                Add another tablet
              </button>
            </label>
          </>
        )}

        <label>
          Routine & Habits:
          <input
            type="text"
            value={routine}
            placeholder="Activities, walk, yoga, meditation, etc."
            onChange={(e) => setRoutine(e.target.value)}
          />
        </label>

        <label>
          Critical event (if any):
          <select value={criticalEvent} onChange={(e) => setCriticalEvent(e.target.value)}>
            {CRITICAL_EVENTS.map((ev) => (
              <option key={ev} value={ev}>
                {ev}
              </option>
            ))}
          </select>
        </label>
        <label>
          Note (optional):
          <input
            type="text"
            value={note}
            placeholder="Additional comments"
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <button type="submit">Add Entry</button>
      </form>

      <h3>All Logs</h3>
      <ul className="mood-history">
        {entries.length === 0 && <li>No entries yet.</li>}
        {entries.map((entry, idx) => (
          <li key={idx}>
            <strong>{entry.date}</strong> - Mood: {entry.mood}, Diet: {printable(entry.diet)}, Medications:{" "}
            {Array.isArray(entry.medications)
              ? entry.medications.map((m, i) =>
                  m.name ? (
                    <span key={i}>
                      {m.name} {m.time && `(reminder: ${m.time})`}{" "}
                    </span>
                  ) : null
                )
              : "None"}
            , Water: {entry.water || "N/A"} glasses, Sleep: {entry.sleep || "N/A"} hr, Steps: {entry.steps || "N/A"}, Event:{" "}
            {entry.criticalEvent || "None"}
            {entry.note && (<> <em>{entry.note}</em></>)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MoodTracker;
