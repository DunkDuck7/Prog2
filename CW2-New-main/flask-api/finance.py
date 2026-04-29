import sqlite3
from datetime import datetime, timedelta

def get_db_connection():
    conn = sqlite3.connect("database.db")
    conn.row_factory = sqlite3.Row
    return conn
    

#helper function thaty sums up all spendings of a specific month.
def get_month_total(month, user_id):
    conn = get_db_connection()
    result = conn.execute("""
        SELECT SUM(amount_spent) AS amount_spent, SUM(budget) AS budget
        FROM finance
        WHERE strftime('%Y-%m', logged_at) = ?
        AND user_id = ?
    """, (month, user_id)).fetchone()
    return result

#function for user to input their spendings
def UserInputSpendings(data): 
 
    user_id = (data.get('user_id', 1))
    budget = (data.get('amount', 0))
    amount_spent = (data.get('spending', 0))

    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT INTO finance (user_id, budget, amount_spent, logged_at)
            VALUES (?, ?, ?, datetime('now'))
        """, (user_id, budget, amount_spent))
        conn.commit()
        print("Finance logged") #input added to data base!
        return {"successful": True, "message": "Finance logged!"}
    except Exception as e:
        return {"successful": False, "message": str(e)}
    finally:
        conn.close()

#function to compare spendings this month with their budget set for that month
def compare_month(month, user_id):
    current_month = datetime.now().strftime("%Y-%m")

    current_total = get_month_total(current_month, user_id)
    selected_total = get_month_total(month, user_id)

    current_spent = current_total['amount_spent'] if current_total and current_total['amount_spent'] else 0
    selected_spent = selected_total['amount_spent'] if selected_total and selected_total['amount_spent'] else 0

    current_budget = current_total['budget'] if current_total and current_total['budget'] else 0
    selected_budget = selected_total['budget'] if selected_total and selected_total['budget'] else 0

    if selected_spent == 0:
        percent_change = 0
    else:
        percent_change = round(((current_spent - selected_spent) / selected_spent) * 100, 1)

    return {
        "current_month": {
            "month": current_month,
            "amount_spent": current_spent,
            "budget": current_budget,
        },
        "selected_month": {
            "month": month,
            "amount_spent": selected_spent,
            "budget": selected_budget,
        },
        "percent_change": percent_change,
    }
    

def get_user_progress(user_id):
    """Fetches goals and compares them to actual spending"""
    
    current_month = datetime.now().strftime("%Y-%m")

    current_total = get_month_total(current_month, user_id)

    if not current_total or current_total['budget'] is None:
        return {"budget": 0, "amount_spent": 0, "percent_spent": 0}
        
    # --- Budget Logic ---
    cBudget = current_total['budget']

    # --- Amount Spent Logic ---
    cSpent = current_total['amount_spent']

    percent = (cSpent / cBudget) * 100 if cBudget > 0 else 0
    return {
        "budget": cBudget,
        "amount_spent": cSpent,
        "percent_spent": round(percent, 1)
    }
