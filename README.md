# ZAVRYNTA — Create Beyond Limits

ZAVRYNTA is an original, local-first creative editing workspace. It uses browser-native media APIs and traditional image/audio/video processing; it does not depend on paid AI APIs, require an account, or upload editing drafts to a ZAVRYNTA backend.

## Open the product

- **Official download website:** `index.html`
- **Creative editing workspace:** `studio.html`

The download website is intentionally separate from the editing application. The installed PWA opens the creative workspace.

## Implemented features

- **Photo editor:** local image import, brightness/contrast/saturation/warmth/blur adjustments, filter presets, rotate/flip, aspect ratios, text and watermark overlays, PNG/JPEG/WebP export.
- **Video editor:** local video preview, trim start/end, playback speed, brightness/contrast/saturation, volume/mute, rotate, filter presets, text/watermark overlays, browser-supported WebM/MP4 export.
- **Local project manager:** Save, reopen and autosave projects in IndexedDB on the current device.
- **Portable project backup:** Export and import a `.zavrynta.json` file containing the edit timeline, settings, overlays and embedded media. Large backups can require substantial device memory.
- **Color Grade Preset Manager:** Four built-in looks plus custom local presets. Save, apply, delete, import and export reusable `.zvgrade.json` files. Presets include HSL, RGB Curves, Color Wheels and imported LUT data.
- **Color Wheels:** Per-clip Shadows, Midtones and Highlights tint controls, each with hue and strength.
- **RGB Curves:** Master, Red, Green and Blue tone curves with editable black/mid/white input and output controls. Curves are applied with 256-entry lookup tables.
- **HSL Color Mixer:** Independent hue, saturation and luminance adjustments for red, orange, yellow, green, cyan, blue, purple and magenta ranges.
- **3D LUT import:** Import supported 17³ or 33³ `.cube` LUTs per clip. The browser parses the cube data locally and applies trilinear 3D lookup.
- **Unified color pipeline:** HSL → RGB Curves → 3D LUT → Color Wheels, including masked clips. Pixel processing runs locally on CPU Canvas with a 960-pixel working-dimension cap; complex grades can reduce mobile preview and export performance. Temperature and tint remain creative overlays rather than RAW-grade white balance.
- **Export controls:** Choose 480p/720p/1080p, 24/30/60 fps, Standard/High/Maximum target video bitrate, and Auto/WebM/MP4 output where the browser supports the selected recorder MIME type. Actual codec, bitrate and frame delivery remain browser/encoder dependent; higher settings increase memory, heat and render time on phones.
- **Multi-clip timeline:** sequential video/image clips, drag reordering, per-clip trim/speed/color settings, music/audio tracks with volume and offsets, timed text overlays with entrance animation, crossfade/wipe/zoom/cut transitions, landscape/portrait/square canvas and 480p/720p/1080p browser rendering.
- **Creator tools:** caption structures, deterministic idea prompts, topic-based hashtag starter sets, content planner, post designer and searchable local content library.
- **Workspace:** local JSON backup/restore, theme settings, responsive layout and PWA shell.

## Local development

Serve the repository over HTTPS or localhost, then open `studio.html`. Opening files directly with `file://` may disable service-worker and PWA functionality.

## GitHub Pages deployment

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source and save.
3. The workflow in `.github/workflows/pages.yml` checks JavaScript syntax and required application assets, then deploys on pushes to `main`.
4. The public homepage remains the official download page. The editor is available at `/studio.html`.

## Data and privacy

- Creator drafts, planner items and brand settings are stored in browser `localStorage`.
- Editing media is processed locally in the browser; it is not uploaded to a ZAVRYNTA backend.
- Data does not sync across devices and can be lost when browser site data is cleared.
- Use Workspace Settings to export/import a JSON backup.
- See [Privacy](privacy.html) and [Terms](terms.html).

## Current editing boundaries — read before relying on a feature

