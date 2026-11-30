import { useState, type FormEvent } from "react";
import { X, Users, Check, Copy, LoaderCircle } from "lucide-react";
import { api } from "../../services/api";
import "./RoomModals.css";

interface RoomResponse {
  room: { roomCode: string; maxPlayers: number; players: { playerId: string; name: string }[] };
  playerId: string;
  reconnectToken: string;
}
interface Props { onClose: () => void; onContinue: () => void; }

export default function CreateRoomModal({ onClose, onContinue }: Props) {
  const [name, setName] = useState("");
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<RoomResponse | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post<RoomResponse>("/rooms", { playerName: name.trim(), maxPlayers });
      sessionStorage.setItem("monopoly-session", JSON.stringify({ roomCode: data.room.roomCode, playerId: data.playerId, reconnectToken: data.reconnectToken, playerName: name.trim() }));
      setCreated(data);
    } catch (err: unknown) {
      const response = (err as { response?: { data?: { message?: string } } })?.response;
      setError(response?.data?.message || "Server connection failed. Please try again.");
    } finally { setLoading(false); }
  }

  async function copyCode() {
    if (!created) return;
    try { await navigator.clipboard.writeText(created.room.roomCode); setCopied(true); }
    catch { setError("Could not copy the code. Please copy it manually."); }
  }

  return <div className="room-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
      <button className="room-modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button>
      {created ? <div className="room-success">
        <div className="room-modal-icon success"><Check size={25} /></div><span className="room-eyebrow">ROOM CREATED</span>
        <h2 id="create-title">Your table is ready.</h2><p>Share this code with your friends so they can join.</p>
        <div className="room-code-box"><strong>{created.room.roomCode}</strong><button onClick={copyCode}><Copy size={16} />{copied ? "Copied" : "Copy"}</button></div>
        <div className="room-success-meta"><Users size={17} />1 / {created.room.maxPlayers} players</div>
        <button className="room-submit" onClick={onContinue}>Continue to lobby</button>
      </div> : <>
        <div className="room-modal-icon"><Users size={24} /></div><span className="room-eyebrow">NEW GAME</span>
        <h2 id="create-title">Create a room</h2><p className="room-modal-description">Set up your table and invite your friends.</p>
        <form onSubmit={submit}>
          <label className="room-field"><span>Your player name</span><input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" minLength={2} maxLength={20} required /></label>
          <label className="room-field"><span>Maximum players</span><select value={maxPlayers} onChange={e => setMaxPlayers(Number(e.target.value))}>{[2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} players</option>)}</select></label>
          {error && <p className="room-error" role="alert">{error}</p>}
          <button className="room-submit" disabled={loading}>{loading ? <><LoaderCircle className="room-spinner" size={18} />Creating...</> : "Create room"}</button>
        </form>
      </>}
    </section>
  </div>;
}
