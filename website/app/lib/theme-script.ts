export const themeStorageKey = "bs-theme";

// Inline <head> script from the root layout: applies a saved theme before first paint, so a
// visitor who chose the light theme never sees a dark flash (Next "preventing flash" guide).
export const themeScript = `(function(){try{var t=localStorage.getItem("${themeStorageKey}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