- The editor supports four composited visual lanes (V1–V4), independently positioned and overlapping clips, plus separate timed title and audio lanes. It is a four-lane browser compositor, not an unlimited-track desktop NLE.
- Timeline export is real-time browser rendering, not a native professional render engine. Keep the page open; long or high-resolution projects may exceed phone memory or performance limits.
- Export formats and codecs depend on MediaRecorder/browser support. Auto selects a supported format (preferring WebM); explicit WebM or MP4 selection is validated before recording, and MP4 is not guaranteed on every browser.
- The current project includes a 2D transform/effect keyframe graph, but does not include chroma key, automated object tracking, automatic speech captions, optical-flow interpolation, cloud project sync or native GPU rendering.
- Offline transcription of imported media and AI background removal are not included. Live browser-based microphone captions are available when the browser supports Web Speech Recognition. No paid AI APIs are used.
- There is no account system, cloud sync, payment processing, subscription enforcement or social-network publishing. Do not advertise paid plans or collect payments until access control, billing, refunds and customer support are implemented.
- Hashtag suggestions are curated starter ideas, not live trend rankings.

## Technology

Vanilla HTML, CSS and JavaScript. No build step and no secret keys in the frontend.

## Project saving and keyframe animation

The Media Studio timeline now supports browser-local project persistence through IndexedDB. Use **Save project** to create a named local project, **Open project** to restore a saved project, and **New project** to start a separate workspace. Imported media blobs, clip settings, audio settings, text overlays, transition choice and clip keyframes are stored locally. A debounced autosave updates the active project while editing. Browser storage is device- and browser-specific; export a browser backup where available and keep original media files.

Clip animation supports keyframed Position X/Y, Scale, Rotation, Opacity and supported effect properties, with Linear, Ease In, Ease Out, Ease In Out, Smooth and Hold interpolation. Keyframes are evaluated in local clip playback time and applied to preview and browser recording. The SVG graph edits 2D value-over-time curves; this is not a 3D or node-based animation system.

## Visual keyframe graph

The clip animation panel includes an SVG curve view for Position X/Y, Scale, Rotation and Opacity. Drag graph points to adjust keyframe time and value. Cubic Bezier interpolation is supported by the local keyframe engine, with editable X1/Y1/X2/Y2 control points. The graph is a 2D value-over-time editor; it is not a full node graph or 3D camera editor.

## Vector clip masks

The clip settings panel supports None, Rectangle, Rounded Rectangle, Circle, Ellipse, Diamond and Freeform polygon masks, inverted masks, inset, and feather/soft edges (0–80 px). Masks are applied by the Canvas 2D renderer for preview and browser recording. Keyframed inset, feather and rounded-corner radius are supported. Static freeform masks accept editable cubic Bezier control handles; animated mask path topology is not implemented.

## Clip blend modes

Clip properties include Canvas blend modes: Normal (source-over), Multiply, Screen, Overlay, Darken, Lighten, Color Dodge, Color Burn, Hard Light, Soft Light, Difference and Exclusion. Each clip stores its selected mode locally. Results depend on visual lane order, with higher-numbered lanes composited above lower-numbered lanes.

Mask edge feathering is available per clip (0–80 px). It uses an offscreen alpha-compositing pass; high feather values and high-resolution footage increase memory and render cost, especially on mobile devices.

## Audio fades

Audio tracks now have editable fade-in and fade-out durations (0–10 seconds). Preview and recording playback apply a per-frame volume envelope and stop playback at the selected source end time. The current audio track model remains a single sequential audio item list rather than a full multi-bus mixer.

## Effects engine

Clip-level effect controls now include Gaussian-style Canvas blur, grayscale, sepia, hue rotation, invert, glow and vignette, alongside brightness, contrast and saturation. The filter stack and overlays are rendered in the same clip drawing path used by preview and browser recording/export. Blur and color filters use the browser Canvas 2D filter implementation; glow and vignette are lightweight radial-gradient overlays.

All seven new effect parameters can also be animated from the visual keyframe graph. Effects are local, non-destructive clip properties and are included in project serialization. Advanced GPU effects such as true convolution sharpening, optical motion blur, chromatic aberration and temporal denoising are not part of this engine yet.

