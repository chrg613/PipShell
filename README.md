# PipShell 2

PipShell runs a real terminal and an optional transparent desktop dancer. Choose **Relay** to alternate between Miku and Teto every two seconds, **Duet** for both at once, or **Miku**, **Teto** or **Pip** to keep one dancer on screen. The character menu is next to the speaker. The new artwork is a chibi interpretation of two user-supplied reference stills, animated with original choreography. The original video, its audio and the screenshots are not embedded.

## Try it on a Mac

Unzip the project somewhere you intend to keep it, such as ~/Developer/PipShell. Use Node.js 22.12 or newer and npm. Node 24 is a good choice. Open Terminal in that folder and run

```sh
zsh Launch.command
```

This installs dependencies locally if needed, then starts Electron. The first run needs internet access. Keep the initiating Terminal open. For a manual install, run `npm ci` and `npm start`. The separate HTML preview runs offline with simulated commands. It never launches a local shell.

## Play

- Drag and release quickly to throw. Pause before dropping to let gravity take over. The dancer tilts, squashes on impact, loses speed, then hops home. Catch the dancer in the air or press Escape to recall.
- Press **⌘ D** to detach or dock. The detached window stays on top, including when the main window is minimized. Hover over the dancer and click the return arrow to dock. Movement stays within the work area of the display where the floating window opened. To change displays, dock, move the terminal, then detach.
- Click for a celebration. Right-click to cycle between dance, idle and nap. The speaker enables an original 120 BPM loop. The sliders adjust text, dancer size, bounce, scenery, visibility and automatic naps.
- **⌘ T** creates a tab, **⌘ W** closes one, **⌘ 1–9** switches tabs and **⌘ K** clears scrollback. Use Ctrl+Shift in place of ⌘ on Linux.
- In zsh, try `echo hello`, then `false`. The second command returns an unsuccessful status without changing any files. For poses use `pipsh dance`, `pipsh nap`, `pipsh idle`, `pipsh yay` or `pipsh oops`.

Each tab opens a real interactive shell in your home directory with your account permissions. PipShell adds per-session zsh hooks, sourcing your own .zshenv and .zshrc without editing them. It does not start a login shell. Custom configurations that replace startup hooks may interfere with command reactions. It stores appearance preferences locally. Shell history follows your own configuration. No network listener is opened.

## Optional Finder and Dock integration

After trying the terminal, quit it. Keep this source folder in its permanent location. Run

```sh
zsh Install-Mac.command
```

This creates and opens a local launcher at **~/Applications/PipShell.app** using macOS osacompile. Drag the launcher to the Dock for quick access. It uses the Electron binary in this project and will stop working if you move or delete the folder. If a launcher already exists the installer stops. Move the old launcher aside before reinstalling. To uninstall, quit the app and remove the launcher. Startup output from the launcher goes to ~/Library/Logs/PipShell.log. No login item or administrator access is needed. This is a source project with a local launcher, not a notarized application bundle.

## Local Codex handoff

Open this project directory in Codex on the Mac. Suggested first instruction

> Read README.md. Verify Node and npm, launch PipShell with zsh Launch.command, and run npm test. Wait for me to try Relay, Duet, throw, return, terminal input, and ⌘ D. Verify that the detached window respects the menu bar and Dock. After I confirm, install the Finder launcher with zsh Install-Mac.command and test reopening it. Do not upload until I request the GitHub step.

For the later GitHub step, sign into the intended account with GitHub CLI and ensure Git has a commit identity. Run from the extracted folder after testing

```sh
zsh Publish-Private.command --after-mac-test
```

The script checks the signed-in account, runs tests, lists the exact source files, and asks you to type the destination before creating and pushing a **private** PipShell repository. It refuses to run inside an existing Git worktree or overwrite an existing repository. It excludes node_modules, credentials, exports, logs and screenshots. If the folder is already in a worktree, let local Codex inspect the existing repository and remotes first. Keep character and artist permissions in mind before making any later public release.

## Development

- **app/flight.js** uses a 95 ms release velocity window, a bounded 120 Hz substep, gravity, restitution, floor friction, and a smooth return arc. Browser and desktop share the solver.
- **app/duet.js** draws separate eyes, curved fingers, sleeves, hair, clothing, and legs. **app/pip.js** preserves the original character. **app/sky.js** paints the city, and **app/sound.js** schedules the theme.
- **app/ui.js** manages the character state, xterm.js and demo commands. **main.js** manages Electron windows, PTYs and display bounds. **preload.js** exposes a limited IPC bridge. Keep the hidden startup files inside **shell/**.
- `npm test` runs throw tests at five frame rates, then a real isolated zsh PTY test. `npm run preview` builds a self-contained HTML demo.
- Tested on headless Linux with Chromium, Electron and zsh. Real macOS window behavior, Finder launch and Apple Silicon dependency installation require a local test. Other systems without /bin/zsh fall back to the environment shell without zsh reactions.
