// PageTransitionCurtain covers the screen for about this long after a route change
const CURTAIN_MS = 650;

let navigatedAt = -Infinity;

export const markNavigation = () => {
  navigatedAt = performance.now();
};

/** Extra delay so entrances play after the page curtain opens, not behind it. */
export const curtainDelay = () => Math.max(0, Math.round(navigatedAt + CURTAIN_MS - performance.now()));
