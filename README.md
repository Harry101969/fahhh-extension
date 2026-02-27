# FAHHH! Error Sound 🔊

Plays the iconic **FAHHH** sound whenever errors or problems appear in your VS Code terminal or Problems panel.

## Features

- 🔴 **Diagnostics watch** — triggers when new errors appear in the Problems panel
- 💻 **Terminal watch** — triggers on error keywords in terminal output (`error`, `failed`, `traceback`, `panic`, etc.)
- 🔇 **Toggle on/off** from the status bar or Command Palette
- 🎚️ **Cooldown** to prevent sound spam
- ⚙️ Fully configurable

## Settings

| Setting | Default | Description |
|---|---|---|
| `fahhh.enabled` | `true` | Enable/disable sound |
| `fahhh.volume` | `1.0` | Volume (0.0–1.0) |
| `fahhh.triggerOnDiagnostics` | `true` | Trigger on Problems panel errors |
| `fahhh.triggerOnTerminalOutput` | `true` | Trigger on terminal error keywords |
| `fahhh.cooldownMs` | `2000` | Min ms between plays |

## Commands

- **FAHHH: Test Error Sound** — play the sound right now
- **FAHHH: Toggle Sound On/Off** — mute/unmute

## Linux Requirements

Install `mpg123` for audio playback:
```bash
sudo apt install mpg123
# or
sudo dnf install mpg123
```

## License

MIT
