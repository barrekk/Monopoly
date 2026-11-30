import MonopolyBoard from "../components/game/MonopolyBoard";
import "./BoardPreviewPage.css";

export default function BoardPreviewPage() {
  return (
    <main className="board-preview-page">
      <header className="board-preview-header">
        <a href="/" className="board-preview-brand">MONOPOLY<span>.</span></a>
        <span>CARTOON 3D PREVIEW</span>
      </header>
      <section className="board-preview-intro">
        <span>THE GAME BOARD · 3D CONCEPT</span>
        <h1>A whole new way to play<span>.</span></h1>
        <p>Colorful 3D board, raised spaces and miniature game pieces.</p>
      </section>
      <MonopolyBoard />
      <footer className="board-preview-footer">40 SPACES · CARTOON 3D STYLE · DESIGN DRAFT</footer>
    </main>
  );
}
