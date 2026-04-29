import { useNavigate } from "react-router";
import ProgCircle from '../things/Progress_Circle'
import { useState, useEffect } from "react";


function Home() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState(false);
  const [inputBudget, setInputBudget] = useState("");
  const [inputSpending, setInputSpending] = useState("");
  const [compareData, setCompareData] = useState<any>(null);
  const [selectedMonth, setSelectedMonth] = useState("");

  // Generate last 12 months for dropdown
  const getMonthOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = 1; i <= 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('default', { month: 'long', year: 'numeric' });
      options.push({ value, label });
    }
    return options;
  };

  useEffect(() => {
    const userId = localStorage.getItem("user id") || "1";

    fetch(`http://127.0.0.1:5000/api/user/finance_report/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Data Not Found");
        return res.json();
      })
      .then((result) => {
        if (result.status === "success") {
          console.log("stats received:", result.data);
          setStats(result.data);
        } else {
          setError(true);
        }
      })
      .catch((err) => {
        console.error("Error fetching stats:", err);
        setError(true);
      });
  }, []);

  const handleCompare = () => {
    if (!selectedMonth) {
      alert("Please select a month to compare");
      return;
    }
    const userId = localStorage.getItem("user id") || "1";
    fetch(`http://127.0.0.1:5000/api/user/compare/${userId}/${selectedMonth}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success") {
          setCompareData(result.data);
        }
      })
      .catch((err) => console.error("Compare error:", err));
  };

  const handleAddIntake = async () => {
    const userId = localStorage.getItem("user id") || "1";

    if (!inputBudget && !inputSpending) {
      alert("Please enter budget or spending");
      return;
    }

    await fetch('http://127.0.0.1:5000/api/user/financeLog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: parseInt(userId),
        amount: parseFloat(inputBudget) || 0,
        spending: parseFloat(inputSpending) || 0
      })
    });

    setInputBudget("");
    setInputSpending("");
    window.location.reload();
  };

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
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>

      <div className="finance-container">
        <div className="menu-wrapper">
          <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          {menuOpen && (
            <div className="side-dropdown">
              <button onClick={() => navigate("/recipes")}>Recipes</button>
              <button onClick={() => navigate("/dashboard")}>Dashboard</button>
              <button onClick={() => navigate("/login")}>Logout</button>
            </div>
          )}
        </div>

        <h1>Finance</h1>
        <ProgCircle
          radius={100}
          input={`Spend £${stats.amount_spent} out of £${stats.budget}`}
          percentage={stats.budget > 0 ? Math.min((stats.amount_spent / stats.budget) * 100, 100) : 0}
        />
      </div>

      {/* Log Box */}
      <div style={{ display: "flex", justifyContent: "center", width: "100%", marginTop: "16px" }}>
        <div className="input-card" style={{ width: "500px" }}>
          <h3>Log Budget and Spending</h3>
          <div className="input-row-group">
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem" }}>Budget (£)</label>
            <input
              type="number"
              placeholder="e.g. 500"
              value={inputBudget}
              onChange={(e) => setInputBudget(e.target.value)}
              style={{ width: "60%", padding: "10px" }}
            />
          </div>
          <div className="input-row-group">
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem" }}>Amount Spent (£)</label>
            <input
              type="number"
              placeholder="e.g. 30"
              value={inputSpending}
              onChange={(e) => setInputSpending(e.target.value)}
              style={{ width: "60%", padding: "10px" }}
            />
          </div>
          <button className="add-btn" onClick={handleAddIntake} style={{ width: "30%", marginTop: "10px" }}>
            Add Entry
          </button>
        </div>
      </div>

      {/* Compare Section */}
      <div style={{ display: "flex", justifyContent: "center", width: "100%", marginTop: "32px", marginBottom: "32px" }}>
        <div className="input-card" style={{ width: "500px" }}>
          <h3>Compare with Past Month</h3>
          <div className="input-row-group">
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem" }}>Select Month</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ width: "70%", padding: "10px", borderRadius: "6px" }}
            >
              <option value="">-- Select a month --</option>
              {getMonthOptions().map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <button className="add-btn" onClick={handleCompare} style={{ width: "30%", marginTop: "10px" }}>
            Compare
          </button>

          {compareData && (
            <>
              {/* Two circles */}
              <div style={{ display: "flex", justifyContent: "space-around", marginTop: "24px", flexWrap: "wrap", gap: "16px" }}>
                <div style={{ textAlign: "center" }}>
                  <p style={{ marginBottom: "8px", fontSize: "0.9rem" }}>This Month</p>
                  <ProgCircle
                    radius={70}
                    input={`£${compareData.current_month.amount_spent} / £${compareData.current_month.budget}`}
                    percentage={
                      compareData.current_month.budget > 0
                        ? Math.min((compareData.current_month.amount_spent / compareData.current_month.budget) * 100, 100)
                        : 0
                    }
                  />
                </div>
                <div style={{ textAlign: "center" }}>
                  <p style={{ marginBottom: "8px", fontSize: "0.9rem" }}>{compareData.selected_month.month}</p>
                  <ProgCircle
                    radius={70}
                    input={`£${compareData.selected_month.amount_spent} / £${compareData.selected_month.budget}`}
                    percentage={
                      compareData.selected_month.budget > 0
                        ? Math.min((compareData.selected_month.amount_spent / compareData.selected_month.budget) * 100, 100)
                        : 0
                    }
                  />
                </div>
              </div>

              {/* Difference box */}
              <div style={{
                marginTop: "24px",
                padding: "16px",
                borderRadius: "8px",
                backgroundColor: compareData.percent_change > 0 ? "#3b0000" : "#003b00",
                textAlign: "center"
              }}>
                <p style={{ fontSize: "1.1rem", fontWeight: "bold" }}>
                  {compareData.percent_change > 0
                    ? `▲ Spent ${compareData.percent_change}% more than ${compareData.selected_month.month}`
                    : compareData.percent_change < 0
                    ? `▼ Spent ${Math.abs(compareData.percent_change)}% less than ${compareData.selected_month.month}`
                    : `No change compared to ${compareData.selected_month.month}`}
                </p>
                <p style={{ fontSize: "0.9rem", marginTop: "8px" }}>
                  This month: £{compareData.current_month.amount_spent} spent &nbsp;|&nbsp; {compareData.selected_month.month}: £{compareData.selected_month.amount_spent} spent
                </p>
              </div>
            </>
          )}
        </div>
      </div>

    </div>
  );
}

export default Home;
