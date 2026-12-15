# BLASIDONS TERMINAL

A terminal-only, static browser experience built with HTML, CSS, and vanilla JavaScript. No dashboard, framework, build step, backend, or server-side command execution is included.

## Run locally

Open `index.html` in a modern browser, or optionally run `python -m http.server 8000` from this directory.

## Features

- Full-screen terminal interface with command history, arrow-key navigation, Tab autocomplete, and quick-run commands.
- Browser-based command interpreter with system information, utility, social, and novelty commands.
- Playable Snake, Tic-Tac-Toe, Number Guess, Rock Paper Scissors, Reaction Test, and Hangman.
- Local game scores and theme preferences.
- Green, amber, and ice themes; optional interface sounds.
- Responsive layout and boot sequence.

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
