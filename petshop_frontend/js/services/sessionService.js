const SESSION_KEY= "farleys_session";

export function saveSession(sessionData) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
}

export function getSession() {
    const storedSession= localStorage.getItem(SESSION_KEY);
    if (!storedSession) {return null;}
    try {
        return JSON.parse(storedSession);
    } catch {
        clearSession();
        return null;
    }
}

export function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

export function isLogged() {
    const session= getSession();
    return Boolean(session?.access_token);
}