## Multi-track timeline

The editor now supports four independently composited visual lanes (V1–V4). Each clip has a timeline start time and a lane selector, so clips can overlap instead of being forced into one sequential strip. Preview and browser recording/export composite all active clips in lane order, with higher-numbered lanes drawn above lower-numbered lanes. The timeline overview displays each clip's position and duration, and selecting a block opens its clip settings.

Audio clips also have an independent timeline start, source in-point, out-point, volume, and fade controls. Multiple audio clips can overlap and are mixed by the browser's media playback while the canvas is recorded.

The timeline supports pointer/touch repositioning of visual and audio clips, a decoded audio waveform, audio-volume keyframes, draggable markers and a time ruler. Ripple Delete removes a visual clip and shifts following clips, titles, audio and timeline markers earlier; Ripple Following shifts later content when a clip's duration changes. This is a basic ripple workflow; complex overlapping edits and multi-selection ripple remain limited.
Clip editing includes source-time splitting for video and duration splitting for still images. Clips can be split at a numeric source-time point or directly at the current timeline playhead.

## Interactive timeline editing

The visual timeline now has a movable playhead scrubber, a timeline zoom control, magnetic snapping to nearby clip edges, and pointer/touch dragging for visual clips. Video/image clips can be repositioned directly on their lane; audio clips have a separate draggable A1 lane. Preview can begin at the selected playhead time and the playhead follows playback.

Undo and Redo controls maintain up to 60 in-memory timeline history states for edits reflected through the timeline render cycle, including clip/audio placement, clip edits, split, and removal. The history is limited to the current editing session and is not a persistent cross-session undo journal.

## Audio waveforms and ripple editing

Audio files are decoded locally with the browser Web Audio API to calculate a compact peak envelope, which is drawn directly inside the audio timeline clip. The waveform is generated on import; if decoding is unavailable or the browser rejects the format, the audio clip remains usable without the waveform.

Ripple Delete removes the selected visual clip and shifts later clips, title overlays, and audio clips earlier by the removed timeline duration. Clip settings also include an optional Ripple Following control: when enabled, changing a clip's duration shifts later material across visual, title, and audio lanes by the duration difference. This is a basic timeline ripple operation; overlapping clip edge cases and advanced multi-selection ripple behavior still need additional refinement.

## Configurable clip transitions

The timeline transition selector now controls actual compositing for adjacent overlapping clips on the same visual track. Crossfade blends outgoing and incoming clips; Wipe reveals the incoming clip from left to right; Zoom scales the incoming clip into place; Cut switches without a transition. Transition duration is configurable from 0.1 to 3 seconds and is saved with the local project. These transitions require the clips to overlap on the same visual lane; they do not automatically create overlap or move clips, and transitions between separate tracks are not inferred.

## Text and graphics typography controls

Text overlays support selectable font families (Arial, Georgia, Impact, Verdana, Trebuchet MS, and Courier New), regular/bold/black weight, left/center/right alignment, adjustable outline color and width, shadow color and blur, and letter spacing where the browser canvas implementation supports it. Existing entrance animations and timing remain available. These settings are stored as overlay properties in the project data and are included in in-session undo/redo history.


## Export controls and render cancellation

The render panel offers resolution, frame-rate, bitrate, and container selection (Auto, WebM, or MP4 when the browser exposes a compatible MediaRecorder MIME type). Auto prefers supported WebM codecs before MP4. Explicit format choices are checked before recording; unsupported formats are rejected with a message. Actual codecs, frame pacing, and output quality depend on the device and browser implementation.

During rendering, progress reports elapsed/total time, percentage, and an approximate remaining-time estimate. Cancel render stops the recording loop, pauses active timeline media, stops the capture stream, and restores the editor controls. Rendering is real-time browser capture, so the page must remain open and long/high-resolution projects may be demanding on mobile devices.


### Audio track controls

Each audio track now has independent **Mute** and **Solo** toggles in the track list. Muted tracks remain in the project but are silent; when one or more tracks are soloed, only soloed and unmuted tracks are audible. These settings are saved with local projects and portable `.zavrynta.json` backups, and can be changed while preview playback is running.


