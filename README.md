# Cloud Coaster

A 360° Three.js roller coaster through a floating relay field. The route climbs Signal Tower Lift, drops into Prism Tunnel, passes the Relay Field and Afterglow Tunnel, then returns to Cloud Nine Station. The train makes a short station stop every lap before departing again.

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

Visual reference [Otherworldly 360° Theme Ride by MELT](https://www.behance.net/gallery/25566433/Its-like-Pixar-On-acid-Otherworldly-VR-Experience). Three.js is distributed under its MIT license. The following Poly Haven models are [CC0](https://polyhaven.com/license) and have been repacked for the web with smaller textures.

- [Security Camera 01](https://polyhaven.com/a/security_camera_01)
- [Old Military Compressor](https://polyhaven.com/a/old_military_compressor)
- [Portable Generator](https://polyhaven.com/a/portable_generator)
- [Modular Industrial Pipes 01](https://polyhaven.com/a/modular_industrial_pipes_01)
- [Old Drill Press](https://polyhaven.com/a/old_drill_press)
