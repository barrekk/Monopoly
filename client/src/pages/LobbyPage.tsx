import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Crown, DoorOpen, LoaderCircle, Play, Users } from "lucide-react";
import PlayerCard from "../components/room/PlayerCard";
import { socket } from "../services/socket";
import { getErrorMessage, leaveCurrentRoom } from "../services/rooms";
import { loadSession } from "../services/session";
import type { RoomState } from "../types/room";
import "./LobbyPage.css";

export default function LobbyPage() {
  const navigate = useNavigate();
  const session = useMemo(() => loadSession(), []);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [connectionError, setConnectionError] = useState("");
  const [startError, setStartError] = useState("");
  const [starting, setStarting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [connected, setConnected] = useState(socket.connected);
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState("");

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
    const handleRoomState = (nextRoom: RoomState) => {
      setRoom(nextRoom);
      setStarting(false);
      setStartError("");
    };
    const handleConnect = () => {
      setConnected(true);
      setConnectionError("");
    };
    const handleDisconnect = (reason: string) => {
      setConnected(false);
      setStarting(false);
      // Socket.IO does not reconnect by itself when the server closes the connection.
      if (reason === "io server disconnect") {
        setConnectionError("Disconnected by the server. Reload the page to reconnect.");
      }
    };
    const handleConnectError = (error: Error) => {
      setConnected(false);
      setConnectionError(error.message || "Could not connect to the room.");
    };
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("room:state", handleRoomState);
    socket.on("connect_error", handleConnectError);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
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

  function startGame() {
    if (!socket.connected || starting) return;
    setStarting(true);
    setStartError("");
    socket.emit("room:start", (result: { success: boolean; message?: string }) => {
      setStarting(false);
      if (!result.success) setStartError(result.message || "Could not start the game.");
    });
  }

  async function leaveRoom() {
    setLeaving(true);
    setLeaveError("");
    try {
      await leaveCurrentRoom();
      socket.disconnect();
      navigate("/");
    } catch (error) {
      setLeaveError(getErrorMessage(error, "Could not leave the room. Please try again."));
      setLeaving(false);
    }
  }

  if (!session) return null;

  const isHost = room?.hostPlayerId === session.playerId;
  const allPlayersConnected = Boolean(room?.players.length && room.players.every(player => player.isConnected));
  const canStart = Boolean(room && room.players.length >= 2 && allPlayersConnected && connected && room.status === "waiting");

  return (
    <main className="lobby-page">
      <header className="lobby-header">
        <button className="lobby-back" onClick={() => navigate("/")}><ArrowLeft size={17} /> Back to home</button>
        <div className="lobby-brand">MONOPOLY<span>.</span></div>
        <span className={connected ? "lobby-live online" : "lobby-live"}><i />{connected ? "Connected" : "Connecting"}</span>
      </header>

      <section className="lobby-content">
        <div className="lobby-heading">
          <span className="lobby-eyebrow">GAME LOBBY</span>
          <h1>{room?.status === "playing" ? "The game is starting" : "Waiting for players"}<span>.</span></h1>
          <p>{room?.status === "playing" ? "Everyone is in. Get ready to play!" : "Invite your friends and get ready to build your empire."}</p>
        </div>

        {connectionError && <div className="lobby-error" role="alert">{connectionError}</div>}
        {startError && <div className="lobby-error" role="alert">{startError}</div>}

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

        {room?.status === "playing" ? (
          <div className="lobby-started"><Crown size={18} /><p><strong>Game started!</strong> The game board will be available in the next development step.</p></div>
        ) : (
          <>
            {isHost ? (
              <div className="lobby-host-controls">
                <button className="lobby-start-button" onClick={startGame} disabled={!canStart || starting}>
                  {starting ? <LoaderCircle size={17} className="lobby-button-spinner" /> : <Play size={17} />}
                  {starting ? "Starting..." : "Start game"}
                </button>
                <p>{!connected ? "Reconnecting to server..." : !room || room.players.length < 2 ? "At least 2 players are required." : !allPlayersConnected ? "Wait until all players are connected." : "All players are ready. Start when you want!"}</p>
              </div>
            ) : (
              <div className="lobby-wait-note"><Crown size={17} /><p><strong>Waiting for the host</strong> The host will start the game when everyone is ready.</p></div>
            )}
          </>
        )}
        {leaveError && <div className="lobby-error" role="alert">{leaveError}</div>}
        <button className="lobby-leave" onClick={leaveRoom} disabled={leaving}><DoorOpen size={17} /> {leaving ? "Leaving..." : "Leave room"}</button>
      </section>
    </main>
  );
}
