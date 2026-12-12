# Cloud Coaster

A 360° Three.js roller coaster through a circus garden built around a giant tree. The route climbs the Conservatory Lift, drops into one vertical loop, winds around the tree for two and a half turns, and threads through patterned tunnels and the Parade Avenue before braking at Cloud Nine Station. Toy View pulls back to an orbiting view of the park with tilt-shift focus.

| Control | Action |
| --- | --- |
| Move the mouse | Glance slightly around the current view |
| Drag, swipe, or arrow keys | Look around |
| Scroll up, pinch out, or press + | Look farther along the track |
| Scroll down, pinch in, or press − | Return toward the seat |
| Toy View / Onboard or V | Switch between the full park and the front seat |
| Drag and scroll in Toy View | Orbit and zoom around the miniature park |
| Reset view or R | Restore the current camera's starting position |
| Pause or Space | Pause or resume |
| Stop at station | Hold the train when it next reaches the platform |
| Depart station | Continue after a requested stop |

Serve this directory over HTTP with any static server. GitHub Pages can publish it from the root of the `main` branch. The site includes its own copy of Three.js and fonts and runs in browsers with WebGL 2.

The interface and station sign use Helvetica with Helvetica Neue and Arial fallbacks. Run `node scripts/bake-clouds.mjs` to regenerate the cloud textures.

Visual reference [Otherworldly 360° Theme Ride by MELT](https://www.behance.net/gallery/25566433/Its-like-Pixar-On-acid-Otherworldly-VR-Experience). Ride references [Max & Moritz by Efteling and MACK Rides](https://www.mack-rides.com/references/max-and-moritz) and [Olympia Looping by Barth](https://olympialooping.de/). The in-app start and braking profiles are animation curves for this fictional ride.

Three.js is distributed under its MIT license. The four animated land animals used alongside the original sculptures come from this CC0 Quaternius pack.

- [Ultimate Animated Animal Pack](https://quaternius.com/packs/ultimateanimatedanimals.html)
