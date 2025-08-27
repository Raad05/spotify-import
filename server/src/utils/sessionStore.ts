import { UserSession } from "../types";

export const userSessions = new Map<string, UserSession>();

export const getAccessToken = (sessionId: string): string | undefined => {
  const session = userSessions.get(sessionId);
  return session?.accessToken;
};
