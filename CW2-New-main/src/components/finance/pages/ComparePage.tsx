import { useNavigate } from "react-router";
import ProgCircle from "../things/Progress_Circle";
import Button from "../things/Buttons";
import placeholder from "../assets/placeholder.jpeg";
import SideBar from "../../sidebar/sidebar";

function thisPage() {
    const navi = useNavigate();

    const gotofmain = () => {
        navi("/finance")
    }

    function getData() {//grabs data from backend
        let data = [137,400,150,400]//Spending now, budget now, Spending last month, budget last month
        return data
    }

    function calculate(thisMonth:number, lastMonth:number) {
        let digit = 2
        let output = (((thisMonth-lastMonth)/lastMonth)*100)
        if(output == 0){
            return("no change in spending")
        }
        else if(output > 0){
            return(`an increase of ${output.toFixed(digit)}%`)
        }
        else{
            return(`a decrease of ${-output.toFixed(digit)}%`)
        }
    }
    let data = getData()
    let x1 = data[0]
    let y1 = data[1]
    let x2 = data[2]
    let y2 = data[3]
    let Text = `${x1} spent this month, ${x2} spent last month, there is ${calculate(x1,x2)}`
    return(
        <>
            <div
                style={{
                    display: "flex",
                    flexDirection: "row",
                    aspectRatio: "1/1",
                    justifyContent: "center",
                    alignContent: "center",
                    gap: "16px",
                    maxHeight: 300
                }}
            >
                <div
                    style={{
                        display: "flex",
                        flexBasis: "1"
                    }}
                >
                    <ProgCircle radius={100} input={`Spend £${x1} out of £${y1}`} percentage={(x1/y1)*100}></ProgCircle>
                </div>
                <div
                    style={{
                        display: "flex",
                        flexBasis: "1"
                    }}
                >
                    <ProgCircle radius={100} input={`Spend £${x2} out of £${y2}`} percentage={(x2/y2)*100}></ProgCircle>
                </div>
            </div>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                }}
            >
                {Text}
            </div>
            <div>
                <Button text="Back" imagesrc={placeholder} onClick={gotofmain}></Button>
            </div>
            <SideBar></SideBar>
        </>
    )
}

export default thisPage