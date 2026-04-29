interface RecipeCardProps {
  id: number;
  name: string;
  cost: number;
  ingredients: string[];
  link: string;
  time: number;
  kcal: number;
}

function RecipeCard({
  id,
  name,
  cost,
  ingredients,
  link,
  time,
  kcal,
}: RecipeCardProps) {

  const handleAddRecipe = () => {
    const userId = localStorage.getItem("user_id");

    const output = {
      id: userId ? Number(userId) : 1,
      recipeID: id
    };

    const response = fetch('/api/user/recipe_add', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(output)
    });
  };

  return (
    <div className="recipe-card">
      <h3>{name}</h3>
      <p className="cost">£{cost.toFixed(2)}</p>
      <div className="recipe-meta">
        <span className="time">{time}min</span>
        <span className="kcal">{kcal}kcal</span>
      </div>
      <p className="ingredients">
        <strong>Ingredients:</strong> {ingredients.join(", ")}
      </p>
      <a href={link} target="_blank" rel="noopener noreferrer">
        <button>View Recipe</button>
      </a>
      <button onClick={handleAddRecipe}> + </button>
    </div>
  );
}

export default RecipeCard;