### Portable backup import safety

Portable project imports validate the backup format and media payloads before writing to local storage. Imports are limited to 300 visual clips, 100 audio tracks, 1,000 title overlays, 250 MB per media file, and 280 MB total decoded media. Invalid Base64 payloads and malformed clip/audio records are rejected with an error instead of being silently accepted.


### Looping audio tracks

Audio tracks can be set to **Loop this track through the project** from the audio editor. Loop playback continues until the project timeline ends, respects the track's source in/out points (including trimmed loops), applies fade-in only at the beginning, and applies fade-out at the end of the project. The loop flag is saved in local projects and portable backups, and participates in timeline undo/redo.


### Audio volume automation

Each audio track supports **volume keyframes**. Move the timeline playhead to the desired point, set the track's Volume slider, and choose **Set volume keyframe at playhead**. Add multiple points to create volume ramps or dips; the existing keyframe interpolation engine evaluates them during preview and export. Keyframe times are relative to the audio track's timeline start. For looping audio, the automation pattern repeats with the source loop, while the track's fade-in remains at the beginning and fade-out remains at the project end. Clear volume keyframes removes only the volume automation for that audio track. Automation is stored with local projects and portable backups and is included in timeline undo/redo.


### Audio volume automation

Open an audio track editor and add volume points at times measured from the track's timeline start. Points support Linear, Ease In, Ease Out, Ease In Out, Smooth, and Hold interpolation. Points can be updated at the same timestamp or removed individually. During preview and render, the keyframed gain is combined with the track's base volume, mute/solo state, and fade envelope. Automation points are included in local saves, portable project backups, and timeline undo/redo.


### Timeline markers

Use the Marker name field and **＋ Marker** to place a named cue at the current playhead. Markers appear in a dedicated MARK lane above the video tracks. Select a marker to seek the preview to its exact time; use its × control to remove it. Up to 500 markers are supported per project. Markers are saved locally, included in portable project backups, restored when a project is opened, and supported by timeline undo/redo.

Markers can also be dragged horizontally to reposition them. When Snap is enabled, nearby video clip edges attract the marker within 0.18 seconds. Dragging works with pointer and touch input; moving a marker updates the saved project and is recorded in timeline undo/redo.


### Timeline keyboard shortcuts

- **Space:** start or stop sequence preview.
- **Left / Right Arrow:** move the playhead by one frame (1/30 second).
- **Shift + Left / Right:** move the playhead by one second.
- **M:** add a marker at the current playhead position.
- **Ctrl/Cmd + Z:** undo the last timeline edit.
- **Ctrl/Cmd + Shift + Z** or **Ctrl/Cmd + Y:** redo.

Shortcuts are ignored while typing in input fields, text areas, selects, or editable content.


### Timeline time ruler

A time ruler appears above the marker and clip lanes. It selects a readable tick interval based on project duration, caps the visible tick count, and lets you tap or click a time label to move the playhead and seek active preview playback.


### Rename timeline markers

Double-click or double-tap a marker label to rename it. Labels are trimmed to 50 characters, an empty label falls back to “Marker”, and changes are saved locally and included in timeline undo/redo.


### Duplicate timeline clips

The clip editor includes a Duplicate clip action. It creates a new clip with a unique ID, retains its media reference and editing settings (including keyframes, masks, grading, LUT, and effects), and places it immediately after the source clip on the same track. The project visual-clip limit is enforced.


### Video clip audio fades

Video clips expose independent audio Fade In and Fade Out controls (0–10 seconds). The envelope is applied during sequence playback and browser-based recording, scaled by the clip's audio volume. Values are saved in project data and portable backups, and included in timeline undo/redo history.


### Video clip audio mute

The video clip editor includes a Mute clip audio checkbox. It independently disables the selected video's embedded audio during preview and recording without affecting its picture or separate audio tracks. The setting is stored in project data and portable backups, retained when splitting video clips, and included in timeline history.


### Video clip audio volume automation

