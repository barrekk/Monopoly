import { Crown, Wifi, WifiOff } from "lucide-react";
import "./PlayerCard.css";
interface PlayerCardProps { name: string; isConnected: boolean; isHost?: boolean; }
export default function PlayerCard({name,isConnected,isHost=false}:PlayerCardProps) {
 return <article className="player-card"><div className="player-avatar">{name.trim().charAt(0).toUpperCase()}</div><div className="player-card-info"><strong>{name}</strong>{isHost&&<span className="player-host"><Crown size={12}/> HOST</span>}</div><span className={`player-connection ${isConnected?"online":"offline"}`}>{isConnected?<Wifi size={15}/>:<WifiOff size={15}/>} {isConnected?"Online":"Offline"}</span></article>;
}
