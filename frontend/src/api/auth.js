import client from './client';

export async function login(username, password) {
  const { data } = await client.post('/token/', { username, password });
  return data;
}

export async function register({ username, email, password }) {
  await client.post('/register/', { username, email, password });
  return login(username, password);
}
