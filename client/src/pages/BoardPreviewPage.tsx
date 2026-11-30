import MonopolyBoard from "../components/game/MonopolyBoard";
import "./BoardPreviewPage.css";

export default function BoardPreviewPage() {
  return (
    <main className="board-preview-page">
      <header className="board-preview-header">
        <a href="/" className="board-preview-brand">MONOPOLY<span>.</span></a>
        <span>DESIGN PREVIEW</span>
      </header>
      <section className="board-preview-intro">
        <span>THE GAME BOARD</span>
        <h1>Our Monopoly board<span>.</span></h1>
        <p>First visual draft — take a look and tell us what you want to change.</p>
      </section>
      <MonopolyBoard />
      <footer className="board-preview-footer">40 SPACES · CLASSIC BOARD LAYOUT · DESIGN DRAFT</footer>
    </main>
  );
}
