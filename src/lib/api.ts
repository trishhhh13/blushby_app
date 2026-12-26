const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL || 'https://blushby-be-1.onrender.com'
).replace(/\/+$/, '');

export interface UserProfile {
  id: string;
  email?: string | null;
  username: string;
  full_name?: string | null;
  gender: string;
  age: number;
  country?: string | null;
  preferred_gender?: string | null;
  preferred_age_min?: number | null;
  preferred_age_max?: number | null;
  preferred_countries: string[];
  avoided_countries: string[];
  bio?: string | null;
  hobbies: string[];
  relationship_intent?: string | null;
  coins_balance: number;
  hype_points: number;
}

export interface AuthResponse {
  access_token?: string | null;
  refresh_token?: string | null;
  email_confirmation_required?: boolean;
  user?: UserProfile | null;
}

export interface LetterPeerSummary {
  id: string;
  username: string;
  full_name?: string | null;
  country?: string | null;
  bio?: string | null;
}

export interface ApiLetter {
  id: string;
  sender_id: string;
  recipient_id?: string | null;
  message: string;
  letter_color: string;
  envelope_color: string;
  shine_effect: 'none' | 'shimmer' | 'starlight' | 'iridescent';
  mood_stamp: string;
  status: 'in_transit' | 'delivered' | 'recalled';
  is_opened: boolean;
  created_at: string;
  sender?: LetterPeerSummary | null;
  recipient?: LetterPeerSummary | null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data?.detail;
    const message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((item: any) => item.msg || String(item)).join(', ')
          : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export function loginUser(payload: { email: string; password: string }) {
  return request<AuthResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function signupUser(payload: {
  email: string;
  password: string;
  username: string;
  full_name?: string | null;
  gender: string;
  age: number;
  country?: string | null;
  preferred_gender: string;
}) {
  return request<AuthResponse>('/api/v1/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function forgotPassword(email: string) {
  return request<{ ok: boolean; detail: string }>('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(accessToken: string, newPassword: string) {
  return request<{ ok: boolean; detail: string }>('/api/v1/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ access_token: accessToken, new_password: newPassword }),
  });
}

export function fetchCurrentUser(accessToken: string) {
  return request<UserProfile>('/api/v1/users/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function updateCurrentUser(
  accessToken: string,
  payload: {
    username: string;
    full_name?: string | null;
    gender: string;
    age: number;
    country?: string | null;
    preferred_gender?: string | null;
    preferred_age_min?: number | null;
    preferred_age_max?: number | null;
    preferred_countries?: string[];
    avoided_countries?: string[];
    bio?: string | null;
    hobbies?: string[];
    relationship_intent?: string | null;
  }
) {
  return request<UserProfile>('/api/v1/users/me', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export function deleteCurrentUser(accessToken: string) {
  return request<{ deleted: boolean }>('/api/v1/users/me', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function sendLetter(
  accessToken: string,
  payload: {
    message: string;
    letter_color: string;
    envelope_color: string;
    shine_effect: 'none' | 'shimmer' | 'starlight' | 'iridescent';
    mood_stamp: string;
  }
) {
  return request<ApiLetter>('/api/v1/letters', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export function fetchInboxLetters(accessToken: string) {
  return request<ApiLetter[]>('/api/v1/letters/inbox', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function fetchSentLetters(accessToken: string) {
  return request<ApiLetter[]>('/api/v1/letters/sent', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function openInboxLetter(accessToken: string, letterId: string) {
  return request<ApiLetter>(`/api/v1/letters/${letterId}/open`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function acceptInboxLetter(accessToken: string, letterId: string) {
  return request<{ conversation_id: string }>(`/api/v1/letters/${letterId}/accept`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function recallSentLetter(accessToken: string, letterId: string) {
  return request<{ recalled: boolean; status: string; detail: string }>(
    `/api/v1/letters/${letterId}/recall`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
}

export interface MatchFindResponse {
  conversation_id: string;
  alias: string;
  initials: string;
  city: string;
  vibe: string;
  color: string;
}

export interface ApiChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  from_me: boolean;
  text: string;
  is_read: boolean;
  created_at: string;
}

export interface ApiConversationSummary {
  id: string;
  peer_name: string;
  peer_initials: string;
  peer_color: string;
  is_anonymous: boolean;
  latest_message?: string | null;
  latest_at?: string | null;
  unread_count: number;
}

export interface ApiConversationDetail {
  id: string;
  peer_name: string;
  peer_initials: string;
  peer_color: string;
  is_anonymous: boolean;
  messages: ApiChatMessage[];
}

export function findAnonymousMatch(accessToken: string) {
  return request<MatchFindResponse>('/api/v1/matches/find', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function fetchConversations(accessToken: string) {
  return request<ApiConversationSummary[]>('/api/v1/chats', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function fetchConversationDetail(accessToken: string, conversationId: string) {
  return request<ApiConversationDetail>(`/api/v1/chats/${conversationId}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function sendChatMessage(accessToken: string, conversationId: string, text: string) {
  return request<ApiChatMessage>(`/api/v1/chats/${conversationId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ text }),
  });
}

export function leaveAnonymousChat(accessToken: string, conversationId: string) {
  return request<void>(`/api/v1/chats/${conversationId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
