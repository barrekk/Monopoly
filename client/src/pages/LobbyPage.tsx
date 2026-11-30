import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Crown, DoorOpen, LoaderCircle, Users } from "lucide-react";
import PlayerCard from "../components/room/PlayerCard";
import { socket } from "../services/socket";
import "./LobbyPage.css";

interface Player { playerId: string; name: string; isConnected: boolean; }
interface RoomState { roomCode: string; hostPlayerId: string; maxPlayers: number; status: "waiting" | "playing" | "finished"; players: Player[]; }
interface Session { roomCode: string; playerId: string; reconnectToken: string; playerName: string; }

export default function LobbyPage() {
  const navigate = useNavigate();
  const session = useMemo<Session | null>(() => {
    try { return JSON.parse(sessionStorage.getItem("monopoly-session") || "null") as Session | null; }
    catch { return null; }
  }, []);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [connectionError, setConnectionError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!session?.roomCode || !session.playerId || !session.reconnectToken) {
      navigate("/", { replace: true });
      return;
    }

    socket.auth = {
      roomCode: session.roomCode,
      playerId: session.playerId,
      reconnectToken: session.reconnectToken,
    };
    const handleRoomState = (nextRoom: RoomState) => setRoom(nextRoom);
    const handleConnectError = (error: Error) => setConnectionError(error.message || "Could not connect to the room.");
    socket.on("room:state", handleRoomState);
    socket.on("connect_error", handleConnectError);
    socket.connect();

    return () => {
      socket.off("room:state", handleRoomState);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [navigate, session]);

  async function copyCode() {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  }

  if (!session) return null;

  return (
    <main className="lobby-page">
      <header className="lobby-header">
        <button className="lobby-back" onClick={() => navigate("/")}><ArrowLeft size={17} /> Back to home</button>
        <div className="lobby-brand">MONOPOLY<span>.</span></div>
        <span className={socket.connected ? "lobby-live online" : "lobby-live"}><i />{socket.connected ? "Connected" : "Connecting"}</span>
      </header>

      <section className="lobby-content">
        <div className="lobby-heading">
          <span className="lobby-eyebrow">GAME LOBBY</span>
          <h1>Waiting for players<span>.</span></h1>
          <p>Invite your friends and get ready to build your empire.</p>
        </div>

        {connectionError && <div className="lobby-error" role="alert">{connectionError}</div>}

        <div className="lobby-room-code">
          <div><span>ROOM CODE</span><strong>{session.roomCode}</strong></div>
          <button onClick={copyCode}><Copy size={16} />{copied ? "Copied" : "Copy code"}</button>
        </div>

        <section className="lobby-players">
          <div className="lobby-section-heading">
            <div><Users size={18} /><h2>Players</h2></div>
            <span>{room ? room.players.length : 1} / {room?.maxPlayers ?? "—"}</span>
          </div>
          {room ? (
            <div className="lobby-player-list">
              {room.players.map(player => (
                <PlayerCard key={player.playerId} name={player.name} isConnected={player.isConnected} isHost={player.playerId === room.hostPlayerId} />
              ))}
              {Array.from({ length: Math.max(0, room.maxPlayers - room.players.length) }).map((_, index) => (
                <div className="lobby-empty-slot" key={index}><span>+</span><p>Waiting for player</p></div>
              ))}
            </div>
          ) : (
            <div className="lobby-loading"><LoaderCircle size={20} />Connecting to your room...</div>
          )}
        </section>

        <div className="lobby-wait-note"><Crown size={17} /><p><strong>You're the host?</strong> The game-start controls will appear here once everyone is connected.</p></div>
        <button className="lobby-leave" onClick={() => { socket.disconnect(); sessionStorage.removeItem("monopoly-session"); navigate("/"); }}><DoorOpen size={17} /> Leave room</button>
      </section>
    </main>
  );
}
