import { useState } from "react";
import { DoorOpen } from "lucide-react";
import "./GameBoard.css";

interface Props { playerNames: string[]; onExit: () => void; }

export default function GameBoard({ playerNames, onExit }: Props) {
  // Computed once: a changing src would reload the iframe and restart the game.
  const [src] = useState(() => `/game/index.html#players=${encodeURIComponent(JSON.stringify(playerNames))}`);

  function exit() {
    if (window.confirm("Leave the game? The current progress will be lost.")) onExit();
  }

  return (
    <main className="game-page">
      <iframe className="game-frame" src={src} title="Soug El Medina" />
      <button className="game-exit" onClick={exit} aria-label="Leave game" title="Leave game"><DoorOpen size={18} /></button>
    </main>
  );
}
