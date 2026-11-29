import { Gamepad2, Globe, Menu } from "lucide-react";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <a className="navbar-logo" href="/" aria-label="Monopoly home">
        <Gamepad2 size={28} />
        <span>MONOPOLY</span>
      </a>

      <div className="navbar-links">
        <a href="/">Accueil</a>
        <a href="#about">À propos</a>
        <a href="#rules">Règles</a>
      </div>

      <div className="navbar-actions">
        <button className="language-btn" type="button">
          <Globe size={18} />
          FR
        </button>
        <button className="login-btn" type="button">Se connecter</button>
      </div>

      <button className="mobile-menu" type="button" aria-label="Open menu">
        <Menu size={24} />
      </button>
    </nav>
  );
}

export default Navbar;
