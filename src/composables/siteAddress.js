// The free Verbal Chess is at two addresses: verbalchess.github.io and, from January 2027,
// www.verbalchess.fun (which was Classic's). What the app says or links to is the one it was
// opened at; anywhere else (a copy, the store apps' pages, a development machine), github.io.
// Each address keeps its own data in the browser, so a player should stay on one.

const AT_FUN = /^(www\.)?verbalchess\.fun$/.test(location.hostname) && import.meta.env.VITE_STANDALONE == "yes"

export const SITE_HOST = AT_FUN ? "www.verbalchess.fun" : "verbalchess.github.io"
export const SITE_ADDRESS = "https://" + SITE_HOST + "/"
