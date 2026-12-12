# Cloud Coaster

A 360° Three.js roller coaster through a floating animal parade. The route climbs the Conservatory Lift, takes a big drop into five consecutive vertical loops, continues through two patterned tunnels and the rooftop gardens, then eases to a stop at Cloud Nine Station.

| Control | Action |
| --- | --- |
| Move the mouse | Glance slightly around the current view |
| Drag, swipe, or arrow keys | Look around |
| Scroll up, pinch out, or press + | Look farther along the track |
| Scroll down, pinch in, or press − | Return toward the seat |
| Reset view or R | Face forward from the seat |
| Pause or Space | Pause or resume |
| Stop at station | Hold the train when it next reaches the platform |
| Depart station | Continue after a requested stop |

Serve this directory over HTTP with any static server. GitHub Pages can publish it from the root of the `main` branch. The site includes its own copy of Three.js and fonts and runs in browsers with WebGL 2.

The interface and station sign use Helvetica with Helvetica Neue and Arial fallbacks. Run `node scripts/bake-clouds.mjs` to regenerate the cloud textures.

Visual reference [Otherworldly 360° Theme Ride by MELT](https://www.behance.net/gallery/25566433/Its-like-Pixar-On-acid-Otherworldly-VR-Experience). Ride references [Max & Moritz by Efteling and MACK Rides](https://www.mack-rides.com/references/max-and-moritz) and [Olympia Looping by Barth](https://olympialooping.de/). The in-app start and braking profiles are animation curves for this fictional ride.

Three.js is distributed under its MIT license. The six animated land animals and fish used alongside the original sculptures come from these CC0 Quaternius packs.

- [Ultimate Animated Animal Pack](https://quaternius.com/packs/ultimateanimatedanimals.html)
- [Animated Cute Fish Pack](https://quaternius.com/packs/cutefish.html)
