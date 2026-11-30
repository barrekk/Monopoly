import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Play, Users } from "lucide-react";
import CreateRoomModal from "../room/CreateRoomModal";
import JoinRoomModal from "../room/JoinRoomModal";
import "./HeroSection.css";

function HeroSection() {
  const [modal, setModal] = useState<"create" | "join" | null>(null);
  const navigate = useNavigate();
  const continueToLobby = () => navigate("/lobby");
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">THE CLASSIC GAME, A NEW EXPERIENCE</span>
          <h1>BUILD YOUR<br /><span>EMPIRE.</span></h1>
          <p>Discover a new way to play. Buy properties, build your empire, and become the ultimate business tycoon.</p>
          <div className="hero-buttons">
            <button className="hero-primary" type="button" onClick={() => setModal("join")}><Play size={18} fill="currentColor" />Play Now<ArrowRight size={18} /></button>
            <button className="hero-secondary" type="button" onClick={() => setModal("create")}><Users size={18} />Create Room</button>
          </div>
          <div className="hero-stats">
            <div><strong>2-8</strong><span>PLAYERS</span></div>
            <div><strong>40</strong><span>BOARD TILES</span></div>
            <div><strong>∞</strong><span>POSSIBILITIES</span></div>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true"><div className="hero-card"><div className="hero-card-top">MONOPOLY</div><div className="hero-card-center">M</div><div className="hero-card-bottom">TUNISIAN EDITION</div></div></div>
      </section>
      {modal === "create" && <CreateRoomModal onClose={() => setModal(null)} onContinue={continueToLobby} />}
      {modal === "join" && <JoinRoomModal onClose={() => setModal(null)} onContinue={continueToLobby} />}
    </>
  );
}
export default HeroSection;
