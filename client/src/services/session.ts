import type { RoomResponse, Session } from "../types/room";

const SESSION_KEY = "monopoly-session";

export function loadSession(): Session | null {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null") as Session | null; }
  catch { return null; }
}

export function saveSession(data: RoomResponse, playerName: string) {
  const session: Session = {
    roomCode: data.room.roomCode,
    playerId: data.playerId,
    reconnectToken: data.reconnectToken,
    playerName,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}
