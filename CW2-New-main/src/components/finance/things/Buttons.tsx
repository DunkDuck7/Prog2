import React from "react";

type ButtonProps = {
    text: string;
    imagesrc: string;
    imagealt?: string;
    onClick?: () => void;
    classname? : string;
    maxHeight? : number;
    maxWidth? : number;
};

const Button : React.FC<ButtonProps> = ({
    text,
    imagesrc,
    onClick,
    classname = "",
    imagealt = "button icon",
    maxWidth = 100,
    maxHeight = 100,
}) => {
    return(
        <button
            onClick={onClick}
            style={{
                display: "flex",
                maxWidth: maxWidth,
                maxHeight: maxHeight,
                flexDirection: "column",
                alignItems: "center",
                backgroundColor: "#01011d",
                borderColor: "lightgray",
                borderWidth: "4px",
                aspectRatio: "1/1",
                userSelect: "none",
            }}
        >
            <img
                src={imagesrc}
                alt={imagealt}
                style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    userSelect: "none",
                    cursor: "pointer",
                }}
            />
            <text
                style={{
                    userSelect: "none",
                    fontSize: "13px",
                    cursor: "pointer",
                }}
            >
                {text}  
            </text>
        </button>
    )
}

export default Button