Each video clip has independent embedded-audio volume keyframes in its clip editor. Add or update points by clip-relative time, choose linear/eased/hold interpolation, and remove individual points. Automation is evaluated during preview and browser recording, multiplied by the clip's audio fade envelope, and bypassed when the clip audio is muted. Points are saved in local projects and portable backups; splitting a video keeps earlier points on the first segment and shifts later points to the second segment's local timeline.


## Video clip audio automation

Each video clip has independent embedded-audio volume keyframes in its clip editor. Add or update points by clip-relative time, choose linear/eased/hold interpolation, and remove individual points. Automation is evaluated during preview and browser recording, multiplied by the clip audio fade envelope, and bypassed when clip audio is muted. Points are stored in local projects and portable backups; splitting a video keeps earlier points on the first segment and shifts later points to the second segment's local timeline.


## Chroma key / green-screen removal

Visual clip settings include an optional Chroma Key processor with a selectable key color, tolerance, edge softness, edge shrink and spill suppression. It removes matching pixels by reducing alpha in the Canvas pixel pipeline, so transparent areas reveal lower visual lanes and are also included in browser recording. It works with the color pipeline and masks. Processing is CPU-based and can be demanding on large clips or mobile devices; footage with uneven lighting or complex hair/transparency may need manual tuning. Spill suppression reduces residual color contamination around semi-transparent edges. This is color-distance keying, not AI subject isolation, hair-aware segmentation or a professional matte-refinement system.


## Subtitle interchange (SRT)

Use **Import SRT** in the timeline toolbar to convert standard SubRip cues into editable title layers. The importer accepts comma or dot millisecond separators, multiline cue text, validates time ranges and enforces the 1,000 title-layer limit. Imported subtitles use a readable bottom-aligned style and remain editable like other text layers. **Export SRT** converts the project's timed text layers into a UTF-8 SRT file. This is subtitle-file interchange; live microphone captions are also available where the browser supports Web Speech Recognition, but imported-file offline transcription is not included.


### Subtitle timeline lane
Imported SRT cues appear in a dedicated SUB lane beneath the audio lanes. Select a cue to open its existing text-layer editor, or drag it horizontally to retime the cue while preserving its duration. Dragging uses the timeline snap setting and updates the saved project; this is manual subtitle timing/editing, not automatic speech recognition.


### Split at playhead
Select a visual clip, move the playhead inside its visible timeline range, and use **Split at playhead**. Video clips convert the timeline position back to source time using the clip speed; still images split at their relative timeline time. The command reuses the clip split workflow so the existing split metadata and keyframe handling are retained. The playhead must be at least 0.05 seconds from either clip edge.

### Custom video playback speed
Video clips accept continuous playback speeds from 0.1× to 4× in 0.05× increments, instead of only a small fixed preset list. The value is clamped before saving and is used by preview playback, source-time mapping, and split-at-playhead calculations. This is forward playback; reverse playback is not included.

### Video track visibility
Each visual lane V1–V4 has a visibility toggle. Hidden tracks are excluded from preview and render compositing while their clips remain editable on the timeline. Track visibility is stored in the local project and restored when reopening it; it is also included in undo/redo snapshots.

### Video track audio mute
Each visual lane V1–V4 has an independent audio mute control for embedded video sound. Muting a lane keeps its picture visible but silences audio from every video clip on that lane, including during active playback. The setting is saved in local projects and included in undo/redo history.


Track-level controls are available on every V1–V4 lane: visibility hides the lane from compositing, while the independent audio-mute control silences embedded video sound without hiding its picture. Both states are persisted and included in undo/redo history.

### Video track solo
Each V1–V4 lane includes a Solo control. One or multiple soloed lanes keep their embedded video audio audible while other visual lanes remain visible but muted. Solo state is saved with the local project and restored by undo/redo.

### Video track locking
V1–V4 lanes have independent lock controls. A locked lane blocks clip editing, dragging, splitting, normal delete, and ripple delete until unlocked. Moving clips onto a locked destination lane is also blocked. Lock state is included in local project saves, portable project backups, and undo/redo history.

