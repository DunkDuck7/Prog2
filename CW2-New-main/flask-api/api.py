import time
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS 
import MealRecommend
import calorie_feature
import finance
from init_db import get_db
from security import register_user, login_user, AuthError
import db_handler
import mpl


# Set Up
app = Flask(__name__)
CORS(app) 

@app.route('/api/time')
def get_current_time():
    return {'time': time.time()}

# Database 
def get_db_connection():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn



# --- MEAL ROUTES ---
@app.route("/api/recommend", methods=["POST"])
def recommend_route():
    data = request.get_json(force=True)
    ingredients = data.get('ingredients', [])
    
    # Call the logic from the other file
    results = MealRecommend.get_recommendations(ingredients)
    
    # Send it back to the web browser
    return jsonify(results)

# --- Calorie Tracker Routes ---
@app.route('/api/user/set_goal', methods=['POST'])
def set_goal():
    try:
        data = request.get_json(force=True)
        # Call function from calorie_feature.py
        results = calorie_feature.update_user_stats(data)
        return jsonify({"status": "success", "data": results}), 201
    except ValueError as e:
        return jsonify({"status": "error", "message": str(e)}), 400

@app.route('/api/user/progress/<int:user_id>', methods=['GET'])
def get_progress(user_id):
    # Call function from calorie_feature.py
    results = calorie_feature.get_user_progress(user_id)
    if not results:
        return jsonify({"status": "error", "message": "User Not Found"}), 404
    return jsonify({"status": "success", "data": results}), 200

@app.route('/api/user/recipe_add', methods=["POST"])
def add_recipe_api():
    data = request.get_json(force=True)
    db_handler.add_recipe(data['id'],data['recipeID'])
    return jsonify({"successful":True})

@app.route('/api/user/weight_add', methods=['POST'])
def add_weight_api():
    data = request.get_json(force=True)
    db_handler.add_weight(data['id'],float(data['weight']))
    return jsonify({"successful":True})

@app.route('/api/user/get_cals/<int:user_id>', methods=['GET'])
def get_cals(user_id):
    cals = db_handler.get_mod_days_calories(user_id, 0)
    return jsonify({"status": "success", "data": cals[1]})

@app.route('/api/user/get_graph', methods=["POST"])
def get_graph():
    data = request.get_json(force=True)
    filepath = mpl.weight_cals_graph(data['id'],int(data['range']))
    return jsonify({"successful":True, "filename":filepath})

@app.route('/api/user/finance_report/<int:user_id>', methods=['GET'])
def get_finance_report(user_id):
    # Call function from finance.py
    results = finance.get_user_progress(user_id)
    if not results:
        return jsonify({"status": "error", "message": "User Not Found"}), 404
    return jsonify({"status": "success", "data": results}), 200


@app.route('/api/user/caloriesLog', methods=["POST"])
def add_calories():
    data = request.get_json(force=True)
    
    try:
        data['user_id'] = int(data.get('user_id'))
        data['amount'] = int(data.get('amount'))
        data['protein'] = int(data.get('protein') or 0)

    except (ValueError, TypeError):
        return jsonify({"successful": False, "message": "Invalid numbers"}), 400
    result = calorie_feature.log_daily_intake(data)
    
    return jsonify(result)

@app.route('/api/user/financeLog', methods=["POST"])
def add_finance():
    data = request.get_json(force=True)
    
    try:
        data['user_id'] = int(data.get('user_id'))
        data['amount'] = int(data.get('amount') or 0)
        data['spending'] = int(data.get('spending') or 0)

    except (ValueError, TypeError):
        return jsonify({"successful": False, "message": "Invalid numbers"}), 400
    result = finance.UserInputSpendings(data)
    
    return jsonify(result)

@app.route('/api/user/compare/<int:user_id>/<string:month>', methods=['GET'])
def compare_months(user_id, month):
    results = finance.compare_month(month, user_id)
    return jsonify({"status": "success", "data": results}), 200


# Startup check

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(force=True)

    if not data.get("username") or not data.get("password"):
        response = jsonify({"successful": False, "message": "Username and password required"})
        return response

    try:
        db = get_db()
        user_dict = register_user(db, data["username"], data["password"])
        db.close()


        actual_id = user_dict["id"]
        return jsonify({"successful": True, "user_id": actual_id})
    except AuthError as e:
        return jsonify({"successful": False, "message": str(e)}), 401

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(force=True, silent=False)
    if not data or "username" not in data or "password" not in data:
        return jsonify({"successful": False, "message": "Username and password required"}), 400
    
    try:
        db = get_db()
        result = login_user(db, data["username"], data["password"])
        db.close()

        return jsonify({"successful": True, "access_token": result["access_token"], "refresh_token": result["refresh_token"], "user_id": result["user"]["id"]})
    except AuthError as e:
        return jsonify({"successful": False, "message": str(e)}), 401

if __name__ == '__main__':
    app.run(debug=True, port=5000)
