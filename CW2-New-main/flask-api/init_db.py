import sqlite3

meals = [
    {"name": "Lentil Soup", "time": 30, "cost": 1.00, "kcal": 350, "ingredients": ["lentils", "onion", "carrot"], "link": "https://www.goodto.com/food/recipe-collections/cheap-family-meals-33813"},
    {"name": "Spanish-style Tortilla", "time": 20, "cost": 1.50, "kcal": 400, "ingredients": ["eggs", "potato", "onion"], "link": "https://www.goodto.com/food/recipe-collections/cheap-family-meals-33813"},
    {"name": "Peanut Noodle Stir Fry", "time": 15, "cost": 1.50, "kcal": 500, "ingredients": ["noodles", "peanuts", "veg"], "link": "https://www.trimmedandtoned.com/30-cheap-healthy-meals-you-can-make-for-super-cheap/"},
    {"name": "Pasta Arrabiata", "time": 20, "cost": 1.00, "kcal": 500, "ingredients": ["pasta", "chilli", "tomato"], "link": "https://restless.co.uk/leisure-and-lifestyle/food-drink/recipes/meals-you-can-cook-for-under-three-pounds/"},
    {"name": "Beans on Toast", "time": 5, "cost": 0.80, "kcal": 400, "ingredients": ["beans", "bread"], "link": "https://mummakingmoney.com/2024/03/31/13-extremely-cheap-meals-for-uk-families/"},
    {"name": "Overnight Oats", "time": 5, "cost": 0.50, "kcal": 350, "ingredients": ["oats", "milk", "fruit"], "link": "https://life.studentbeans.com/post/26-quick-easy-vegan-vegetarian-student-meals"},
    {"name": "Mexican Burrito Bowl", "time": 15, "cost": 1.50, "kcal": 500, "ingredients": ["rice", "beans", "corn"], "link": "https://life.studentbeans.com/post/26-quick-easy-vegan-vegetarian-student-meals"},
    {"name": "Yoghurt with Frozen Berries", "time": 2, "cost": 0.60, "kcal": 180, "ingredients": ["yoghurt", "berries"], "link": "https://www.moneyhelper.org.uk/en/blog/everyday-money/cheap-healthy-meals-healthy-eating-on-a-budget"},
    {"name": "Lasagne", "time": 45, "cost": 2.00, "kcal": 600, "ingredients": ["pasta", "mince", "cheese"], "link": "https://www.moneyhelper.org.uk/en/blog/everyday-money/cheap-healthy-meals-healthy-eating-on-a-budget"},
    {"name": "Jacket Potato with Cheese", "time": 10, "cost": 1.50, "kcal": 550, "ingredients": ["potato", "cheese"], "link": "https://www.moneyhelper.org.uk/en/blog/everyday-money/cheap-healthy-meals-healthy-eating-on-a-budget"},
    {"name": "Hoisin Chicken Wraps", "time": 20, "cost": 2.20, "kcal": 480, "ingredients": ["chicken", "wraps", "hoisin"], "link": "https://www.gousto.co.uk/blog/healthy-meals-on-a-budget"},
    {"name": "Gochujang Pork Rice Bowl", "time": 20, "cost": 2.00, "kcal": 500, "ingredients": ["pork", "rice", "gochujang"], "link": "https://www.gousto.co.uk/blog/healthy-meals-on-a-budget"},
    {"name": "Thai Green Fish Curry", "time": 20, "cost": 2.20, "kcal": 430, "ingredients": ["fish", "rice", "curry paste"], "link": "https://www.therealmealdeal.com/50-cheap-meals-and-recipes-for-students/"},
    {"name": "Homemade Pizza", "time": 20, "cost": 1.50, "kcal": 550, "ingredients": ["flour", "cheese", "tomato"], "link": "https://www.therealmealdeal.com/50-cheap-meals-and-recipes-for-students/"}
]

conn = sqlite3.connect('database.db')
cur = conn.cursor()

cur.execute("DROP TABLE IF EXISTS recipe_ingredients;")
cur.execute("DROP TABLE IF EXISTS recipes;")
cur.execute("DROP TABLE IF EXISTS ingredients;")

cur.execute("""
CREATE TABLE ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);
""")

cur.execute("""
CREATE TABLE recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cost REAL,
    calories INTEGER,
    time TEXT,
    link TEXT
);
""")

cur.execute("""
CREATE TABLE recipe_ingredients (
    recipe_id INTEGER,
    ingredient_id INTEGER,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id),
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
);
""")

cur.execute('''
    CREATE TABLE IF NOT EXISTS refresh_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        token TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id)
    );
''')

cur.execute('''

    CREATE TABLE IF NOT EXISTS recipe_tracker (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        date TEXT,
        recipe_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (recipe_id) REFERENCES recipes (id)
);
''')

cur.execute('''
    CREATE TABLE IF NOT EXISTS weight_tracker (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        weight REAL,
        date TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
);
''')

cur.execute('''

    CREATE TABLE IF NOT EXISTS nutrition_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    calories INTEGER,
    protein INTEGER,
    logged_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user_stats (id));
''')

for meal in meals:
    cur.execute("""
        INSERT INTO recipes (name, cost, calories, time, link) 
        VALUES (?, ?, ?, ?, ?)""", 
        (meal['name'], meal['cost'], meal['kcal'], meal['time'], meal['link']))
    
    recipe_id = cur.lastrowid 
    
    for ing_name in meal['ingredients']:
        name_clean = ing_name.lower()
        cur.execute("INSERT OR IGNORE INTO ingredients (name) VALUES (?)", (name_clean,))
        cur.execute("SELECT id FROM ingredients WHERE name = ?", (name_clean,))
        ingredient_id = cur.fetchone()[0]
        cur.execute("INSERT INTO recipe_ingredients (recipe_id, ingredient_id) VALUES (?, ?)", 
                    (recipe_id, ingredient_id))

cur.execute("""
CREATE TABLE IF NOT EXISTS user_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    age INTEGER,
    weight REAL,
    height REAL,
    body_fat REAL,
    goal_calories REAL,
    goal_protein REAL,
    gender TEXT,
    goal_carbs REAL,
    goal_fat REAL,
    FOREIGN KEY (id) REFERENCES users (id)        
);
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS finance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    budget REAL NOT NULL,
    amount_spent REAL NOT NULL,
    logged_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user_stats (id)
);
""")

def get_db():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

conn.commit()
conn.close()
print("Database built and loaded successfully!")
