# Monopoly (Tunisian Edition)

Online multiplayer Monopoly. React + TypeScript (Vite) client, Express + Socket.IO + MongoDB server.

Current state: room creation, joining and lobby. The game board is not implemented yet.

## Requirements

- Node.js (a version supported by Vite 8)
- MongoDB 4.2 or later (local or Atlas)

## Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

| Variable | Description | Default |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | required |
| `PORT` | Server port | `5000` |
| `CLIENT_URL` | Allowed front-end origins, comma-separated | `http://localhost:5173` |

## Client

```bash
cd client
npm install
npm run dev
```

Optional variables: `VITE_API_URL` (default `http://localhost:5000/api`) and `VITE_SOCKET_URL` (default `http://localhost:5000`).
