const pool = require('../db/pool');

// Adds a player to a team. Returns the updated row.
module.exports.addPlayer = async (team_id, player_id) => {
  const query = `
    INSERT INTO fantasy_team_players (team_id, player_id)
    VALUES ($1, $2)
    RETURNING *
  `;

  const { rows } = await pool.query(query, [team_id, player_id]);
  return rows[0];
};

// Removes a player from a team. Returns the updated row.
module.exports.removePlayer = async (team_id, player_id) => {
  const query = `
    DELETE FROM fantasy_team_players
    WHERE team_id = $1
    AND player_id = $2
    RETURNING *
  `;

  const { rows } = await pool.query(query, [team_id, player_id]);
  return rows[0];
};

module.exports.getByTeam = async (team_id) => {
  const query = `
    SELECT p.* FROM players p
    JOIN fantasy_team_players ftp ON p.player_id = ftp.player_id
    WHERE ftp.team_id = $1
  `;
  const { rows } = await pool.query(query, [team_id]);
  return rows;
};