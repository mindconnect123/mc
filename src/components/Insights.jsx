import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Insights.css'; 

// --- Constants (Copied from MoodTracker) ---
const MOODS = [
  { label: "😊 Happy", value: "happy", color: "#4CAF50" },
  { label: "😔 Sad", value: "sad", color: "#FFC107" },
  { label: "😡 Angry", value: "angry", color: "#F44336" },
  { label: "😰 Anxious", value: "anxious", color: "#2196F3" },
  { label: "😴 Tired", value: "tired", color: "#607D8B" },
  { label: "😃 Excited", value: "excited", color: "#FF9800" },
];
const DIET_TYPES = ["Breakfast", "Lunch", "Snack", "Dinner", "Fruit"];
const RELATIONSHIP_VALUE_MAP = {
  "verybad": 1, "bad": 2, "avg": 3, "good": 4, "verygood": 5
};
const RELATIONSHIP_COLORS = {
  "verybad": "#F44336", "bad": "#FF9800", "avg": "#607D8B", "good": "#4CAF50", "verygood": "#2196F3"
};
const RELATIONSHIP_TYPES = [
  "partner", "parents", "friends", "workplace", "neighbours"
];
const COLOR_PALETTE = ["#2196F3", "#4CAF50", "#FFC107", "#F44336", "#9C27B0", "#00BCD4"];

// --- Data Fetching and Processing Hook ---
const useInsightsData = () => {
  const [moodEntries, setMoodEntries] = useState([]);
  const [relationshipCheckins, setRelationshipCheckins] = useState([]);

  useEffect(() => {
    const savedMoods = localStorage.getItem("mindconnectEntries");
    const savedRelationships = localStorage.getItem("relationshipCheckins");

    if (savedMoods) {
      setMoodEntries(JSON.parse(savedMoods));
    }
    if (savedRelationships) {
      setRelationshipCheckins(JSON.parse(savedRelationships));
    }
  }, []);

  const processedData = useMemo(() => {
    // --- 1. Mood Frequency Data (Pie Chart) ---
    const moodCounts = moodEntries.reduce((acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      return acc;
    }, {});
    const moodFrequencyData = MOODS.map(m => ({
      name: m.label,
      value: moodCounts[m.label] || 0,
      color: m.color
    })).filter(d => d.value > 0);

    // --- 2. Lifestyle Trend Data (Line Charts) ---
    const reversedEntries = [...moodEntries].reverse();
    const lifestyleTrendData = reversedEntries.map(entry => {
      const relationshipEntry = relationshipCheckins.find(
        (checkin) => checkin.date === entry.date
      );
      let avgRelationshipScore = 0;
      let ratedCount = 0;
      if (relationshipEntry && relationshipEntry.ratings) {
        RELATIONSHIP_TYPES.forEach(type => {
          const ratingValue = relationshipEntry.ratings[type]?.rating;
          if (ratingValue && RELATIONSHIP_VALUE_MAP[ratingValue]) {
            avgRelationshipScore += RELATIONSHIP_VALUE_MAP[ratingValue];
            ratedCount++;
          }
        });
      }
      const dailyScore = ratedCount > 0 ? (avgRelationshipScore / ratedCount) : null;

      return {
        date: entry.date,
        water: Number(entry.water) || 0,
        sleep: Number(entry.sleep) || 0,
        steps: Number(entry.steps) || 0,
        avgRelationship: dailyScore,
      };
    });

    // --- 3. Relationship Average Data (Bar Chart) ---
    const relationshipScores = relationshipCheckins.reduce((acc, checkin) => {
      RELATIONSHIP_TYPES.forEach(type => {
        const ratingValue = checkin.ratings[type]?.rating;
        if (ratingValue && RELATIONSHIP_VALUE_MAP[ratingValue]) {
          acc[type] = acc[type] || { sum: 0, count: 0 };
          acc[type].sum += RELATIONSHIP_VALUE_MAP[ratingValue];
          acc[type].count += 1;
        }
      });
      return acc;
    }, {});

    const relationshipAverageData = RELATIONSHIP_TYPES.map(type => {
      const { sum = 0, count = 0 } = relationshipScores[type] || {};
      return {
        name: type.charAt(0).toUpperCase() + type.slice(1),
        average: count > 0 ? (sum / count).toFixed(2) : 0,
        count: count
      };
    }).filter(d => d.count > 0);

    // --- 4. Diet/Habit Data (Bar Chart) ---
    const dietCounts = moodEntries.reduce((acc, entry) => {
      // FIX APPLIED HERE: Validate that entry.diet is an array 
      if (Array.isArray(entry.diet)) { 
        entry.diet.forEach(dietType => {
          acc[dietType] = (acc[dietType] || 0) + 1;
        });
      }
      return acc;
    }, {});

    const dietFrequencyData = DIET_TYPES.map(type => ({
        name: type,
        count: dietCounts[type] || 0
    })).filter(d => d.count > 0);


    return { 
        moodFrequencyData, 
        lifestyleTrendData, 
        relationshipAverageData, 
        dietFrequencyData, 
        totalMoodLogs: moodEntries.length,
        // ✅ CRITICAL FIX: Return the count of relationship checkins
        totalRelationshipLogs: relationshipCheckins.length 
    };

  }, [moodEntries, relationshipCheckins]); 

  return processedData;
};

