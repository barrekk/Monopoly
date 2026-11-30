import MonopolyBoard from "../components/game/MonopolyBoard";
import "./BoardPreviewPage.css";

export default function BoardPreviewPage() {
  return (
    <main className="board-preview-page" dir="rtl">
      <header className="board-preview-header">
        <a href="/" className="board-preview-brand">مونوبولي<span>.</span></a>
        <span>معاينة ثلاثية الأبعاد</span>
      </header>
      <section className="board-preview-intro">
        <span>لوحة اللعب · تصميم أولي</span>
        <h1>مونوبولي بنكهة تونسية<span>.</span></h1>
        <p>لوحة ملوّنة، خانات بارزة ومجسّمات صغيرة مستوحاة من تونس.</p>
      </section>
      <MonopolyBoard />
      <footer className="board-preview-footer">٤٠ خانة · تصميم ثلاثي الأبعاد · نسخة أولية</footer>
    </main>
  );
}
