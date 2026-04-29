const checkPercentage = (progress?: number) => {
  if (progress === undefined || progress === null || Number.isNaN(progress)) {
    return 0;
  }
  return progress;
};

// type textProps = {
//     input : string
// };

// const Text : React.FC<textProps> = ({
//     input,
// }) => {
//     return(
//         <text
//         x="50%"
//         y="50%"
//         dominantBaseline="middle"
//         textAnchor="middle"
//         fontSize={24}
//         fill="black"
//         >
//             {input}%
//         </text>
//     )
// };

type ProgCircleProps = {
    radius: number;
    percentage? : number;
    input? : string;
    onClick?: () => void;
}

const ProgCircle : React.FC<ProgCircleProps> = ({
    radius, percentage, onClick, input = "None"
}) => {
    const size = radius * 3
    const pg = checkPercentage(percentage)
    const sw = radius/4
    const cir = 2*Math.PI*radius
    const offset = cir - (pg/100)*cir
    return(
        <svg width={size} height={size}>
            <g transform={`rotate(-90 ${size/2} ${size/2})`}>
                <circle //Base circle
                    cx={size/2}
                    cy={size/2}
                    r={radius}
                    stroke="lightgray"
                    strokeWidth={sw}
                    fill="lightgray"
                />
                <circle //Progress circle
                    cx={size/2}
                    cy={size/2}
                    r={radius}
                    stroke="blue"
                    strokeWidth={sw}
                    strokeDasharray={cir}
                    strokeDashoffset={offset}
                    fill="transparent"
                />
            </g>
                <circle
                    cx={size/2}
                    cy={size/2}
                    r={radius}
                    fill="lightgray"
                    style={{cursor: "pointer"}}
                    onClick={onClick}
                />
                <text
                x="50%"
                y="50%"
                dominantBaseline="middle"
                textAnchor="middle"
                fontSize={24}
                fill="black"
                onClick={onClick}
                style={{
                    cursor: "pointer",
                    userSelect: "none"
                }}
                >
                    <tspan x="50%" dy="0">
                        {pg.toFixed(1)}%
                    </tspan>
                    <tspan x="50%" dy="1.7em" fontSize={12}>
                        {input}
                    </tspan>
                </text>
        </svg>
    )
}

export default ProgCircle


