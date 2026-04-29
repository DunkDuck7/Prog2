import { useState, useEffect } from "react";
import "./RecipeCatalogue.css";
import { useNavigate } from "react-router";
import RecipeCard from "./recipecard/RecipeCard";

interface Recipe {
  id: number;
  name: string;
  time: number;
  cost: number;
  kcal: number;
  ingredients: string[];
  link: string;
}


function RecipeCatalogue() {
  const [ingredientInput, setIngredientInput] = useState("");
  const [myIngredients, setMyIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]); // New state for API data
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);


  const handleAddIngredient = () => {
    const ingredient = ingredientInput.trim().toLowerCase();
    if (ingredient && !myIngredients.includes(ingredient)) {
      setMyIngredients([...myIngredients, ingredient]);
      setIngredientInput("");
    }
  };

  // Trigger fetch whenever the ingredient list changes
  useEffect(() => {
    fetchRecommendations();
  }, [myIngredients]);

  // FETCH DATA FROM FLASK
  const fetchRecommendations = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: myIngredients })
      });
      const data = await response.json();
      setRecipes(data);
      console.log(recipes);
    } catch (err) {
      console.error("Failed to fetch recipes:", err);
    }
  };

  const handleRemoveIngredient = (ingredient: string) => {
    setMyIngredients(myIngredients.filter((item) => item !== ingredient));
  };

  return (
    <div className="recipe-catalogue">
      {/* Top Menu Section */}
      <div className="menu-wrapper">
        <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        {menuOpen && (
          <div className="side-dropdown">
            <button onClick={() => navigate("/dashboard")}>Dashboard</button>
            <button onClick={() => navigate("/finance")}>Finance</button>
            <button onClick={() => navigate("/login")}>Logout</button>
          </div>
        )}
      </div>
      <header className="catalogue-header">
        <h1>Recipe Catalogue</h1>
      </header>

      <div className="ingredients-input-section">
        <h2>What ingredients do you have?</h2>
        <div className="input-wrapper">
          <input
            type="text"
            placeholder="e.g. pasta, chicken"
            value={ingredientInput}
            onChange={(e) => setIngredientInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddIngredient()}
          />
          <button onClick={handleAddIngredient}>Add</button>
        </div>
        {myIngredients.length > 0 && (
          <div className="my-ingredients">
            <p>
              <strong>Your ingredients:</strong>
            </p>
            <div className="ingredients-tags">
              {myIngredients.map((ingredient) => (
                <div key={ingredient} className="ingredient-tag">
                  {ingredient}
                  <button
                    className="remove-btn"
                    onClick={() => handleRemoveIngredient(ingredient)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="recipes-grid">
        {/* Use 'recipes' state instead of SAMPLE_RECIPES */}
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.name} {...recipe} />
        ))}
      </div>
    </div>
  );
}

export default RecipeCatalogue;
