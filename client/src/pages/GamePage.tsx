import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./GamePage.css";

export default function GamePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const session = sessionStorage.getItem("monopoly-session");
    if (!session) navigate("/", { replace: true });
  }, [navigate]);

  return (
    <main className="game-page">
      <iframe
        className="game-page__frame"
        src="/game/index.html"
        title="Soug El Medina game board"
        allow="fullscreen"
      />
    </main>
  );
}
