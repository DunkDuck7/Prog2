import { useNavigate } from "react-router";

export interface SideBarItems {
    name: string;
    icon?: string;
    onClick: () => void;
}

type SideBarProps = {
    items? : SideBarItems[];
}

const SideBar:React.FC<SideBarProps> = ({
}) => {
    const navi = useNavigate();
    const gotofmain = () => {
        navi("/finance")
    }
    const gotoRecipe = () => {
        navi("/recipes")
    }
    const items: SideBarItems[] = [
    {
      name: "Finance",
      onClick: gotofmain,
      icon: "Finance"
    },
    {
      name: "Recipe",
      onClick: gotoRecipe,
      icon: "Recipe"
    }
  ]

    return(
        <div
            style={{
                display: "flex",
            }}
        >
            <aside
                style={{
                    display: "flex",
                    flexDirection: "row",
                    backgroundColor: "#0c0c0cf8",
                    alignItems: "center",
                    justifyItems: "center",
                    width: "64px",
                    height: "100%",
                }}
            >
                {items.map((item) => 
                    <button
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyItems: "center",
                            backgroundColor: "#1f1d1d",
                            width: "100%",
                            gap: "10px",
                            padding: "12px 0",
                            flexBasis: 1
                        }}
                        key={item.name}
                        onClick={item.onClick}
                    >
                        {item.icon}
                    </button>
                )}
            </aside>
        </div>
    )
}

export default SideBar