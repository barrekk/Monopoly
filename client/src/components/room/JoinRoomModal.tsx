import { useState, type FormEvent } from "react";
import { X, DoorOpen, LoaderCircle, Check } from "lucide-react";
import { api } from "../../services/api";
import "./RoomModals.css";

interface RoomResponse {
  room: { roomCode: string; maxPlayers: number; players: { playerId: string; name: string }[] };
  playerId: string;
  reconnectToken: string;
}
interface Props { onClose: () => void; onContinue: () => void; }

export default function JoinRoomModal({ onClose, onContinue }: Props) {
  const [name, setName] = useState(""); const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const [joined, setJoined] = useState<RoomResponse | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post<RoomResponse>("/rooms/join", { playerName: name.trim(), roomCode: code });
      sessionStorage.setItem("monopoly-session", JSON.stringify({ roomCode: data.room.roomCode, playerId: data.playerId, reconnectToken: data.reconnectToken, playerName: name.trim() }));
      setJoined(data);
    } catch (err: unknown) {
      const response = (err as { response?: { data?: { message?: string } } })?.response;
      setError(response?.data?.message || "Server connection failed. Please try again.");
    } finally { setLoading(false); }
  }

  return <div className="room-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="join-title">
      <button className="room-modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button>
      {joined ? <div className="room-success">
        <div className="room-modal-icon success"><Check size={25} /></div><span className="room-eyebrow">YOU'RE IN</span>
        <h2 id="join-title">Welcome to the table.</h2><p>You joined room <strong>{joined.room.roomCode}</strong> successfully.</p>
        <div className="room-success-meta"><DoorOpen size={17} />{joined.room.players.length} / {joined.room.maxPlayers} players</div>
        <button className="room-submit" onClick={onContinue}>Continue to lobby</button>
      </div> : <>
        <div className="room-modal-icon"><DoorOpen size={24} /></div><span className="room-eyebrow">JOIN A GAME</span>
        <h2 id="join-title">Join a room</h2><p className="room-modal-description">Enter the room code shared by your friend.</p>
        <form onSubmit={submit}>
          <label className="room-field"><span>Your player name</span><input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" minLength={2} maxLength={20} required /></label>
          <label className="room-field"><span>Room code</span><input className="room-code-input" value={code} onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,6))} placeholder="E.G. A1B2C3" minLength={6} maxLength={6} required /></label>
          {error && <p className="room-error" role="alert">{error}</p>}
          <button className="room-submit" disabled={loading}>{loading ? <><LoaderCircle className="room-spinner" size={18} />Joining...</> : "Join room"}</button>
        </form>
      </>}
    </section>
  </div>;
}
