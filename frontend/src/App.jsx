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
  const [selectedTeam, setSelectedTeam] = useState(null);

  const [teamName, setTeamName] = useState('');
  const [formation, setFormation] = useState('4-3-3');

  const [teamSquad, setTeamSquad] = useState({});
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);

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
    setSelectedTeam(null);
    setTeamSquad({});
  }

  async function handleCreateTeam() {
    await createTeam(teamName, formation);
    const updatedTeams = await getTeams();
    setTeams(updatedTeams);
    setTeamName('');
    if (updatedTeams.length > 0) {
      setSelectedTeam(updatedTeams[updatedTeams.length - 1].team_id);
      setTeamSquad({});
    }
  }

  function handlePositionClick(position) {
    setSelectedPosition(position);
    setShowPlayerModal(true);
  }

  function handlePlayerSelection(player) {
    setTeamSquad({
      ...teamSquad,
      [selectedPosition]: player
    });
    setShowPlayerModal(false);
  }

  function getFilteredPlayers(position) {
    if (!position) return [];

    // Get players that match the position, prioritizing exact match
    const exact = players.filter(p => p.position === position);
    const similar = players.filter(p =>
      p.position !== position &&
      p.position.includes(position.charAt(0))
    );

    return [...exact, ...similar];
  }

  function generateCrowd() {
    return Array.from({ length: 150 }, (_, i) => (
      <div key={i} className="crowd-pixel"></div>
    ));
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
        <h2>Fantasy Builder</h2>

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
            <div
              key={team.team_id}
              className={`team-card ${selectedTeam === team.team_id ? 'active' : ''}`}
              onClick={() => {
                setSelectedTeam(team.team_id);
                setTeamSquad({});
              }}
            >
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
          <div className="crowd-container">
            {generateCrowd()}
          </div>

          <div className="pitch-lines"></div>
          <div className="pitch-center-line"></div>

          {/* Attack Row */}
          <div className="formation-row">
            <div className="player-slot" onClick={() => handlePositionClick('LW')}>
              <div className="position-label">LW</div>
              <div className="player-circle">
                {teamSquad['LW'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['LW'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('ST')}>
              <div className="position-label">ST</div>
              <div className="player-circle">
                {teamSquad['ST'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['ST'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('RW')}>
              <div className="position-label">RW</div>
              <div className="player-circle">
                {teamSquad['RW'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['RW'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>
          </div>

          {/* Midfield Row */}
          <div className="formation-row midfield">
            <div className="player-slot" onClick={() => handlePositionClick('CM')}>
              <div className="position-label">CM</div>
              <div className="player-circle">
                {teamSquad['CM'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['CM'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('CAM')}>
              <div className="position-label">CAM</div>
              <div className="player-circle">
                {teamSquad['CAM'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['CAM'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('CM2')}>
              <div className="position-label">CM</div>
              <div className="player-circle">
                {teamSquad['CM2'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['CM2'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>
          </div>

          {/* Defense Row */}
          <div className="formation-row defense">
            <div className="player-slot" onClick={() => handlePositionClick('LB')}>
              <div className="position-label">LB</div>
              <div className="player-circle">
                {teamSquad['LB'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['LB'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('CB')}>
              <div className="position-label">CB</div>
              <div className="player-circle">
                {teamSquad['CB'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['CB'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('CB2')}>
              <div className="position-label">CB</div>
              <div className="player-circle">
                {teamSquad['CB2'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['CB2'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>

            <div className="player-slot" onClick={() => handlePositionClick('RB')}>
              <div className="position-label">RB</div>
              <div className="player-circle">
                {teamSquad['RB'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['RB'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>
          </div>

          {/* Goalkeeper */}
          <div className="formation-row keeper">
            <div className="player-slot" onClick={() => handlePositionClick('GK')}>
              <div className="position-label">GK</div>
              <div className="player-circle">
                {teamSquad['GK'] ? (
                  <>
                    <div className="player-avatar">👤</div>
                    <div className="player-info">{teamSquad['GK'].player_name.split(' ')[0]}</div>
                  </>
                ) : (
                  <div style={{ fontSize: '30px', opacity: 0.5 }}>+</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Player Selection Modal */}
        {showPlayerModal && selectedPosition && (
          <div className="player-selection-modal" onClick={() => setShowPlayerModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-modal" onClick={() => setShowPlayerModal(false)}>✕</button>
              <h2>Select {selectedPosition}</h2>
              <div className="modal-players-grid">
                {getFilteredPlayers(selectedPosition).map((player) => (
                  <div
                    key={player.player_id}
                    className="modal-player-card"
                    onClick={() => handlePlayerSelection(player)}
                  >
                    <div className="player-avatar">👤</div>
                    <h3>{player.player_name}</h3>
                    <p>{player.position}</p>
                    <p>{player.club_name}</p>
                    <p style={{ color: '#22c55e', fontWeight: 'bold' }}>{player.rating}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Available Players Panel */}
        <div className="players-panel">
          <h2>Players</h2>

          <div className="players-grid">
            {players.slice(0, 24).map((player) => (
              <div key={player.player_id} className="player-card">
                <div className="rating">{player.rating}</div>
                <div className="player-avatar">👤</div>
                <h3>{player.player_name}</h3>

                <p>{player.position}</p>
                <p>{player.club_name}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;