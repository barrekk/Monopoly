import "./MonopolyBoard.css";

type SpaceKind = "start" | "property" | "chance" | "community" | "station" | "tax" | "jail" | "parking" | "gotojail";
type BoardSpace = { name: string; kind: SpaceKind; group?: string; icon: string; price?: string };

const spaces: BoardSpace[] = [
  { name: "انطلاق", kind: "start", icon: "🚩" },
  { name: "نهج قرطاج", kind: "property", group: "brown", icon: "🏠", price: "٦٠٠" },
  { name: "صندوق الحظ", kind: "community", icon: "🎁" },
  { name: "نهج سيدي بن عروس", kind: "property", group: "brown", icon: "🏠", price: "٦٠٠" },
  { name: "ضريبة البلدية", kind: "tax", icon: "🧾", price: "٢٠٠" },
  { name: "محطة تونس", kind: "station", icon: "🚉", price: "٢٠٠٠" },
  { name: "نهج مرسيليا", kind: "property", group: "lightblue", icon: "🏡", price: "١٠٠٠" },
  { name: "فرصة", kind: "chance", icon: "❔" },
  { name: "نهج الجزائر", kind: "property", group: "lightblue", icon: "🏡", price: "١٠٠٠" },
  { name: "شارع الحبيب ثامر", kind: "property", group: "lightblue", icon: "🏡", price: "١٢٠٠" },
  { name: "السجن / زيارة", kind: "jail", icon: "🔒" },
  { name: "شارع الحبيب بورقيبة", kind: "property", group: "pink", icon: "🏢", price: "١٤٠٠" },
  { name: "شركة الكهرباء", kind: "tax", icon: "⚡", price: "١٥٠٠" },
  { name: "نهج اليونان", kind: "property", group: "pink", icon: "🏢", price: "١٤٠٠" },
  { name: "نهج إسبانيا", kind: "property", group: "pink", icon: "🏢", price: "١٦٠٠" },
  { name: "محطة برشلونة", kind: "station", icon: "🚉", price: "٢٠٠٠" },
  { name: "نهج باريس", kind: "property", group: "orange", icon: "🏬", price: "١٨٠٠" },
  { name: "صندوق الحظ", kind: "community", icon: "🎁" },
  { name: "نهج روما", kind: "property", group: "orange", icon: "🏬", price: "١٨٠٠" },
  { name: "شارع 9 أفريل", kind: "property", group: "orange", icon: "🏬", price: "٢٠٠٠" },
  { name: "استراحة مجانية", kind: "parking", icon: "🌴" },
  { name: "شارع المنصف باي", kind: "property", group: "red", icon: "🏙️", price: "٢٢٠٠" },
  { name: "فرصة", kind: "chance", icon: "❔" },
  { name: "نهج فلسطين", kind: "property", group: "red", icon: "🏙️", price: "٢٢٠٠" },
  { name: "شارع خير الدين", kind: "property", group: "red", icon: "🏙️", price: "٢٤٠٠" },
  { name: "محطة الأرتال", kind: "station", icon: "🚉", price: "٢٠٠٠" },
  { name: "شارع محمد الخامس", kind: "property", group: "yellow", icon: "🏨", price: "٢٦٠٠" },
  { name: "شارع باريس", kind: "property", group: "yellow", icon: "🏨", price: "٢٦٠٠" },
  { name: "شركة المياه", kind: "tax", icon: "💧", price: "١٥٠٠" },
  { name: "شارع جان جوريس", kind: "property", group: "yellow", icon: "🏨", price: "٢٨٠٠" },
  { name: "إلى السجن", kind: "gotojail", icon: "🚔" },
  { name: "ضفاف البحيرة", kind: "property", group: "green", icon: "🌆", price: "٣٠٠٠" },
  { name: "شارع قرطاج", kind: "property", group: "green", icon: "🌆", price: "٣٠٠٠" },
  { name: "صندوق الحظ", kind: "community", icon: "🎁" },
  { name: "سيدي بوسعيد", kind: "property", group: "green", icon: "🏛️", price: "٣٢٠٠" },
  { name: "محطة سوسة", kind: "station", icon: "🚉", price: "٢٠٠٠" },
  { name: "فرصة", kind: "chance", icon: "❔" },
  { name: "الحمامات", kind: "property", group: "blue", icon: "🏖️", price: "٣٥٠٠" },
  { name: "ضريبة الرفاهية", kind: "tax", icon: "💎", price: "١٠٠" },
  { name: "جربة", kind: "property", group: "blue", icon: "🌴", price: "٤٠٠٠" },
];

function getPosition(index: number) {
  if (index <= 10) return { gridRow: 11, gridColumn: 11 - index, side: "bottom" };
  if (index <= 19) return { gridRow: 21 - index, gridColumn: 1, side: "left" };
  if (index <= 30) return { gridRow: 1, gridColumn: index - 19, side: "top" };
  return { gridRow: index - 29, gridColumn: 11, side: "right" };
}

function Pawn({ color, number, className = "" }: { color: string; number: string; className?: string }) {
  return <span className={`go-pawn ${className}`} style={{ "--pawn": color } as React.CSSProperties}><i /><b>{number}</b></span>;
}

function CityScene() {
  return (
    <div className="go-city-scene" dir="rtl">
      <div className="city-sun" />
      <div className="city-cloud cloud-a" /><div className="city-cloud cloud-b" />
      <div className="city-sign">تونس <span>✦</span></div>
      <div className="city-road"><i /><i /><i /></div>
      <div className="city-park"><span>🌴</span><span>🌳</span><span>🌴</span></div>
      <div className="city-building building-one"><i /><b /><span /></div>
      <div className="city-building building-two"><i /><b /><span /></div>
      <div className="city-building building-three"><i /><b /><span /></div>
      <div className="city-building building-four"><i /><b /><span /></div>
      <div className="city-landmark"><span>🏛️</span><b>معالم تونس</b></div>
      <div className="city-water" />
      <div className="city-scene-caption">ابنِ إمبراطوريتك</div>
    </div>
  );
}

export default function MonopolyBoard() {
  return (
    <section className="monopoly-board-shell" aria-label="لوحة مونوبولي ثلاثية الأبعاد">
      <div className="go-board-stage">
        <div className="go-board">
          <div className="go-board-center"><CityScene /></div>
          {spaces.map((space, index) => {
            const position = getPosition(index);
            return (
              <div
                key={`${space.name}-${index}`}
                className={`go-tile go-tile-${position.side} go-tile-${space.kind} ${space.group ? `group-${space.group}` : ""}`}
                style={{ gridRow: position.gridRow, gridColumn: position.gridColumn }}
                dir="rtl"
              >
                {space.group && <span className="go-tile-band" />}
                <span className="go-tile-icon">{space.icon}</span>
                <span className="go-tile-name">{space.name}</span>
                {space.price && <span className="go-tile-price">{space.price} د.ت</span>}
                {space.kind === "property" && index % 4 === 1 && <span className="go-tile-houses">⌂⌂</span>}
                {index === 0 && <Pawn color="#f05b4f" number="1" className="tile-pawn" />}
                {index === 10 && <Pawn color="#4b9ee8" number="2" className="tile-pawn" />}
                {index === 20 && <Pawn color="#f2c34e" number="3" className="tile-pawn" />}
                {index === 30 && <Pawn color="#61bd83" number="4" className="tile-pawn" />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
