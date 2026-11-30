import "./MonopolyBoard.css";

type SpaceType = "corner" | "property" | "railroad" | "utility" | "tax" | "chance" | "community";
interface BoardSpace {
  name: string;
  type: SpaceType;
  color?: string;
  price?: number;
}

const spaces: BoardSpace[] = [
  { name: "GO", type: "corner" },
  { name: "Mediterranean Avenue", type: "property", color: "#8b5a3c", price: 60 },
  { name: "Community Chest", type: "community" },
  { name: "Baltic Avenue", type: "property", color: "#8b5a3c", price: 60 },
  { name: "Income Tax", type: "tax" },
  { name: "Reading Railroad", type: "railroad", price: 200 },
  { name: "Oriental Avenue", type: "property", color: "#8ec8df", price: 100 },
  { name: "Chance", type: "chance" },
  { name: "Vermont Avenue", type: "property", color: "#8ec8df", price: 100 },
  { name: "Connecticut Avenue", type: "property", color: "#8ec8df", price: 120 },
  { name: "Jail / Just Visiting", type: "corner" },
  { name: "St. Charles Place", type: "property", color: "#c66a9a", price: 140 },
  { name: "Electric Company", type: "utility", price: 150 },
  { name: "States Avenue", type: "property", color: "#c66a9a", price: 140 },
  { name: "Virginia Avenue", type: "property", color: "#c66a9a", price: 160 },
  { name: "Pennsylvania Railroad", type: "railroad", price: 200 },
  { name: "St. James Place", type: "property", color: "#e58a42", price: 180 },
  { name: "Community Chest", type: "community" },
  { name: "Tennessee Avenue", type: "property", color: "#e58a42", price: 180 },
  { name: "New York Avenue", type: "property", color: "#e58a42", price: 200 },
  { name: "Free Parking", type: "corner" },
  { name: "Kentucky Avenue", type: "property", color: "#d94b4b", price: 220 },
  { name: "Chance", type: "chance" },
  { name: "Indiana Avenue", type: "property", color: "#d94b4b", price: 220 },
  { name: "Illinois Avenue", type: "property", color: "#d94b4b", price: 240 },
  { name: "B. & O. Railroad", type: "railroad", price: 200 },
  { name: "Atlantic Avenue", type: "property", color: "#e7bd4e", price: 260 },
  { name: "Ventnor Avenue", type: "property", color: "#e7bd4e", price: 260 },
  { name: "Water Works", type: "utility", price: 150 },
  { name: "Marvin Gardens", type: "property", color: "#e7bd4e", price: 280 },
  { name: "Go To Jail", type: "corner" },
  { name: "Pacific Avenue", type: "property", color: "#55a879", price: 300 },
  { name: "North Carolina Avenue", type: "property", color: "#55a879", price: 300 },
  { name: "Community Chest", type: "community" },
  { name: "Pennsylvania Avenue", type: "property", color: "#55a879", price: 320 },
  { name: "Short Line", type: "railroad", price: 200 },
  { name: "Chance", type: "chance" },
  { name: "Park Place", type: "property", color: "#4b83c4", price: 350 },
  { name: "Luxury Tax", type: "tax" },
  { name: "Boardwalk", type: "property", color: "#4b83c4", price: 400 },
];

function getPosition(index: number) {
  if (index <= 10) return { gridRow: 11, gridColumn: 11 - index, side: "bottom" };
  if (index <= 19) return { gridRow: 21 - index, gridColumn: 1, side: "left" };
  if (index <= 30) return { gridRow: 1, gridColumn: index - 19, side: "top" };
  return { gridRow: index - 29, gridColumn: 11, side: "right" };
}

function getSymbol(type: SpaceType) {
  const symbols: Record<SpaceType, string> = {
    corner: "★", property: "◆", railroad: "▰", utility: "⚡",
    tax: "✦", chance: "?", community: "▣",
  };
  return symbols[type];
}

export default function MonopolyBoard() {
  return (
    <section className="monopoly-board-shell" aria-label="Monopoly game board preview">
      <div className="monopoly-board">
        <div className="monopoly-board-center">
          <div className="board-center-kicker">THE CLASSIC PROPERTY TRADING GAME</div>
          <div className="board-center-title">MONOPOLY</div>
          <div className="board-center-rule" />
          <p>BUY IT. BUILD IT. OWN IT.</p>
          <div className="board-center-decoration">
            <span>✦</span><span>♜</span><span>✦</span>
          </div>
          <div className="board-center-note">GAME BOARD PREVIEW</div>
        </div>
        {spaces.map((space, index) => {
          const position = getPosition(index);
          const isProperty = space.type === "property";
          return (
            <div
              className={`board-space board-space-${position.side} board-space-${space.type} ${space.type === "corner" ? "board-space-corner" : ""}`}
              key={space.name + index}
              style={{ gridRow: position.gridRow, gridColumn: position.gridColumn }}
            >
              {isProperty && <div className="board-space-color" style={{ backgroundColor: space.color }} />}
              <span className="board-space-symbol">{getSymbol(space.type)}</span>
              <span className="board-space-name">{space.name}</span>
              {space.price && <span className="board-space-price">${space.price}</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