## Live speech captions
The timeline includes a Live captions control powered by the browser's Web Speech Recognition API when available. It listens through the device microphone, converts final recognition results into editable subtitle text layers, and places them on the timeline from the moment listening began. Microphone permission is required; browser, language, network and device support vary. This is live microphone transcription, not offline transcription of an imported media file. Stop listening when finished.

## Scene cut detection
Select a video clip and choose Detect scenes. The editor samples low-resolution frames at half-second intervals, compares luminance changes, and adds timeline markers where likely hard cuts occur. It restores the clip's original playback position and paused/playing state after scanning. This is a lightweight cut detector, not semantic scene understanding; fast motion, flashes and fades can create false positives, and gradual transitions may be missed.

## Animated masks
The clip editor can keyframe mask inset and feather over time using the same interpolation engine as transform animation. Add multiple points for either property, choose an easing mode, and preview or render the changing mask. Mask shape and Bezier control-point topology remain static during playback; animated path topology is not included.

## Object tracking (template matching)
Video clip settings include a lightweight object tracker. Set the target center in the first frame, then run tracking to scan sampled frames, search a local neighborhood for the closest grayscale image patch, and create smoothed position X/Y keyframes that counter-move the clip to keep the target near its original screen point. The tracker samples at the selected interval, caps a pass at 300 samples, and reports when the target is lost. It is classical CPU template matching, not an AI detector or segmentation model; fast motion, occlusion, scene cuts, low texture and changing appearance can cause drift. Review the generated keyframes before export.

## Animated title keyframes
Text and graphic layers now support independent keyframes for horizontal/vertical position offsets, scale, rotation and opacity. Points are measured relative to each title layer's start time and support the keyframe engine's interpolation modes. These animated properties work in preview and browser recording and are stored with project backups and timeline undo/redo. Existing entrance animations and layout alignment remain available.

## Animated color grading
The clip motion/keyframe editor also exposes keyframes for brightness, contrast, saturation, exposure, vibrance, temperature and tint, alongside the existing effects. Color parameters interpolate over clip time and are applied in the same preview/recording pipeline as the static grade. Use moderate sampling on mobile devices when combining animated grades with LUTs, masks or chroma key.

Chroma-key tolerance, softness, edge shrink and spill suppression can also be animated with the clip's keyframe editor, allowing a keyed matte to adapt across changing lighting or shot conditions.

The Shadows, Midtones and Highlights color wheels can be animated independently by keyframing each wheel's hue and amount in the clip animation editor.

## Saved project manager
The Manage projects dialog lists local IndexedDB projects with last-updated time and media/layer counts. Open a project, duplicate it (including media blobs and title keyframes), or permanently delete a saved project after confirmation. The manager saves the current non-empty workspace before listing records. Project files remain local to the current browser/device unless exported as a portable backup.

## Capture processed frame
The video clip editor includes Capture processed frame as image. It seeks the selected clip to the timeline playhead when the playhead is inside that clip, draws the processed clip through the current transform, grade, mask and effects pipeline, includes active title overlays, and adds the result as a three-second still image immediately after the source clip on the same track. It captures the selected clip's processed image, not a full multi-track composite; the source video's previous playback position and play/pause state are restored afterward.

Project duplication also preserves track visibility, mute/solo/lock states, transitions, LUTs, masks, color settings and both video/audio automation points. Duplicated nested editing metadata is copied independently so later changes do not mutate the source project's settings.

## Freeform polygon masks
In addition to the built-in geometric masks, choose Freeform polygon and enter 3–32 normalized points as `x,y; x,y; ...` percentages. The polygon supports inversion, inset and feathering, and is preserved in project saves, portable backups, duplication and undo history. This is a closed polygon mask rather than a Bezier path editor.

## Per-track opacity
Each V1–V4 lane has an independent 0–100% opacity slider. It affects the visual composite in preview and recording without changing the clip's own opacity keyframes. Track opacity is saved with local projects, included in project duplication and restored by timeline undo/redo.

