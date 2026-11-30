export interface Player {
  playerId: string;
  name: string;
  isConnected: boolean;
}

export interface RoomState {
  roomCode: string;
  hostPlayerId: string;
  maxPlayers: number;
  status: "waiting" | "playing" | "finished";
  players: Player[];
}

export interface RoomResponse {
  room: RoomState;
  playerId: string;
  reconnectToken: string;
}

export interface Session {
  roomCode: string;
  playerId: string;
  reconnectToken: string;
  playerName: string;
}
