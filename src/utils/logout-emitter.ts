type LogoutCallback = () => void;

let listener: LogoutCallback | null = null;

export function subscribeToLogout(cb: LogoutCallback) {
  listener = cb;
}

export function emitLogout() {
  if (listener) listener();
}
