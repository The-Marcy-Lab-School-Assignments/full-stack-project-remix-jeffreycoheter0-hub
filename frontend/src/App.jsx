import { useEffect, useState } from 'react';
import './App.css';

import {
  login,
  register,
  getMe,
  logout,
  getPlayers,
  getTeams,
  createTeam,
  addPlayer
} from './api';

function App() {
  const [user, setUser] = useState(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);

  const [teamName, setTeamName] = useState('');
  const [formation, setFormation] = useState('4-3-3');

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const currentUser = await getMe();

    if (currentUser) {
      setUser(currentUser);
      loadData();
    }
  }

  async function loadData() {
    const playersData = await getPlayers();
    const teamsData = await getTeams();

    setPlayers(playersData);
    setTeams(teamsData);
  }

  async function handleLogin() {
    const data = await login(username, password);

    if (data.user_id) {
      setUser(data);
      loadData();
    }
  }

  async function handleRegister() {
    const data = await register(username, password);

    if (data.user_id) {
      setUser(data);
      loadData();
    }
  }

  async function handleLogout() {
    await logout();

    setUser(null);
    setPlayers([]);
    setTeams([]);
  }

  async function handleCreateTeam() {
    await createTeam(teamName, formation);

    const updatedTeams = await getTeams();
    setTeams(updatedTeams);

    setTeamName('');
  }

  async function handleAddPlayer(team_id, player_id) {
    await addPlayer(team_id, player_id);

    alert('Player added to team!');
  }

  if (!user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>⚽ Fantasy Builder</h1>

          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="login-buttons">
            <button onClick={handleLogin}>Login</button>
            <button onClick={handleRegister}>Register</button>
          </div>

          <p>
            Test Account:
            <br />
            alice / password123
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>FotMob Style</h2>

        <button onClick={handleLogout}>
          Logout
        </button>

        <div className="create-team">
          <h3>Create Team</h3>

          <input
            placeholder="Team Name"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />

          <select
            value={formation}
            onChange={(e) => setFormation(e.target.value)}
          >
            <option>4-3-3</option>
            <option>4-4-2</option>
            <option>3-5-2</option>
          </select>

          <button onClick={handleCreateTeam}>
            Create
          </button>
        </div>

        <div className="teams-section">
          <h3>Your Teams</h3>

          {teams.map((team) => (
            <div key={team.team_id} className="team-card">
              <strong>{team.team_name}</strong>
              <p>{team.formation}</p>
            </div>
          ))}
        </div>
      </aside>

      <main className="main-content">
        <div className="header">
          <h1>Fantasy Squad Builder</h1>
          <p>Welcome back, {user.username}</p>
        </div>

        <div className="pitch">
          <div className="pitch-lines"></div>

          <div className="formation-row">
            <div className="player-circle">LW</div>
            <div className="player-circle">ST</div>
            <div className="player-circle">RW</div>
          </div>

          <div className="formation-row midfield">
            <div className="player-circle">CM</div>
            <div className="player-circle">CM</div>
            <div className="player-circle">CAM</div>
          </div>

          <div className="formation-row defense">
            <div className="player-circle">LB</div>
            <div className="player-circle">CB</div>
            <div className="player-circle">CB</div>
            <div className="player-circle">RB</div>
          </div>

          <div className="formation-row keeper">
            <div className="player-circle">GK</div>
          </div>
        </div>

        <div className="players-panel">
          <h2>Players</h2>

          <div className="players-grid">
            {players.slice(0, 24).map((player) => (
              <div key={player.player_id} className="player-card">
                <div className="rating">{player.rating}</div>

                <h3>{player.player_name}</h3>

                <p>{player.position}</p>
                <p>{player.club_name}</p>

                {teams.length > 0 && (
                  <button
                    onClick={() =>
                      handleAddPlayer(
                        teams[0].team_id,
                        player.player_id
                      )
                    }
                  >
                    Add Player
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
