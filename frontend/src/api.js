const API = '/api';

export async function login(username, password) {
    const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ username, password })
    });

    return response.json();
}

export async function register(username, password) {
    const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ username, password })
    });

    return response.json();
}

export async function getMe() {
    const response = await fetch(`${API}/auth/me`, {
        credentials: 'include'
    });

    return response.json();
}

export async function logout() {
    await fetch(`${API}/auth/logout`, {
        method: 'DELETE',
        credentials: 'include'
    });
}

export async function getPlayers() {
    const response = await fetch(`${API}/players`, {
        credentials: 'include'
    });

    return response.json();
}

export async function getTeams() {
    const response = await fetch(`${API}/teams`, {
        credentials: 'include'
    });

    return response.json();
}

export async function createTeam(team_name, formation) {
    const response = await fetch(`${API}/teams`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
            team_name,
            formation
        })
    });

    return response.json();
}

export async function addPlayer(team_id, player_id) {
    const response = await fetch(`/api/teams/${team_id}/players`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ player_id })
    });

    return response.json();
}