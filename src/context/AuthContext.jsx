import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../services/firebase';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

/**
 * status: 'loading' | 'ready' | 'error' | 'unconfigured'
 * profile: null (زائر) أو { role: 'student'|'staff', name, seatNo? | courseCode? }
 */
export function AuthProvider({ children }) {
  const [state, setState] = useState({
    status: isFirebaseConfigured ? 'loading' : 'unconfigured',
    uid: null,
    profile: null,
    error: null,
  });

  const loadProfile = useCallback(async (uid) => {
    try {
      authService.seedDefaultStudents().catch(() => {});
      const profile = await authService.readProfile(uid);
      setState({ status: 'ready', uid, profile, error: null });
    } catch (e) {
      setState({ status: 'error', uid, profile: null, error: e });
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    return authService.watchAuth(async (user) => {
      if (!user) {
        try {
          await authService.ensureSession();
        } catch (e) {
          setState({ status: 'error', uid: null, profile: null, error: e });
        }
        return;
      }
      await loadProfile(user.uid);
    });
  }, [loadProfile]);

  const actions = useMemo(
    () => ({
      loginStudent: async (name, seat) => {
        const p = await authService.loginStudent(name, seat);
        setState((s) => ({ ...s, profile: p }));
        return p;
      },
      loginStaff: async (name, courseId, password, staffRole) => {
        const p = await authService.loginStaff(name, courseId, password, staffRole);
        setState((s) => ({ ...s, profile: p }));
        return p;
      },
      logout: async () => {
        await authService.logout();
        setState((s) => ({ ...s, profile: null }));
      },
    }),
    [],
  );

  const value = useMemo(() => ({ ...state, role: state.profile?.role || null, ...actions }), [state, actions]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
