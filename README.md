# BLASIDON OS 2.0.0

A terminal-only, static browser experience built with HTML, CSS, and vanilla JavaScript. No dashboard, framework, build step, backend, or server-side command execution is included.

## Run locally

Open `index.html` in a modern browser, or optionally run `python -m http.server 8000` from this directory.

## Features

- Full-screen terminal interface with command history, arrow-key navigation, Tab autocomplete, and quick-run commands.
- Browser-based command interpreter with system information, utility, social, and novelty commands.
- Playable Snake, Tic-Tac-Toe, Number Guess, Rock Paper Scissors, Reaction Test, and Hangman.
- Local game scores and theme preferences.
- Green, amber, and ice themes; optional interface sounds.
- Responsive layout, monochrome boot sequence, lock screen and animated desktop unlock.
- Desktop taskbar with visitor-local date and time (single clock display).
- Settings with system, games, appearance and release history views.
- Local music player with the two supplied MP3 tracks, playback, track selection, seeking and volume.

## Commands

`help`, `clear`, `about`, `whoami`, `date`, `time`, `neofetch`, `history`, `banner`, `echo`, `matrix`, `theme [green|amber|ice]`, `exit`, `games`, `ownedgames`, `gameanalytics`, `topgames`, `mostplayed`, `leastplayed`, `highestachievement`, `mostachievements`, `lowcompletion`, `unplayed`, `ownedinfo [game name]`, `steam`, `achievements`, `randomgame`, `gameinfo [name]`, `tictactoe`, `snake`, `guess`, `rps`, `reaction`, `hangman`, `leaderboard`, `discord`, `socials`, `contact`, `projects`, `skills`, `joke`, `quote`, `roll [sides]`, `flip`, `8ball [question]`, `hack`, `ascii`, `riddle`, `answer [text]`, `uptime`.

`hack` is a fictional animation only. Commands execute inside the browser and cannot access the operating-system shell.

## Privacy

The site is static and has no backend, visitor counter, guestbook, or comment system. Theme preferences, command history, and game records may be stored in the browser's local storage. No data is submitted to this project or its hosting provider by the site code.

## Static deployment

Deploy this directory as the site root on GitHub Pages, Cloudflare Pages, Netlify, or Vercel. No build command is required.


## Updating your owned games

Your owned-game library is stored separately in `js/gaming-data.js`. Edit the `window.BladisonOwnedGames` array to add, remove, or update games. Each entry uses:

- `name`: game title
- `minutesPlayed`: total minutes played, or `null` if not provided
- `lastPlayed`: last-played text, or `null` if not provided
- `achievements`: `{ unlocked, total }`, or `null` if not provided

The terminal calculates rankings and achievement percentages from this file. Missing playtime is kept distinct from confirmed zero playtime. No prices are stored or displayed.

Owned-library commands: `ownedgames`, `gameanalytics`, `topgames`, `mostplayed`, `leastplayed`, `highestachievement`, `mostachievements`, `lowcompletion`, `unplayed`, and `ownedinfo [game name]`.


## Personal data

Personal profile information extracted from the supplied source page is stored separately in `js/profile-data.js`. Edit that file to update the profile data without changing the terminal command logic. Available commands: `profile`, `loadout`, `favorites`, `character`, `philosophy`, and `plan`.

The terminal occupies the full viewport; the page contains no dashboard or additional site sections.


## Version 1.0.3

- Removed redundant lock-screen and topbar clocks; the taskbar is the single date/time display and uses the visitor's local device timezone.
- Refined the sign-in screen and added a smooth crossfade/zoom transition into the desktop.
- Disabled text selection across the desktop UI while preserving selection and copying in the terminal.
- Expanded Settings with System, Games, Appearance and Updates tabs. Theme and sound preferences are saved locally.
- Added a desktop/taskbar Music app with two supplied MP3 files and standard playback controls.
- Updated the system version to 1.0.1 (build BLD-101).

## Music library

The supplied tracks are stored in `assets/music/`. To replace or add music, place MP3 files in that folder and update the `tracks` array in `js/main.js`.


## Version 1.0.3

- Restored the original monochrome radial/grid desktop wallpaper; the later character wallpaper is no longer used.
- Replaced the sign-in card with a full-screen, tablet-inspired lock screen showing the local date, large local time and NOIR profile image. Any key or pointer press unlocks the desktop.
- Moved the Music window into the desktop layer and hardened its open/close handling so both desktop and taskbar launchers work.
- Application windows can be dragged by their title bars and brought to the front when selected.
- The terminal workspace is sized within the desktop area and remains above the taskbar.
- Settings, About and Music windows have responsive maximum sizes and scrollable content.
- Added live battery percentage and charging state using the browser Battery Status API where the visitor's browser exposes it. Unsupported browsers hide the indicator rather than showing an invented value.


## Version 1.0.1
- Terminal minimize preserves the live session and restores it unchanged.
- Terminal Exit clears the visible session, current input, and saved command history.
- Maximize and restore only resize the terminal window.
- Set the current system version and build label to 1.0.1 / BLD-101.
- Refined desktop window dragging with animation-frame-coalesced pointer movement and compositor transforms for smoother motion.



## Version 1.0.3

- Restored the original monochrome radial/grid desktop wallpaper; the later character wallpaper is no longer used.
- Replaced the sign-in card with a full-screen, tablet-inspired lock screen showing the local date, large local time and NOIR profile image. Any key or pointer press unlocks the desktop.
- Moved the Music window into the desktop layer and hardened its open/close handling so both desktop and taskbar launchers work.
- Application windows can be dragged by their title bars and brought to the front when selected.
- The terminal workspace is sized within the desktop area and remains above the taskbar.
- Settings, About and Music windows have responsive maximum sizes and scrollable content.
- Added live battery percentage and charging state using the browser Battery Status API where the visitor's browser exposes it. Unsupported browsers hide the indicator rather than showing an invented value.


## Version 2.0.0
- Added the requested shell command reference to terminal help.
- Made terminal sizing responsive to phone and desktop viewport dimensions.
- Consolidated terminal-only frame rules; other application windows and terminal command internals remain unchanged.
