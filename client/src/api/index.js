const BASE = 'http://localhost:3001/api'

function headers(token) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
}

export async function apiGet(path, token) {
  const res = await fetch(`${BASE}${path}`, { headers: headers(token) })
  return res.json()
}

export async function apiPost(path, body, token) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify(body),
  })
  return res.json()
}

export async function apiPut(path, body, token) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify(body),
  })
  return res.json()
}

export async function apiDelete(path, token) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'DELETE',
    headers: headers(token),
  })
  return res.json()
}