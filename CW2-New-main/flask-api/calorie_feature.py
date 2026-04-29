import sqlite3
from datetime import datetime

# Configuration Constants
ACTIVITY_FACTORS = {
    "Inactive": 1.2,
    "Lightly Active": 1.375,
    "Moderately Active": 1.55,
    "Very Active": 1.725,
    "Extremely Active": 1.9
}

TRAINING_PHASES = {
    "Cutting": -500,
    "Maintaining": 0,
    "Lean Bulk": 200,
    "Bulk": 300
}

def get_db_connection():
    # Connects to the database file in the same folder
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

def calculate_BMR(weight, height, age, gender, body_fat=None):
    # Validation
    if weight <= 0: raise ValueError("Weight must be positive")
    if not (50 <= height <= 280): raise ValueError("Height must be between 50 and 280cm")
    if not (12 <= age <= 110): raise ValueError("Age must be between 12 and 110")
    
    # Priority: Katch-McArdle (if body fat is known)
    if body_fat and 0 < body_fat <= 100:
        LBM = ((weight * (100 - body_fat)) / 100)
        return (370 + (21.6 * LBM))
    
    # Mifflin-St Jeor (General)
    if gender.lower() == "male":
        return (10 * weight) + (6.25 * height) - (5 * age) + 5
    else:
        return (10 * weight) + (6.25 * height) - (5 * age) - 161

def update_user_stats(data):
    """Handles calculating and saving goals to the DB"""
    user_id = data.get('id', 1) # Safer access
    
    bmr = calculate_BMR(
        weight=data['weight'],
        height=data['height'],
        age=data['age'],
        gender=data['gender'],
        body_fat=data.get('bfp')
    )
    
    # Activity factor and Goal mod are already numbers from our React form
    tdee = (bmr * data['activity']) + data['goal']
    
    # Macro Calculations
    protein = round((tdee * 0.3) / 4, 1)
    carbs = round((tdee * 0.4) / 4, 1)
    fat = round((tdee * 0.3) / 9, 1)
    
    conn = get_db_connection()
    conn.execute("""
        INSERT INTO user_stats (
            id, weight, height, age, gender, body_fat, 
            goal_calories, goal_protein, goal_carbs, goal_fat
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            weight = excluded.weight,
            height = excluded.height,
            age = excluded.age,
            gender = excluded.gender,
            body_fat = excluded.body_fat,
            goal_calories = excluded.goal_calories,
            goal_protein = excluded.goal_protein,
            goal_carbs = excluded.goal_carbs,
            goal_fat = excluded.goal_fat
    """, (
        user_id, data['weight'], data['height'], data['age'], 
        data['gender'], data.get('bfp'), 
        tdee, protein, carbs, fat
    ))
    conn.commit()
    conn.close()
    
    return {"status": "success"}


def get_user_progress(user_id):
    """Fetches goals and compares them to actual consumption"""
    conn = get_db_connection()
    
   # Fetch BOTH calorie and protein goals
    user = conn.execute("""
        SELECT goal_calories, goal_protein 
        FROM user_stats 
        WHERE id = ?
    """, (user_id,)).fetchone()

    # Fetch total calories AND protein consumed today
    consumed_row = conn.execute("""
        SELECT SUM(calories), SUM(protein) 
        FROM nutrition_log 
        WHERE user_id = ? AND date(logged_at) = date('now')
    """, (user_id,)).fetchone()

    conn.close()
    
    if not user:
        return None # User doesn't exist
        
    # --- Calorie Logic ---
    goal_cal = user['goal_calories']
    consumed_cal = consumed_row[0] if consumed_row[0] is not None else 0
    percent_cal = (consumed_cal / goal_cal) * 100 if goal_cal > 0 else 0
    remaining_cal = goal_cal - consumed_cal

    # --- Protein Logic ---
    goal_pro = user['goal_protein']
    consumed_pro = consumed_row[1] if consumed_row[1] is not None else 0
    percent_pro = (consumed_pro / goal_pro) * 100 if goal_pro > 0 else 0
    
    # Notification logic (keeping your existing calorie-based logic)
    notification = {"status": "normal", "message": "Keep Going!"}
    if remaining_cal > 500:
        notification = {"status": "warning", "message": "You are far off your goal! Try to eat more protein."}
    elif remaining_cal <= 0:
        notification = {"status": "success", "message": "Goal reached! Stay hydrated."}
    elif (consumed_cal - goal_cal) > 500:
        notification = {"status": "warning", "message": f"You are {round(consumed_cal - goal_cal)} kcal over your goal."}
        
    return {
        # Calories
        "goal": round(goal_cal, 0),
        "consumed": round(consumed_cal, 0),
        "percentage": round(percent_cal, 1),
        "remaining": round(max(0, remaining_cal), 1),
        "color": "green" if percent_cal <= 100 else "red",
        
        # Protein (The new data)
        "protein_goal": round(goal_pro, 0),
        "protein_consumed": round(consumed_pro, 1),
        "protein_percentage": round(percent_pro, 1),
        
        "notification": notification
    }

def log_daily_intake(data):
    """Saves calories and estimated protein to the nutrition_log table"""
    user_id = (data.get('user_id', 1))
    calories = (data.get('amount', 0))
    protein = (data.get('protein', 0))

    conn = get_db_connection()
    try:
        conn.execute("""
            INSERT INTO nutrition_log (user_id, calories, protein, logged_at)
            VALUES (?, ?, ?, datetime('now'))
        """, (user_id, calories, protein))
        conn.commit()
        return {"successful": True, "message": "Intake logged!"}
    except Exception as e:
        print(f"Database error: {e}")
        return {"successful": False, "message": str(e)}
    finally:
        conn.close()
