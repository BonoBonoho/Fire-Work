const MAX_PER_SESSION = 20;
const sessions = new Map();

export function appendConversation(sessionId, item) {
  if (!sessionId) return;
  const prev = sessions.get(sessionId) || [];
  const next = [...prev, item].slice(-MAX_PER_SESSION);
  sessions.set(sessionId, next);
}

export function getConversation(sessionId) {
  if (!sessionId) return [];
  return sessions.get(sessionId) || [];
}
