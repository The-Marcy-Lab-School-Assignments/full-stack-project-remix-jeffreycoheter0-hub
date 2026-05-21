# Fantasy Football Team Builder

A full-stack Fantasy Football Team Builder app built with React, Express, and Postgres. Demonstrates session-based authentication, session rehydration, auth-dependent data fetching, and conditional rendering.

## User Stories

**Authentication**

- A user can create register for an account with a username and password
- A user can log in to an existing account
- A user can log out
- A returning user who has an active session is automatically logged in when they revisit the app

**Fantasy Teams**

- A logged-in user can see all their created fantasy teams
- A logged-in user can create a fantasy soccer team
- A logged-in user can give their team a custom team
- A logged-in user can add players to their team
- A logged-in user can view their saved fantasy teams

## Database Schema

```
users
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
| user_id     | SERIAL      | PRIMARY KEY |
| username    | TEXT UNIQUE | NOT NULL    |
| password    | TEXT        | NOT NULL    |

players
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
| player_id   | SERIAL   | PRIMARY KEY |
| player_name | TEXT     | NOT NULL    |
| position    | TEXT     | NOT NULL    |
| rating      | INTEGER  | NOT NULL    | 
| club_name   | TEXT     | NOT NULL    |

fantasy_teams
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
| team_id       | SERIAL           | PRIMARY KEY                                 |
| user_id       | INTEGER          | REFERENCES users(user_id) ON DELETE CASCADE |
| team_name     | TEXT UNIQUE      | NOT NULL                                    |
| formation     | TEXT             | NOT NULL                                    |
| players       | TEXT             | REFERENCES players(player_id)               |

fantasy_team_players
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
| team_player_id | SERIAL           | PRIMARY KEY                                         |
| team_id        | INTEGER          | REFERENCES fantasy_teams(team_id) ON DELETE CASCADE |
| player_id      | INTEGER          | REFERENCES players(player_id)     ON DELETE CASCADE |
```

## Table Relationship

```text
users
  |
  | one-to-many
  |
fantasy_teams
  |
  | many-to-many
  |
players 
  |
  | many-to-many
  |
fantasy_team_players
```

One user can create many fantasy teams. A player can be used in many teams.

## API Contract

### Auth Routes
| Method | Endpoint             | Request Body             | Response                          |
| ------ | -------------------- | ------------------------ | --------------------------------- |
| POST   | `/api/auth/register` | `{ username, password }` | `{ user_id, username }`           |
| POST   | `/api/auth/login`    | `{ username, password }` | `{ user_id, username }`           |
| DELETE | `/api/auth/logout`   | —                        | `{ message }`                     |
| GET    | `/api/auth/me`       | —                        | `{ user_id, username }` or `null` |

### Fantasy Team Routes
| Method | Endpoint                     | Request Body                        | Response                                        |
| ------ | -----------------------------| ------------------------------------| ------------------------------------------------|
| GET    | `/api/teams`                 | —                                   | `[{ team_name, formation, players, user_id }]`  |
| POST   | `/api/teams`                 | `{ team_name, formation}`           | `{ team_id, team_name, formation, players }`    |
| PATCH  | `/api/teams/:team_id`        | `{ team_name, player_id}`           | `{ team_id, team_name, formation, players }`    |
| GET    | `/api/teams/:team_id/players`| —                                   | `[{ team_name, formation, player_id, user_id }]`|
| DELETE | `/api/teams/:team_id`        | —                                   | `{ team_id, team_name, formation, user_id }`    |

### Player routes
| Method | Endpoint                 | Request Body                        | Response                                        |
| ------ | -------------------------| ------------------------------------| ------------------------------------------------|
| GET    | `/api/players`           | —                                   | `[{ player_name, position, rating, club_name }]`|
| GET    | `/api/players/:player_id`| -                                   | `[{ player_name, position, rating, club_name }]`|
---

## Setup

**1. Database**

Create a local Postgres database:

```text
createdb fantasy_team_builder
```
**2. Server**
```
cd server
npm install
cp .env.template .env
```
Open .env and fill in your Postgres credentials and a session secret. Then seed the database:
```
npm run db:seed
```
Start the server:
```
npm run dev
```
The server runs on http://localhost:8080.

**3. Frontend**

In a second terminal:
```
cd frontend
npm install
npm run dev
```
The frontend runs on http://localhost:5173. The Vite dev proxy forwards all /api requests to the Express server so session cookies work correctly.

## Seed Users
After running `npm run db:seed`, these accounts are available:

| Username | Password    |
| -------- | ----------- |
| alice    | password123 |
| bob      | password123 |

## Application Structure

```bash
Fantasy-Football-Team-builder/
├── frontend/               # React app (Vite)
│   ├── src/
│   │   ├── App.css
│   │   ├── App.jsx         # Root component: currentUser state, session rehydration, auth handlers
│   │   ├── api.js
│   │   ├── index.css           
│   │   └──main.jsx 
│   └── vite.config.js      # Proxies /api requests to Express in development
└── server/                 # Express + Postgres API
    ├── index.js            # App entry point, route definitions
    ├── controllers/
    │   ├── authControllers.js         # register, login, logout, getMe
    │   ├── teamControllers.js         # list, create, update, delete teams
    │   └── playersControllers.js      # list, add, remove players
    ├── models/
    │   ├── userModel.js              # SQL queries for the users table
    │   ├── playersModel.js           # SQL queries for the players table
    │   ├── fantasyTeamPlayerModel.js # SQL queries for the join fantasyTeamPlayer table
    │   └── teamModels.js             # SQL queries for the teams table
    ├── middleware/
    │   ├── checkAuthentication.js  # Blocks unauthenticated requests
    │   └── logRoutes.js            # Logs each incoming request
    └── db/
        ├── pool.js         # Postgres connection pool
        └── seed.js         # Creates tables and inserts sample data
```

## Future Improvements

- Add real soccer player API integration
- Add team points leaderboard (past/ongoing seasons)
- Add public/private fantasy teams (you can view other users teams)
- Add team favorites
- Filter players by team, position, rating
- Fix patch issues when trying to view previous made teams
- Fix register issues