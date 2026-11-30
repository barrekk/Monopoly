import { isAxiosError } from "axios";
import { api } from "./api";
import { clearSession, loadSession } from "./session";

export function getErrorMessage(error: unknown, fallback = "Server connection failed. Please try again.") {
  return (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) || fallback;
}

/** Removes the current player from their room, then forgets the local session. */
export async function leaveCurrentRoom() {
  const session = loadSession();
  if (!session) return;
  try {
    await api.post("/rooms/leave", {
      roomCode: session.roomCode,
      playerId: session.playerId,
      reconnectToken: session.reconnectToken,
    });
  } catch (error) {
    // 404: the player or the room no longer exists, so there is nothing left to leave.
    if (!isAxiosError(error) || error.response?.status !== 404) throw error;
  }
  clearSession();
}
