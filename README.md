# MimoraMundo

**A scroll-driven 3D world for a YouTube channel that helps kids with autism learn through play.**

![React 19](https://img.shields.io/badge/React-19-0b262d?logo=react)
![Vite 8](https://img.shields.io/badge/Vite-8-0b262d?logo=vite)
![Three.js](https://img.shields.io/badge/Three.js-0.187-0b262d?logo=threedotjs)
![GSAP 3](https://img.shields.io/badge/GSAP-3-0b262d?logo=greensock)

## Table of Contents

- [Overview](#overview)
- [Project Objectives](#project-objectives)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [UI/UX Design](#uiux-design)
- [Project Architecture](#project-architecture)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Screenshots & Preview](#screenshots--preview)
- [Video Presentation](#video-presentation)
- [Performance & Optimization](#performance--optimization)
- [Responsive Design](#responsive-design)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

## Overview

MimoraMundo is the website of the [MimoraMundo YouTube channel](https://www.youtube.com/@MimoraMundo), a safe and loving world of educational videos for kids with autism and their families.

Visitors travel through a night-time toy tower. Scrolling moves the camera past the characters, up to an opening roof, down to a toy globe, around a ring of video posters and along a gallery of friends. Three further pages present the channel, its videos and an interactive playroom.

The cast is four toy explorers with light-up visors for faces: the leader, the painter, the thinker and the dreamer. The site contains no animals or animal characters, including in the poster artwork.

The site is a client-side single-page application. It has no backend, database or user accounts.

## Project Objectives

- Present the channel through a memorable, explorable 3D experience.
- Lead parents, caregivers and children to the right video quickly.
- Respect sensory needs with gentle pacing, optional sound and a calmer motion setting.
- Offer small activities that reflect the channel's themes: shapes, feelings, breathing and music.
- Remain usable and smooth on desktop, tablet and mobile screens.

## Features

### Pages

| Page | Route | Content |
| --- | --- | --- |
| Home | `/` | The scroll journey through the six levels of the tower, closing with a call to subscribe |
| About | `/about` | The channel's purpose, its audience, key figures and longer episodes |
| Videos | `/videos` | Six selected videos in a grid or list, plus three longer episodes |
| Playroom | `/playroom` | A 3D room with four interactive activities |

The **Contact** tab leads to the closing section of the home page, which links to the YouTube channel.

### Interactive 3D world

- Four characters with animated LED faces that blink, follow the pointer in key scenes, and hop when tapped
- Extruded 3D letters for the title that arrive one by one, tip over under the pointer and scatter on scroll
- A swarm of about 4,200 light particles that redraws itself as a ring, a heart, a symbol for each theme and a closing heart
- A toy train circling the globe and paper planes gliding below the roof
- Hero and gallery characters that change expression when selected
- A cosmic portal above the tower roof: five turning rings held by fixed struts, toy shapes floating through, a stream of light dust and a slow vortex behind a planet. The rings assemble as the roof opens, lean with the pointer, and send a wave of light up the tunnel when the portal is tapped.
- A toy globe that opens when its button is held, by pointer or keyboard
- Curved video posters that open a detail panel
- A level navigator for moving directly between sections
- A camera that leans into a poster when it is opened

### Hidden stars

Seven stars are hidden across the tower and the playroom. Tapping one catches it. The star counter in the top bar shows progress. Pressing the counter leads to the next star, or catches it when it is already in view, so the hunt also works from the keyboard. Finding every star changes the closing scene and, unless calm mode is on, releases confetti. Progress is kept only for the current visit.

### Video panel

- Title, summary, topic, audience, length and suggestions to try at home
- Opens with a circular wipe that starts where the visitor pressed
- Playback inside the page or on YouTube
- Keyboard support: `Esc` closes the panel and `Tab` stays within it

### Playroom activities

| Activity | Interaction |
| --- | --- |
| Match the shapes | Move a circle, square, triangle and star to their places |
| Faces and feelings | Choose one of six feelings for the character to express |
| Breathe with the tent | Follow a light through four seconds in and six seconds out |
| Play the xylophone | Tap eight bars to play notes |

### Comfort controls

- **Calm mode** slows ambient movement. It is enabled from the start when the device requests reduced motion.
- **Sound** is off by default. Ambient audio and notes are generated in the browser.
- On devices with a precise pointer, a ring follows the cursor and names what a tap will do, and buttons lean slightly towards it.

## Technologies Used

| Technology | Version | Role |
| --- | --- | --- |
| [React](https://react.dev) | 19.3 | User interface |
| [Vite](https://vite.dev) | 8.4 | Development server and production build |
| [Three.js](https://threejs.org) | 0.187 | 3D rendering |
| [React Three Fiber](https://r3f.docs.pmnd.rs) | 9.8 | React renderer for Three.js |
| [Drei](https://github.com/pmndrs/drei) | 10.7 | 3D text, textures, lighting environment and performance monitoring |
| [React Postprocessing](https://github.com/pmndrs/react-postprocessing) and [postprocessing](https://github.com/pmndrs/postprocessing) | 3.2 and 6.39 | Bloom, a custom lens effect, tone mapping and SMAA edge smoothing |
| [GSAP](https://gsap.com) with ScrollTrigger | 3.15 | Scroll timeline, transitions and interface motion |
| [Lenis](https://github.com/darkroomengineering/lenis) | 1.3 | Smooth scrolling |
| [Zustand](https://zustand.docs.pmnd.rs) | 5.1 | Shared application state |
| [React Router](https://reactrouter.com) | 7.18 | Client-side routing |
| [Fontsource](https://fontsource.org) | 5.3 | Self-hosted fonts |

The project also uses modern JavaScript, GLSL shaders, plain CSS, the Canvas API and the Web Audio API.

## UI/UX Design

The structure and pacing take inspiration from [screenagers.io](https://screenagers.io/). The 3D world, characters, content and code are an original implementation shaped around the channel's identity.

**Colour palette**

| Colour | Value | Use |
| --- | --- | --- |
| Night | `#06181d` | Background |
| Deep teal | `#0b262d` | Panels and navigation |
| Cream | `#fff1df` | Main text |
| Apricot | `#ffb27a` | Accents and primary actions |
| Red | `#d63b34` | Subscribe action |

**Typography**

| Typeface | Use |
| --- | --- |
| Unbounded | Headings and 3D letters (outlines stored in `src/data/letters.json`) |
| Onest | Body text and controls |
| DM Mono | Counters and video lengths |

**Accessibility**

- Semantic navigation, labelled controls and visible keyboard focus
- Focus moves into the video panel when it opens and returns when it closes
- On-screen buttons for shape matching and feelings, alongside their 3D objects
- CSS transitions shortened when reduced motion is requested

## Project Architecture

One persistent 3D canvas sits behind every page, so changing route moves to another part of the same world without rebuilding the scene.

```mermaid
flowchart LR
    Data[data: content and timing] --> Pages[pages and ui]
    Data --> Story[story: scroll timeline]
    Scroll[Lenis and ScrollTrigger] --> Story
    Story --> World[world.js: per-frame values]
    Pages <--> Store[Zustand stores]
    Story --> Store
    World --> Scene[scene: React Three Fiber]
    Store <--> Scene
```

| Layer | Responsibility |
| --- | --- |
| `data` | Video content, captions, level timing and playroom stations |
| `story` | A single timeline linking scroll position to camera and captions |
| `lib/world.js` | Fast-changing values read on every frame without React re-renders |
| `lib/store.js`, `lib/play.js` | Interface state such as the open video, calm mode and playroom progress |
| `scene` | Camera, lights, characters, environments, particles and effects |
| `pages`, `ui` | Routes, navigation, loader, panels and transitions |

## Installation

### Prerequisites

- Node.js `20.19+` or `22.12+`, as required by the installed version of Vite
- npm
- A modern browser with WebGL 2 support

### Install the dependencies

From the project root:

```bash
npm install
```

## Getting Started

Start the development server:

```bash
npm run dev
```

Then open `http://localhost:5202`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server on port 5202 |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |

Run `npm run build` before `npm run preview`.

## Project Structure

```text
mimoramundo/
├── public/
│   ├── fonts/            # Font used by the 3D text
│   ├── posts/            # Video posters and the group picture
│   └── mark.svg          # Site icon
├── src/
│   ├── data/             # Videos, story timing and playroom settings
│   ├── lib/              # State, geometry, textures, faces, audio and scroll
│   ├── pages/            # Home, About, Videos and Playroom
│   ├── scene/            # 3D scene components
│   ├── story/            # Home page scroll timeline
│   ├── styles/           # Global stylesheet
│   ├── ui/               # Shared interface components
│   ├── App.jsx           # Routes and application shell
│   └── main.jsx          # Entry point
├── scripts/
│   └── clean_posters.py  # Rebuilds the posters with every animal painted out
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Configuration

No environment variables or API keys are required.

| To change | Edit |
| --- | --- |
| Videos, episodes, links and tips | `src/data/videos.js` |
| Captions, themes, characters' text and level timing | `src/data/story.js` |
| Home page camera movement | `src/story/timeline.js` |
| Playroom stations and camera framing | `src/data/playroom.js` |
| Character models and colours | `src/lib/friendGeometry.js` |
| Hidden star places and hints | `src/data/stars.js` |
| Particle shapes and when they appear | `src/scene/Swarm.jsx` |
| Portal rings, floating shapes and vortex | `src/scene/Portal.jsx` |
| Bloom and lens effects | `src/scene/Effects.jsx` |
| Character expressions | `src/lib/face.js` |
| Page colours and layout | `src/styles/site.css` |
| Channel figures | `src/pages/About.jsx` |
| Development port | `package.json` and `vite.config.js` |

Each poster in `public/posts/` is named after its video `id`, for example `calm.webp`. The posters are made from the channel thumbnails by `scripts/clean_posters.py`, which replaces the animals in them with objects such as a sun, a lamp and plants. It needs Python with Pillow, NumPy and OpenCV:

```bash
python scripts/clean_posters.py <folder with the original thumbnails>
```

**Deployment:** the contents of `dist/` can be served by a static host from the root of a domain. Configure the host to return `index.html` for unknown paths so that `/about`, `/videos` and `/playroom` can be opened directly.

## Screenshots & Preview

Interface screenshots are not yet included in the repository. The images below are used by the site: a group picture rendered from its closing scene, and the six video posters.

![The four MimoraMundo characters floating around a heart of light](public/posts/crew.webp)

| Homework Transitions | My School Day | Gentle Shapes |
| :---: | :---: | :---: |
| ![Homework Transitions poster](public/posts/homework.webp) | ![My School Day poster](public/posts/school.webp) | ![Gentle Shapes poster](public/posts/shapes.webp) |
| **Calming a Meltdown** | **Potty Training** | **Sensory Play** |
| ![Calming a Meltdown poster](public/posts/calm.webp) | ![Potty Training poster](public/posts/potty.webp) | ![Sensory Play poster](public/posts/sensory.webp) |

To explore the full interface, follow [Getting Started](#getting-started).

## Video Presentation

A video walkthrough of the website is not yet available. The channel videos featured on the site can be watched on YouTube:

| Video | Length |
| --- | --- |
| [Homework Transitions Without Battles](https://www.youtube.com/watch?v=dEjGrxlAwWw) | 0:47 |
| [My School Day](https://www.youtube.com/watch?v=jfSegfqLMqM) | 1:08 |
| [Gentle Shapes Matching Game](https://www.youtube.com/watch?v=YPiSW8NNL68) | 0:39 |
| [How to Calm an Autistic Child During a Meltdown](https://www.youtube.com/watch?v=tv0l11HtsRo) | 2:50 |
| [Autism Potty Training Social Story](https://www.youtube.com/watch?v=07zkrmyH9O4) | 1:24 |
| [Sensory Play Ideas for Autism](https://www.youtube.com/watch?v=impcU9oSEXY) | 2:50 |
| [Episode 1: The Magical World of Colors](https://www.youtube.com/watch?v=f-l5I0npeW0) | 5:58 |
| [Episode 2: Learning Our Emotions](https://www.youtube.com/watch?v=aTaE5k-C4cU) | 6:06 |
| [Episode 3: The Magical World of Numbers](https://www.youtube.com/watch?v=oOne8ri9iQg) | 7:52 |

## Performance & Optimization

- **No model downloads:** characters and environments are generated in code.
- **Fewer draw calls:** static geometry is merged, while shelf toys and lights are instanced.
- **Selective rendering:** major sections are drawn only when needed.
- **Adaptive quality:** pixel ratio is capped at 1.5. When the frame rate drops, it is lowered first, then the lens effects are switched off, then it is lowered again.
- **Light post-processing:** SMAA replaces multisampled antialiasing, which was too costly on integrated graphics.
- **Prepared shaders:** materials are compiled and drawn once, for the effects pipeline, behind the loading screen to reduce stutter.
- **GPU particles:** the swarm moves entirely in a shader; the processor only updates its targets when the shape changes.
- **Stable lighting:** the main lights change intensity while their number stays constant.
- **Code splitting:** the 3D scene loads separately from the interface.
- **Compressed images:** posters and artwork use WebP.
- **On-demand video:** the YouTube player loads only after a visitor presses play.

Measured in Chrome on a laptop with Intel UHD integrated graphics at 1440×810, in development mode: 32 to 78 frames per second inside the tower, 60 in the playroom and above 140 in the closing scene.

## Responsive Design

The layout adapts to width, height and orientation:

| Context | Adaptation |
| --- | --- |
| Up to 900 px wide | Single-column video panel and a simplified video grid |
| Portrait tablets and phones | Text panels move below the characters, with wider camera framing |
| Up to 640 px wide | Full-width navigation, compact controls and stacked content |
| Up to 430 px wide | The logo shows the mark only, to leave room for the star counter and switches |
| Short landscape screens | Reduced spacing and secondary text |

On touch screens, the first tap expands the level navigator and the second selects a level.

## Security

- The application has no backend, authentication, forms or stored user data.
- The application code sets no cookies and does not use local storage. Star progress lives in memory only.
- No API keys or secrets are needed.
- Fonts are served with the site, not from a third-party service.
- Videos use YouTube's `youtube-nocookie.com` embed domain and load only on request. YouTube's own policies apply once playback begins.
- External links that open a new tab use `rel="noreferrer"`.

Security headers such as a Content Security Policy are not configured in the project and should be set on the hosting platform. Run `npm audit` regularly to check dependencies for known vulnerabilities.

## Future Improvements

The following ideas are not yet implemented:

- Interface screenshots and a video walkthrough
- Remembering found stars between visits, with the visitor's consent
- Automated tests for navigation, the video panel and the playroom
- Additional interface languages
- Automatic updates for channel figures and recent videos
- A fallback experience for devices without WebGL
- Social sharing metadata

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
