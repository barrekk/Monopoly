import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import LobbyPage from "../pages/LobbyPage";
import BoardPreviewPage from "../pages/BoardPreviewPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lobby" element={<LobbyPage />} />
        <Route path="/board-preview" element={<BoardPreviewPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
