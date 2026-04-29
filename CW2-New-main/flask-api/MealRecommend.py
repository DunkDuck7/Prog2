import sqlite3

def get_db_connection():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

def get_recommendations(selected_ingredients):
    # Getting the list of ingredients from React
    
    conn = get_db_connection()
    # This SQL joins your 3 tables to get a full list of recipes and their ingredients
    query = """
        SELECT r.*, GROUP_CONCAT(i.name) as ing_list 
        FROM recipes r
        JOIN recipe_ingredients ri ON r.id = ri.recipe_id
        JOIN ingredients i ON ri.ingredient_id = i.id
        GROUP BY r.id
    """
    rows = conn.execute(query).fetchall()
    conn.close()

    results = []
    for row in rows:
        recipe_ings = row['ing_list'].split(',')
        
        # Check if user's ingredients are in the recipe
        # If no ingredients selected, show everything
        if not selected_ingredients:
            match = True
        else:
            match = any(ing.lower() in recipe_ings for ing in selected_ingredients)
        
        if match:
            results.append({
                "id":   row['id'],
                "name": row['name'],
                "cost": row['cost'],
                "kcal": row['calories'], # Matches your 'RecipeCard' prop
                "time": row['time'],     # Matches your 'RecipeCard' prop
                "ingredients": recipe_ings,
                "link": row['link']
            })
            
    return results
