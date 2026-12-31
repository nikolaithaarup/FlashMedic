export type NavigationProceed = () => void;
export type NavigationGuard = (proceed: NavigationProceed) => void;

/** Stable registration, fresh screen callback after each committed render. */
export function createLatestNavigationGuard(initial: NavigationGuard) {
  let latest = initial;
  return {
    request: (proceed: NavigationProceed) => latest(proceed),
    update: (next: NavigationGuard) => { latest = next; },
  };
}

/** Scoped guards also invalidate an async exit after its screen has unmounted. */
export function createNavigationGuardRegistry() {
  const guards = new Map<symbol, NavigationGuard>();
  const latest = () => Array.from(guards.entries()).at(-1);

  const register = (guard: NavigationGuard) => {
    const scope = Symbol("navigation-guard");
    guards.set(scope, guard);
    return () => { guards.delete(scope); };
  };

  const request = (navigate: NavigationProceed) => {
    const active = latest();
    let proceeded = false;
    const proceed = () => {
      if (proceeded || (active && latest()?.[0] !== active[0])) return;
      proceeded = true;
      navigate();
    };
    if (active) active[1](proceed);
    else proceed();
  };

  return { register, request, active: () => guards.size>0 };
}
