import { useState } from "react";
import Button from "../things/Buttons"
import placeholder from "../assets/placeholder.jpeg"
import { useNavigate } from "react-router";
function InputPage() {
    const [budget, setBudget] = useState("");
    const [spending, setSpending] = useState("");
    const navi = useNavigate();

    function handleBudgeChange(e:React.ChangeEvent<HTMLInputElement>) {
        const inputValue = e.target.value
        const handleValue = inputValue.replace(/\D/g , "")
        setBudget(handleValue)
    }

    function handleSpendingChange(e:React.ChangeEvent<HTMLInputElement>) {
        const inputValue = e.target.value
        const handleValue = inputValue.replace(/\D/g , "")
        setSpending(handleValue)
    }

    function sendBudget() {
        //throw budget to backend
    }

    function sendSpending() {
        //throw Spending to backend
    }

    const gotomain = () => {
        navi("/finance")
    }

    return(
        <>
            <div
                style={{
                    display: "flex",
                    alignContent: "center",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                }}
            >
                <form>
                    <label> Enter your budget:  
                        <input
                            style={{
                                width: "400px",
                                height: "30px"
                            }}
                            type="text"
                            value={budget}
                            onChange={handleBudgeChange}
                            placeholder="Enter Budget"
                            inputMode="numeric"
                        >   
                        </input>
                    </label> 
                </form> 
                <Button text="Confirm" imagesrc={placeholder} onClick={sendBudget}></Button>
            </div>
            <div
                style={{
                    display: "flex",
                    alignContent: "center",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                }}
            >
                <form>
                    <label> Enter your Spending
                        <input
                            style={{
                                width: "400px",
                                height: "30px"
                            }}
                            type="text"
                            value={spending}
                            onChange={handleSpendingChange}
                            placeholder="Enter Spending"
                            inputMode="numeric"
                        >
                        </input>
                    </label>
                </form>
                <Button text="Confirm" imagesrc={placeholder} onClick={sendSpending}></Button>
            </div>
            <div
                style={{
                    display: "flex",
                    alignContent: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    flexBasis: "auto"
                }}
            >      
                <Button text="Return" imagesrc={placeholder} onClick={gotomain}></Button>
            </div>
        </>
    )
}

export default InputPage