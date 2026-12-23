# Frame Loader Animation: Design & Implementation Report

## Overview

The Frame loading animation turns the existing camera/film-card logo into a short
visual sequence instead of showing a generic spinner. It is used for page-data
loading and form submissions, so the same recognizable brand cue appears
consistently wherever the app is waiting.

## Logo implementation

- The logo is embedded directly as inline SVG in
  `src/components/Loading.jsx`; it is not loaded as an image or external file.
- It retains the existing `64 × 64` viewBox, dark rounded tile, angled shadow
  frame, main frame, aperture, four viewfinder ticks, focus rings, reticle, and
  lower film-card details.
- SVG parts that move independently have descriptive classes so GSAP can
  target the tile, viewfinder ticks, focus mechanism, and indicator dot.
- The angled shadow frame keeps its original `rotate(-5 33 32)` transform on
  a wrapper group, so animation never replaces that SVG transform.
- The existing logo component and favicon are left unchanged.

## Why these animation choices

1. **Tile reveal:** The dark rounded tile scales gently from 94% to its original
   size around the SVG center and fades in without drifting.
2. **Viewfinder assembly:** Four ticks enter from their own corners and snap
   into their original positions with `expo.out`; the static frame details fade
   in without changing their SVG geometry.
3. **Focus motion:** The focus ring, center, and reticle rotate together around
   `svgOrigin: "32 32"`. The outer tile stays upright.
4. **Camera signal:** The lower film-card dot pulses in opacity and scale. A
   separate blurred Electric Cyan (`#00f0ff`) glow behind the logo pulses softly
   without applying an animated filter to the SVG.
5. **Loop:** For regular loading states, the pieces ease back to their initial
   offsets and opacity before repeating. When `onComplete` is supplied, the
   sequence plays once and calls the latest callback.

## Runtime and reuse

- `useRef` scopes GSAP selectors to this loader instance; `gsap.context()` and
  `ctx.revert()` clean up animations when React unmounts or StrictMode replays
  effects. `onComplete` is kept in a ref so changing its function identity does
  not restart the timeline.
- With no `onComplete` callback, the animation loops for loading states. If
  `onComplete` is supplied, it plays once and calls the callback when that cycle
  finishes, which suits an intro loader.
- `className` allows callers to add styling classes. The fixed, centered,
  full-screen black overlay keeps the mark prominent and covers the screen
  consistently on different routes.
- The wrapper uses `role="status"` and an `aria-label`; the decorative SVG is
  hidden from assistive technology to avoid announcing its individual shapes.
- `gsap.matchMedia()` honors `prefers-reduced-motion` by showing the complete
  static logo rather than running the choreography.

## Where it is used

- **Feed:** replaces the “Accessing Archive” spinner while posts load.
- **UserProfile:** replaces the plain “Loading...” response while the profile
  request is pending.
- **CreatePost:** displays while authentication is checked and while a post is
  being published.
- **Auth:** displays while a sign-in or registration request is pending.

Browser-native lazy image loading is not changed; it does not use a custom
loading screen.

## Verification

The frontend passes `npm run lint` and `npm run build`.
