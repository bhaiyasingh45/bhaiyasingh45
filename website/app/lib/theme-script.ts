export const themeStorageKey = "bs-theme";

// Inline <head> script from the root layout: applies a saved theme before first paint, so a
// visitor who chose the dark theme never sees a light flash (Next "preventing flash" guide).
// Light is the default (ADR 0027): visitors who never toggled get the server-rendered light theme.
export const themeScript = `(function(){try{var t=localStorage.getItem("${themeStorageKey}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
