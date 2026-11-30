import MonopolyBoard from "../components/game/MonopolyBoard";
import "./BoardPreviewPage.css";

const players = [
  { name: "Yassine", color: "#f05b4f", avatar: "Y" },
  { name: "Player 2", color: "#4b9ee8", avatar: "2" },
  { name: "Player 3", color: "#e8b941", avatar: "3" },
  { name: "Player 4", color: "#61bd83", avatar: "4" },
];

export default function BoardPreviewPage() {
  return (
    <main className="board-preview-page" dir="rtl">
      <header className="go-preview-topbar">
        <a href="/" className="go-preview-logo">MONOPOLY <span>GO!</span></a>
        <div className="go-preview-bank"><span>💵</span><strong>١٥٠٠</strong><small>د.ت</small></div>
        <button className="go-preview-menu" type="button" aria-label="القائمة">☰</button>
      </header>
      <section className="go-preview-heading">
        <div><span className="go-preview-eyebrow">عالم مونوبولي التونسي</span><h1>رحلة حول تونس</h1><p>اشترِ العقارات، ابنِ مدينتك وكن أغنى لاعب!</p></div>
        <div className="go-preview-level"><span>المستوى</span><strong>01</strong><i>★ ★ ★</i></div>
      </section>
      <div className="go-preview-players">
        {players.map((player) => <div className="go-player-chip" key={player.name}><span style={{ background: player.color }}>{player.avatar}</span><b>{player.name}</b><small>١٥٠٠ د.ت</small></div>)}
      </div>
      <MonopolyBoard />
      <footer className="go-preview-bottom">
        <div className="go-dice-pair"><span>⚄</span><span>⚁</span></div>
        <div className="go-roll-label"><strong>دورك قريباً</strong><small>هذه معاينة للتصميم فقط</small></div>
        <div className="go-preview-cash"><span>💰</span><strong>١٥٠٠</strong><small>د.ت</small></div>
      </footer>
    </main>
  );
}
