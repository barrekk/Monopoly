import "./MonopolyBoard.css";

type SpaceType = "corner" | "property" | "railroad" | "utility" | "tax" | "chance" | "community";
interface BoardSpace {
  name: string;
  type: SpaceType;
  color?: string;
  price?: string;
}

const spaces: BoardSpace[] = [
  { name: "انطلاق", type: "corner" },
  { name: "نهج قرطاج", type: "property", color: "#a87552", price: "٦٠٠ د.ت" },
  { name: "صندوق الحظ", type: "community" },
  { name: "نهج سيدي بن عروس", type: "property", color: "#a87552", price: "٦٠٠ د.ت" },
  { name: "ضريبة البلدية", type: "tax" },
  { name: "محطة تونس البحرية", type: "railroad", price: "٢٠٠٠ د.ت" },
  { name: "نهج مرسيليا", type: "property", color: "#83c9df", price: "١٠٠٠ د.ت" },
  { name: "فرصة", type: "chance" },
  { name: "نهج الجزائر", type: "property", color: "#83c9df", price: "١٠٠٠ د.ت" },
  { name: "شارع الحبيب ثامر", type: "property", color: "#83c9df", price: "١٢٠٠ د.ت" },
  { name: "السجن / زيارة", type: "corner" },
  { name: "شارع الحبيب بورقيبة", type: "property", color: "#ce83ae", price: "١٤٠٠ د.ت" },
  { name: "شركة الكهرباء", type: "utility", price: "١٥٠٠ د.ت" },
  { name: "نهج اليونان", type: "property", color: "#ce83ae", price: "١٤٠٠ د.ت" },
  { name: "نهج إسبانيا", type: "property", color: "#ce83ae", price: "١٦٠٠ د.ت" },
  { name: "محطة برشلونة", type: "railroad", price: "٢٠٠٠ د.ت" },
  { name: "نهج باريس", type: "property", color: "#e9a05c", price: "١٨٠٠ د.ت" },
  { name: "صندوق الحظ", type: "community" },
  { name: "نهج روما", type: "property", color: "#e9a05c", price: "١٨٠٠ د.ت" },
  { name: "شارع 9 أفريل 1938", type: "property", color: "#e9a05c", price: "٢٠٠٠ د.ت" },
  { name: "استراحة مجانية", type: "corner" },
  { name: "شارع المنصف باي", type: "property", color: "#df6860", price: "٢٢٠٠ د.ت" },
  { name: "فرصة", type: "chance" },
  { name: "نهج فلسطين", type: "property", color: "#df6860", price: "٢٢٠٠ د.ت" },
  { name: "شارع خير الدين", type: "property", color: "#df6860", price: "٢٤٠٠ د.ت" },
  { name: "محطة الأرتال", type: "railroad", price: "٢٠٠٠ د.ت" },
  { name: "شارع محمد الخامس", type: "property", color: "#e9ca62", price: "٢٦٠٠ د.ت" },
  { name: "شارع باريس", type: "property", color: "#e9ca62", price: "٢٦٠٠ د.ت" },
  { name: "شركة المياه", type: "utility", price: "١٥٠٠ د.ت" },
  { name: "شارع جان جوريس", type: "property", color: "#e9ca62", price: "٢٨٠٠ د.ت" },
  { name: "إلى السجن", type: "corner" },
  { name: "ضفاف البحيرة", type: "property", color: "#67b887", price: "٣٠٠٠ د.ت" },
  { name: "شارع قرطاج", type: "property", color: "#67b887", price: "٣٠٠٠ د.ت" },
  { name: "صندوق الحظ", type: "community" },
  { name: "سيدي بوسعيد", type: "property", color: "#67b887", price: "٣٢٠٠ د.ت" },
  { name: "محطة سوسة", type: "railroad", price: "٢٠٠٠ د.ت" },
  { name: "فرصة", type: "chance" },
  { name: "الحمامات", type: "property", color: "#719cdb", price: "٣٥٠٠ د.ت" },
  { name: "ضريبة الرفاهية", type: "tax" },
  { name: "جربة", type: "property", color: "#719cdb", price: "٤٠٠٠ د.ت" },
];

function getPosition(index: number) {
  if (index <= 10) return { gridRow: 11, gridColumn: 11 - index, side: "bottom" };
  if (index <= 19) return { gridRow: 21 - index, gridColumn: 1, side: "left" };
  if (index <= 30) return { gridRow: 1, gridColumn: index - 19, side: "top" };
  return { gridRow: index - 29, gridColumn: 11, side: "right" };
}

function getSymbol(type: SpaceType) {
  const symbols: Record<SpaceType, string> = {
    corner: "★", property: "◆", railroad: "🚂", utility: "⚡",
    tax: "✦", chance: "؟", community: "▣",
  };
  return symbols[type];
}

function MiniHouses() {
  return <span className="board-mini-buildings" aria-hidden="true"><i /><i /><i /></span>;
}

function PlayerToken({ color, label, className = "" }: { color: string; label: string; className?: string }) {
  return <span className={`board-player-token ${className}`} style={{ "--token-color": color } as React.CSSProperties}><i /><b>{label}</b></span>;
}

export default function MonopolyBoard() {
  return (
    <section className="monopoly-board-shell" aria-label="لوحة مونوبولي تونسية ثلاثية الأبعاد">
      <div className="board-scene">
        <div className="monopoly-board">
          <div className="monopoly-board-center" dir="rtl">
            <div className="board-center-kicker">لعبة العقارات والتجارة</div>
            <div className="board-center-title">مونوبولي</div>
            <div className="board-center-rule" />
            <p>اشترِ · ابنِ · امتلك</p>
            <div className="board-center-showcase">
              <span className="board-house-3d green-house"><i /></span>
              <span className="board-house-3d red-house"><i /></span>
              <span className="board-hotel-3d"><i /></span>
            </div>
            <div className="board-center-tokens">
              <PlayerToken color="#e85d58" label="١" />
              <PlayerToken color="#4d9cdb" label="٢" />
              <PlayerToken color="#efc34f" label="٣" />
              <PlayerToken color="#65b77c" label="٤" />
            </div>
            <div className="board-center-note">نسخة تجريبية للوحة</div>
          </div>
          {spaces.map((space, index) => {
            const position = getPosition(index);
            return (
              <div
                className={`board-space board-space-${position.side} board-space-${space.type} ${space.type === "corner" ? "board-space-corner" : ""}`}
                key={space.name + index}
                style={{ gridRow: position.gridRow, gridColumn: position.gridColumn }}
                dir="rtl"
              >
                {space.type === "property" && <div className="board-space-color" style={{ backgroundColor: space.color }} />}
                <span className="board-space-symbol">{getSymbol(space.type)}</span>
                <span className="board-space-name">{space.name}</span>
                {space.price && <span className="board-space-price">{space.price}</span>}
                {space.type === "property" && index % 3 === 0 && <MiniHouses />}
                {index === 0 && <PlayerToken color="#e85d58" label="١" className="board-token-on-space" />}
                {index === 10 && <PlayerToken color="#4d9cdb" label="٢" className="board-token-on-space" />}
                {index === 20 && <PlayerToken color="#efc34f" label="٣" className="board-token-on-space" />}
                {index === 30 && <PlayerToken color="#65b77c" label="٤" className="board-token-on-space" />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
