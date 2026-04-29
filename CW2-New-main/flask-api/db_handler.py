import sqlite3
import datetime

def add_recipe(userID, recipeID):
    conn = sqlite3.connect('database.db')
    curr = conn.cursor()

    curr.execute('''
        INSERT INTO recipe_tracker (user_id, date, recipe_id)
        VALUES (?, ?, ?)
        ''',(userID, datetime.datetime.today(), recipeID))

    conn.commit()
    conn.close()

def add_weight(userID, weight):
    conn = sqlite3.connect('database.db')
    curr = conn.cursor()

    curr.execute('''
        INSERT INTO weight_tracker (user_id, date, weight)
        VALUES (?, ?, ?)
        ''',(userID, datetime.datetime.today(), weight))

    conn.commit()
    conn.close()


def get_mod_days_calories(user_id, day_mod):
    calories = 0
    date = ""
    conn = sqlite3.connect('database.db')
    curr = conn.cursor()

    curr.execute('''
        SELECT date('now','%s day'), recipes.calories FROM recipes JOIN recipe_tracker ON (recipes.id = recipe_tracker.recipe_id) WHERE date(recipe_tracker.date) = date('now','%s day') AND recipe_tracker.user_id = %s
    ''' % (str(day_mod), str(day_mod), str(user_id)))

    rows = curr.fetchall()
    conn.close()

    for row in rows:
        date = row[0]
        calories += row[1]

    return(date,calories)


def get_week_calories(user_id):
    return get_range_calories(user_id,7)

def get_range_calories(user_id, range_in):
    vals = []
    for i in range(0,-range_in,-1):
        x = get_mod_days_calories(user_id, i)
        if x[1] != 0:
            vals.append(x)
    return [list (t) for t in zip(*vals)]


def get_mod_days_weight(user_id, day_mod):
    weight = 0
    date = ""
    conn = sqlite3.connect('database.db')
    curr = conn.cursor()

    curr.execute('''
        SELECT date('now','%s day'), weight FROM weight_tracker WHERE date(date) = date('now', '%s day') AND user_id = %s
    ''' % (str(day_mod), str(day_mod), str(user_id)))

    rows = curr.fetchall()
    conn.close()

    for row in rows:
        date = row[0]
        if row[1] > weight:
            weight = row[1]
    return (date, weight)

def get_range_weight(user_id, range_in):
    vals = []
    for i in range(0, -range_in, -1):
        x = get_mod_days_weight(user_id, i)
        if x[1] != 0:
            vals.append(x)
    return [list (t) for t in zip(*vals)]
