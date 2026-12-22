"use client";

/**
 * Client-side store for the demonstration. State persists to localStorage so
 * the walkthrough survives refreshes and role switches in the same browser.
 *
 * Supabase-ready: all reads go through `state`, all writes go through the
 * domain functions in lib/domain.js. To go live, replace `load`/`persist`
 * with Supabase queries (see supabase/schema.sql) and call the same rules
 * from Postgres functions guarded by row-level security.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import * as domain from "./domain";
import { buildSeed } from "./seed";
import { visibleVisits } from "./permissions";
import { todayISO, uid } from "./utils";

const STORAGE_KEY = "nasspass:data:v1";
const SESSION_KEY = "nasspass:session:v1";

const StoreContext = createContext(null);

function load() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // A seed from a previous day would leave "today" empty: reseed.
      if (parsed?.version === 1 && parsed.seededOn === todayISO()) return parsed;
    }
  } catch {}
  return buildSeed();
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(null);
  const [sessionUserId, setSessionUserId] = useState(null);
  const stateRef = useRef(null);

  useEffect(() => {
    const initial = load();
    stateRef.current = initial;
    // Hydrate from the browser only after mount so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(initial);
    setSessionUserId(window.localStorage.getItem(SESSION_KEY));

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        const next = JSON.parse(e.newValue);
        stateRef.current = next;
        setState(next);
      }
      if (e.key === SESSION_KEY) setSessionUserId(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const user = useMemo(
    () => state?.users.find((u) => u.id === sessionUserId && u.status === "active") ?? null,
    [state, sessionUserId],
  );

  /** Run a domain action as the signed-in user. Returns { ok, error, visit }. */
  const run = useCallback(
    (fn, ...args) => {
      const current = stateRef.current;
      const actor = current?.users.find((u) => u.id === window.localStorage.getItem(SESSION_KEY));
      if (!actor) return { ok: false, error: "Your session has ended. Please sign in again." };
      try {
        const result = fn(current, actor, ...args);
        const nextState = result.state ?? result;
        commit(nextState);
        return { ok: true, visit: result.visit };
      } catch (err) {
        if (err instanceof domain.DomainError) return { ok: false, error: err.message };
        throw err;
      }
    },
    [commit],
  );

  const actions = useMemo(
    () => ({
      signIn(userId) {
        const current = stateRef.current;
        const u = current.users.find((x) => x.id === userId);
        if (!u || u.status !== "active") return { ok: false, error: "This account is suspended. Contact the ICT Directorate." };
        window.localStorage.setItem(SESSION_KEY, userId);
        setSessionUserId(userId);
        commit({
          ...current,
          audit: [
            ...current.audit,
            { id: uid("aud"), at: new Date().toISOString(), actorId: u.id, action: "session.login", visitId: null, visitRef: null, subject: u.name, postId: u.postId ?? null, details: `Signed in as ${u.role}` },
          ],
        });
        return { ok: true, user: u };
      },
      signOut() {
        window.localStorage.removeItem(SESSION_KEY);
        setSessionUserId(null);
      },
      resetDemo() {
        commit(buildSeed());
      },
      register: (input) => run(domain.registerVisitor, input),
      update: (id, input) => run(domain.updateVisitor, id, input),
      cancel: (id, reason) => run(domain.cancelVisitor, id, reason),
      admit: (id, verification) => run(domain.admitVisitor, id, verification),
      checkOut: (id) => run(domain.checkOutVisitor, id),
      saveUser: (input) => run(domain.saveUser, input),
      savePost: (input) => run(domain.savePost, input),
      saveOffice: (input) => run(domain.saveOffice, input),
      saveSettings: (input) => run(domain.saveSettings, input),
    }),
    [commit, run],
  );

  const value = useMemo(() => ({ state, user, ready: state !== null, actions }), [state, user, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

/** Lookup helpers bound to current state. */
export function useLookups() {
  const { state } = useStore();
  return useMemo(() => {
    const byId = (list) => Object.fromEntries((list ?? []).map((x) => [x.id, x]));
    const users = byId(state?.users);
    const offices = byId(state?.offices);
    const posts = byId(state?.posts);
    return {
      users,
      offices,
      posts,
      userName: (id) => users[id]?.name ?? "—",
      officeName: (id) => offices[id]?.name ?? "—",
      postName: (id) => (id ? posts[id]?.name ?? "—" : "Any entrance"),
    };
  }, [state]);
}

/** Visits the signed-in user is permitted to see. */
export function useVisibleVisits() {
  const { state, user } = useStore();
  return useMemo(() => {
    if (!state || !user) return [];
    if (user.role === "security" && !state.settings.restrictOfficersToPost) return state.visits;
    return visibleVisits(user, state.visits);
  }, [state, user]);
}
