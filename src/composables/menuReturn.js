// Screens reached from more than one menu (My Games is in Openings and in
// Learn & My Games) go back, on Done, to the menu they were opened from.
// Kept for this visit only; with none known, the screen's usual menu.

const cameFromMenu = {}

// a menu notes where it sent the player
export function openedFrom(screen, menu) {
  cameFromMenu[screen] = menu
}

// the menu to go back to from a screen
export function menuToReturnTo(screen, usual) {
  return cameFromMenu[screen] || usual
}
