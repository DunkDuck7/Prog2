import { Form, redirect } from "react-router";

export default function Startup() {

  
	return (
		<div className="startup-form">
			<strong> Enter your personal data </strong>
			<Form method="post" action="/startup">
				<label>
					<span> Your age: </span>
					<input type="age" name="age" required />
				</label>
				<label>
					<span> Your weight: </span>
					<input type="weight" name="weight" required />
					<select name="weight-units">
						<option value="kg"> kg </option>
						<option value="lbs"> lbs </option>
					</select>
				</label>
				<label>
					<span> Your height: </span>
					<input type="height" name="height" required />
					<select name="height-units">
						<option value="imperial"> ft'inch"</option>
						<option value="metric"> cm </option>
					</select>
				</label>
				<label>
					<span> Your estimated body fat percentage: </span>
					<input type="bfp" name="bfp" required />
				</label>
				<label>
					<span> Your gender: </span>
					<select name="gender">
						<option value="M"> Male </option>
						<option value="F"> Female </option>
						<option value="M"> Neither/Other </option>
					</select>
				</label>
				<label>
					<span> How active are you?: </span>
					<select name="activity">
						<option value="1.2"> Inactive </option>
						<option value="1.375"> Lightly Active </option>
						<option value="1.55"> Moderately Active </option>
						<option value="1.725"> Very Active </option>
						<option value="1.9"> Extremely Active </option>
					</select>
				</label>
				<label>
					<span> What are your calorie goals?: </span>
					<select name="goal">
						<option value="-500"> Cut </option>
						<option value="0"> Maintaining </option>
						<option value="200"> Lean Bulk </option>
						<option value="300"> Heavy Bulk </option>
					</select>
				</label>
				<button> Complete </button>
			</Form>
		</div>
	)
}

export const startupAction = async ({ request }: any) => {
  const data = await request.formData();
  
  // Get the ID we saved during Signup
  const userId = localStorage.getItem("user_id");

  const output = {
    id: userId ? Number(userId) : 1, // Fallback to 1 if not found
    age: Number(data.get("age")),
    weight: Number(data.get("weight")),
    height: Number(data.get("height")),
    bfp: Number(data.get("bfp")),
    gender: data.get("gender"),
    activity: Number(data.get("activity")), // Convert factors to numbers
    goal: Number(data.get("goal"))          // Convert goal mod to number
  };

  const response = await fetch('http://127.0.0.1:5000/api/user/set_goal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(output)
  });

  if (response.ok) {
    return redirect("/dashboard");// Send user to the dashboard after they finish
  }
  
  return { error: "Failed to save data" };
};



