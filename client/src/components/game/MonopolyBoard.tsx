import "./MonopolyBoard.css";

function PlayerPawn({ color, label, className = "" }: { color: string; label: string; className?: string }) {
  return (
    <span className={`reference-pawn ${className}`} style={{ "--pawn-color": color } as React.CSSProperties}>
      <i />
      <b>{label}</b>
    </span>
  );
}

export default function MonopolyBoard() {
  return (
    <section className="monopoly-board-shell" aria-label="معاينة لوحة مونوبولي الأصلية بتأثير ثلاثي الأبعاد">
      <div className="reference-board-scene">
        <div className="reference-board-platform">
          <img
            className="reference-board-image"
            src="/board-reference.jpg"
            alt="لوحة مونوبولي الأصلية كما أرسلها المستخدم"
          />
          <PlayerPawn color="#e94f48" label="1" className="pawn-one" />
          <PlayerPawn color="#4d91dc" label="2" className="pawn-two" />
          <PlayerPawn color="#e9bd3f" label="3" className="pawn-three" />
          <PlayerPawn color="#5eae72" label="4" className="pawn-four" />
          <div className="reference-dice reference-dice-one"><i>⚄</i></div>
          <div className="reference-dice reference-dice-two"><i>⚁</i></div>
        </div>
      </div>
    </section>
  );
}
