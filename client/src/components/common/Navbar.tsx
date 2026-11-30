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
        <a href="/">Home</a>
      </div>

      <div className="navbar-actions">
        <button className="language-btn" type="button">
          <Globe size={18} />
          EN
        </button>
        <button className="login-btn" type="button">Sign in</button>
      </div>

      <button className="mobile-menu" type="button" aria-label="Open menu">
        <Menu size={24} />
      </button>
    </nav>
  );
}

export default Navbar;