// --- Main Insights Component ---
const InsightsComponent = () => {
  const {
    moodFrequencyData,
    lifestyleTrendData,
    relationshipAverageData,
    dietFrequencyData,
    totalMoodLogs,
    // ✅ CRITICAL FIX: Destructure the new variable here
    totalRelationshipLogs 
  } = useInsightsData();

  // Use the new totalRelationshipLogs variable here
  const isDataAvailable = totalMoodLogs > 0 || totalRelationshipLogs > 0;

  // Custom Tooltip for Pie Chart
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip">
          <p className="label" style={{ color: data.color }}>{data.name}</p>
          <p className="intro">Count: {data.value} ({((data.value / totalMoodLogs) * 100).toFixed(1)}%)</p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Lifestyle Line Chart (to show all metrics on one date)
  const CustomLineTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">Date: <b>{label}</b></p>
          {payload.map((p) => (
            <p key={p.name} style={{ color: p.color }}>
              {p.name}: <b>{p.value !== null ? p.value : 'N/A'}</b> {p.name === 'Sleep' ? 'hrs' : p.name === 'Water' ? 'glasses' : p.name === 'Relationship Score' ? '/5' : ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };


  if (!isDataAvailable) {
    return (
      <div className="insights-container" style={{ textAlign: 'center', padding: '40px' }}>
        <h2>📊 Mind/Body Insights</h2>
        <p>No log data found in Local Storage. Please log some entries in the Mood Tracker and Relationship Check-in components first!</p>
      </div>
    );
  }

  return (
    <div className="insights-container">
      <h2 style={{ textAlign: 'center' }}>📊 Mind/Body Insights Dashboard</h2>
      {/* ✅ CRITICAL FIX: Use the totalRelationshipLogs count here */}
      <p className="summary-text">Analyzing **{totalMoodLogs}** Mood/Lifestyle entries and **{totalRelationshipLogs}** Relationship Check-ins.</p>

      <div className="insights-grid">
        
        {/* Mood Frequency Chart */}
        <div className="insights-card">
          <h3>Mood Frequency</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={moodFrequencyData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {moodFrequencyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Relationship Average Rating Chart */}
        <div className="insights-card">
          <h3>Average Relationship Rating (Scale: 1-5)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={relationshipAverageData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
              <Tooltip />
              <Bar dataKey="average" name="Avg Rating" fill={RELATIONSHIP_COLORS.verygood}>
                {relationshipAverageData.map((entry, index) => (
                   // Color the bar based on the average value
                   <Cell key={`bar-cell-${index}`} fill={
                    entry.average >= 4.0 ? RELATIONSHIP_COLORS.verygood : 
                    entry.average >= 3.0 ? RELATIONSHIP_COLORS.good : 
                    entry.average >= 2.0 ? RELATIONSHIP_COLORS.avg : 
                    RELATIONSHIP_COLORS.bad
                  } />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Diet Frequency Chart */}
        <div className="insights-card insights-full">
            <h3>Diet Item Frequency</h3>
            <ResponsiveContainer width="100%" height={250}>
                <BarChart
                    data={dietFrequencyData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="Times Logged" fill="#9C27B0" />
                </BarChart>
            </ResponsiveContainer>
        </div>

        {/* Lifestyle Trends Chart */}
        <div className="insights-card insights-full">
          <h3>Lifestyle & Relationship Trends Over Time</h3>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart
              data={lifestyleTrendData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" orientation="left" stroke="#2196F3" />
              <YAxis yAxisId="right" orientation="right" stroke="#F44336" />
              <Tooltip content={<CustomLineTooltip />} />
              <Legend />

              <Line yAxisId="left" type="monotone" dataKey="sleep" name="Sleep" stroke="#2196F3" dot={false} />
              <Line yAxisId="left" type="monotone" dataKey="steps" name="Steps" stroke="#4CAF50" dot={false} />
              <Line yAxisId="left" type="monotone" dataKey="water" name="Water" stroke="#00BCD4" dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="avgRelationship" name="Relationship Score" stroke="#F44336" dot={false} />

            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
};

export default InsightsComponent;