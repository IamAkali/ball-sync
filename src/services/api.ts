import type { AuthResponse } from '../types/index';

const BASE_URL = 'https://app-test.fastfix.net.ru/hiring/api/v1';

export async function getAuthToken(roomId?: string): Promise<AuthResponse> {
  const response = await fetch(`${BASE_URL}/auth/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ room_id: roomId }),
  });

  if (!response.ok) {
    throw new Error(`Auth failed: ${response.status}`);
  }

  return response.json();
}
