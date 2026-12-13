# ZAVRYNTA Android development roadmap

## Current repository reality
The public GitHub Pages root is a download landing page. The previous browser editor assets remain in the repository, but they are not a native Android application. This Android module is a new native foundation and does not claim parity with CapCut, Alight Motion, or InShot.

## Native foundation in this branch
- Native Android application module (Kotlin).
- System document picker for local video import.
- ExoPlayer video preview.
- Media3 Transformer MP4 export.
- Export to the device Movies/ZAVRYNTA collection.
- GitHub Actions debug APK build artifact.

## Planned implementation order
1. Stabilize import, playback lifecycle, export progress, cancellation and device compatibility.
2. Build project model and local project persistence.
3. Add trim/split/clip sequencing and timeline state.
4. Add transform and color adjustment pipeline.
5. Add multi-layer timeline and keyframe interpolation.
6. Add effect stack and transition renderer.
7. Add photo editor and image export.
8. Add audio mixing, titles, masks and compositing.
9. Add project recovery, performance profiling and device QA.
10. Add signed release APK/AAB only after signing credentials are configured securely.

## Honest limitations
This foundation is not yet a full nonlinear editor. It currently imports and previews a selected video and exports it as MP4. No keyframe editor, multitrack timeline, effects marketplace, photo editor, audio mixer, AI features, subscriptions or signed production release are claimed as complete.

## Build
GitHub Actions runs gradle assembleDebug and publishes the debug APK as a workflow artifact. Debug artifacts are for testing, not Play Store distribution. A signed release requires a user-controlled signing key and protected GitHub secrets.
