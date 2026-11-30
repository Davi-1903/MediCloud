import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GET, setAccessToken, tryRefresh } from '../api/user';

const AuthenticatedContext = createContext({
    isAuthenticated: false,
    isLoading: true,
    role: null,
    user: null,
    login: () => {},
    logout: () => {},
});

export function AuthenticatedProvider({ children }) {
    const [isAuthenticated, setAuthenticated] = useState(false);
    const [role, setRole] = useState(null);
    const [user, setUser] = useState(null);
    const [isLoading, setLoading] = useState(true);

    const clearSession = useCallback(() => {
        setAccessToken(null);
        setRole(null);
        setUser(null);
        setAuthenticated(false);
    }, []);

    const login = useCallback(
        async ({ token, role }) => {
            setAccessToken(token);

            try {
                const response = await GET('/api/user/');
                if (response.status !== 200) {
                    throw new Error(response.detail ?? 'Não foi possível carregar o usuário');
                }

                setRole(role);
                const currentUser = { ...response };
                delete currentUser.status;
                console.log(currentUser)
                setUser(currentUser);
                setAuthenticated(true);
            } catch (error) {
                clearSession();
                throw error;
            }
        },
        [clearSession],
    );

    const logout = useCallback(async () => {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
        clearSession();
    }, [clearSession]);

    useEffect(() => {
        tryRefresh()
            .then(async data => {
                if (data?.token) await login(data);
                else clearSession();
            })
            .catch(clearSession)
            .finally(() => setLoading(false));
    }, [clearSession, login]);

    return (
        <AuthenticatedContext.Provider value={{ isAuthenticated, isLoading, role, user, login, logout }}>
            {children}
        </AuthenticatedContext.Provider>
    );
}

export function useAuthenticated() {
    return useContext(AuthenticatedContext);
}