## Canvas background
Choose a custom solid background color for empty canvas areas and transparent media. The color is applied in preview and recording and is preserved in local projects, portable backups, project duplication and undo/redo.

Each video lane also has an independent audio-volume slider (0–100%) that multiplies the embedded audio level of clips on that track. It works during preview and recording and is saved with the project's track settings.

Project saves and portable backups retain the output canvas ratio, resolution, frame rate, bitrate and container preference. Invalid or unsupported values from older or edited backup files are normalized to safe defaults when the project opens.

The saved-project manager includes live search by project name and card metadata, so larger local project libraries are easier to browse.

Rounded-rectangle masks expose an adjustable corner radius (0–50%) and support keyframed corner-radius changes over time.

When Snap is enabled, dragging visual clips, audio clips or subtitle cues can snap to the current playhead as well as neighboring clip edges.
Track opacity and embedded-audio volume changes are also committed to the timeline undo history when the slider is released.

Freeform polygon masks also accept cubic Bezier handles. Each point can be entered as `x,y,inX,inY,outX,outY` (all normalized percentages); segments use the previous point's outgoing handle and the next point's incoming handle. Points entered as `x,y` remain straight polygon vertices.
Cancelling a render now discards the incomplete recording instead of downloading a truncated output file.
If the browser's media recorder raises an error, the render cancellation token is now set, active playback exits its render loop, and capture tracks are released; the error path no longer leaves rendering playback running in the background.
Audio waveform generation now combines all decoded channels into the displayed peak envelope and closes its temporary Web Audio context even when decoding fails.
While rendering, the editor controls are locked to prevent timeline edits from changing a render mid-flight; the Cancel render control stays active. Controls are restored after completion, cancellation, or recorder failure, and a synchronous recorder-start failure now follows the same cleanup path.
The object-tracking template-size control now normalizes to the nearest odd kernel size within its advertised 7–19 pixel range.

Timed title layers contribute to the project duration, so a title that extends beyond the final media or audio clip remains visible in preview and is included in the exported timeline.

Export now checks that MediaRecorder and canvas capture are available before starting, handles capture initialization failures, and falls back to generic WebM/MP4 MIME candidates on browsers without `MediaRecorder.isTypeSupported`.


Object tracking accepts valid edge coordinates including 0%, and converts tracked source-frame movement through the clip's contain/cover scale before writing canvas-space position keyframes. This keeps tracked subjects aligned when the source aspect ratio differs from the project canvas.


Timeline HTML encodes clip, audio, and title IDs before placing them in data attributes. This prevents project backup metadata from being interpreted as markup when restored.

Project backup import also normalizes restored title metadata, limits title animation properties and ranges, and escapes animation-key IDs in editor controls.

Media intake now enforces the same 300-clip and 100-audio-track project limits used by portable backups, and file selection passes only the file argument to import handlers.
Portable backup import validates that each embedded media file's MIME category matches its clip or audio lane, and rejects active SVG/HTML/XML image payloads before creating local media blobs.
Restoring a saved project now clamps malformed track opacity/volume and transition settings to safe defaults, and normalizes marker IDs, labels and timestamps before rendering timeline controls.
Portable project backups enforce matching 180 MB per-file and 210 MB aggregate media budgets during both export and import, keeping generated base64 JSON backups within the 300 MB import-file limit.
Photo exports using the Free canvas ratio now preserve the source image aspect ratio, account for 90°/270° rotation, and cap the longest canvas edge at 4096 pixels to avoid oversized mobile canvases. CI includes a regression test for this behavior.
Photo and video exports now size their canvases for rotated source dimensions and calculate contain-fit geometry after rotation, preventing 90°/270° exports from appearing undersized or clipped. The video editor's selected output ratio is applied during rendering.
Video frame capture now uses the same ratio, rotation, filter, text and watermark pipeline as video rendering. Text overlays respect top/center/bottom placement, and high-quality video canvases are capped at a 4096-pixel longest edge for device stability.
The video preview now renders text and ZAVRYNTA watermark overlays live, with top/center/bottom placement and scaled typography that matches the export controls.
