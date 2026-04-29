import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import "./Dashboard.css";

export default function Dashboard() 
{
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [inputCalories, setInputCalories] = useState("");
  const [inputWeight, setInputWeight] = useState("");
  const [inputRange, setInputRange] = useState("");
  const [imageOpen, setImageOpen] = useState(false);
  const [imageName, setImageName] = useState("");
  const [inputProtein, setInputProtein] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [financeStats, setFinanceStats] = useState<any>(null);
  const [error, setError] = useState(false);


  useEffect(() => {
    const userId = localStorage.getItem("user id") || "1";

    fetch(`http://127.0.0.1:5000/api/user/progress/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Data Not Found");
        return res.json();
      })
      .then((result) => {
        if (result.status === "success") {
          setStats(result.data);
        } else {
          setError(true);
        }
      })
      .catch((err) => {
        console.error("Error fetching stats:", err);
        setError(true);
      });

    fetch(`http://127.0.0.1:5000/api/user/finance_report/${userId}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success") {
          setFinanceStats(result.data);
        }
      })
      .catch((err) => console.error("Error fetching finance:", err));
  }, []);

  const handleAddIntake = async () => {
    const userId = localStorage.getItem("user id") || "1";

    if (!inputCalories && !inputProtein) {
      alert("Please enter calories or protein");
      return;
    }

    await fetch('http://127.0.0.1:5000/api/user/caloriesLog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: userId, 
        amount: inputCalories || 0,
        protein: inputProtein || 0 
      })
    });

    setInputCalories("");
    setInputProtein("");
    window.location.reload();
  };


  const handleAddWeight = () => {
    const userId = localStorage.getItem("user_id");

    const output = {
      id: userId ? Number(userId) : 1,
      weight: inputWeight
    };

    const response = fetch('/api/user/weight_add', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(output)
    });

  }

  const handleChart = () => {
    setImageOpen(false);
    const userId = localStorage.getItem("user_id");

    const output = {
      id: userId ? Number(userId) : 1,
      range: inputRange
    }

    const response = fetch('/api/user/get_graph', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(output)
    }) .then (response => response.json())
    .then (result => {
      setImageName(result.filename)
      setImageOpen(result.successful)
    })

  }


  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error-card">
          <h1>Data Not Found</h1>
          <p>We couldn't find any stats for this user. Please ensure your profile is set up.</p>
          <button className="add-btn" onClick={() => navigate("/login")}>Go Back</button>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="loading">Loading live data...</div>;
  return (
    <div className="dashboard-container">
      <div className="menu-wrapper">
        <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        {menuOpen && (
          <div className="side-dropdown">
            <button onClick={() => navigate("/recipes")}>Recipes</button>
            <button onClick={() => navigate("/finance")}>Finance</button>
            <button onClick={() => navigate("/login")}>Logout</button>
          </div>
        )}
      </div>

      <h1>Dashboard Overview</h1>
      
      <div className={`notification-box ${stats.notification.status}`}>
        <h3>Daily Status</h3>
        <p>{stats.notification.message}</p>
      </div>
      <div className="input-card">
      <h3>Log Daily Intake</h3>
      <div className="input-row-group">
      <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem" }}>Calories (kcal)</label>
      <input
      type="number"
      placeholder="e.g. 500"
      value={inputCalories}
      onChange={(e) => setInputCalories(e.target.value)}
      style={{ width: "60%", padding: "10px" }}
      />
      </div>
      <div className="input-row-group">
      <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem" }}>Protein (g)</label>
      <input
      type="number"
      placeholder="e.g. 30"
      value={inputProtein}
      onChange={(e) => setInputProtein(e.target.value)}
      style={{ width: "60%", padding: "10px" }}
      />
      </div>
      <button className="add-btn" onClick={handleAddIntake} style={{ width: "30%", marginTop: "10px" }}>
      Add Entry
      </button>
      </div>
      <div className="input-card">
        <h3>Log Daily Weight</h3>
        <div className="input-row">
          <input 
            type="number" 
            placeholder="Enter weight..."
            value={inputWeight}
            onChange={(e) => setInputWeight(e.target.value)}
          />
          <button className="add-btn" onClick={handleAddWeight}>Add</button>
        </div>

      <div className="stats-stack">
        
        <div className="stat-card">
          <h3 className="stat-label">Calorie Tracking</h3>
          <p className="stat-value">{stats.consumed} / {stats.goal} kcal</p>
          <div className="progress-bg">
            <div 
              className="progress-fill" 
              style={{ width: `${Math.min(stats.percentage, 100)}%`, backgroundColor: stats.color }}
            ></div>
          </div>
          <p className="stat-subtitle">{stats.remaining} kcal left</p>
        </div>
        
        <div className="stat-card">
          <h3 className="stat-label">Protein Tracking</h3>
          <p className="stat-value">{stats.protein_consumed} / {stats.protein_goal} g</p>
          <div className="progress-bg">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${Math.min(stats.protein_percentage, 100)}%`, 
                backgroundColor: "#3498db"
              }}
            ></div>
          </div>
          <p className="stat-subtitle">
            {stats.protein_goal - stats.protein_consumed > 0 
              ? `${(stats.protein_goal - stats.protein_consumed).toFixed(1)}g left` 
              : "Goal reached!"}
          </p>
        </div>

        {/* 3. Budget Status Card - now live */}
        <div className="stat-card">
          <h3 className="stat-label">Budget Status</h3>
          {financeStats ? (
            <>
              <p className="stat-value">£{financeStats.amount_spent} / £{financeStats.budget}</p>
              <div className="progress-bg">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(financeStats.percent_spent, 100)}%`,
                    backgroundColor: financeStats.percent_spent > 90 ? "#e74c3c" : financeStats.percent_spent > 60 ? "#f39c12" : "#2ecc71"
                  }}
                ></div>
              </div>
              <p className="stat-subtitle">
                {financeStats.budget - financeStats.amount_spent > 0
                  ? `£${(financeStats.budget - financeStats.amount_spent).toFixed(2)} left`
                  : "Over budget!"}
              </p>
            </>
          ) : (
            <p className="stat-subtitle">No finance data</p>
          )}
        </div>
        
      </div>
      <div className ="input-card">
        <h3> Generate Chart </h3>
        <div className="input-row">
          <input
            type="number"
            placeholder="Enter days range"
            value={inputRange}
            onChange={(e) => setInputRange(e.target.value)}
          />
          <button className="add-btn" onClick={handleChart}>Generate</button>
        </div>
      </div>
      { imageOpen &&
        <div>
          <img src={imageName}/>
        </div>}
    </div>
    </div>
  );
}
