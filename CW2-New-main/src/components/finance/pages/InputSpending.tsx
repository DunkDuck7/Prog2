import { useState } from "react";
import Button from "../things/Buttons"
import placeholder from "../assets/placeholder.jpeg"
import { useNavigate } from "react-router";
function InputPage() {
    const [spending, setSpending] = useState("");
    const navi = useNavigate();

    function handleChange(e:React.ChangeEvent<HTMLInputElement>) {
        const inputValue = e.target.value
        const handleValue = inputValue.replace(/\D/g , "")
        setSpending(handleValue)
    }

    function sendBudget() {
        //throw budget to backend
    }

    const gotomain = () => {
        navi("/fmain")
    }

    return(
        <>
            <form>
                <label> Enter your budget:  
                    <input
                        type="text"
                        value={spending}
                        onChange={handleChange}
                        placeholder="Enter Spending"
                        inputMode="numeric"
                    >
                    </input>
                </label>
            </form>
            <div
                style={{
                    display: "flex",
                    alignContent: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    flexBasis: "auto"
                }}
            >
                <Button text="Confirm" imagesrc={placeholder} onClick={sendBudget}></Button>
                <Button text="Return" imagesrc={placeholder} onClick={gotomain}></Button>
            </div>
        </>
    )
}

export default InputPage