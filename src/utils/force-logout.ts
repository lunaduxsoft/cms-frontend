import { emitLogout } from "./logout-emitter";

export function forceLogout(redirectTo: string = "/session-timeout") {
  const lastUrl = window.location.pathname + window.location.search;

  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {}

  localStorage.setItem("lastVisitedUrl", lastUrl);

  emitLogout();

  window.location.href =
    redirectTo + "?redirectTo=" + encodeURIComponent(lastUrl);
}
