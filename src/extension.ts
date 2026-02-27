import * as vscode from 'vscode';
import * as path from 'path';
import * as cp from 'child_process';
import * as os from 'os';
import * as fs from 'fs';

// ─── State ────────────────────────────────────────────────────────────────────
let lastPlayTime = 0;
let prevErrorCount = 0;
let statusBarItem: vscode.StatusBarItem;

// ─── Sound Player ─────────────────────────────────────────────────────────────
function getSoundPath(context: vscode.ExtensionContext): string {
  return context.asAbsolutePath(path.join('sounds', 'fahhhhh.mp3'));
}

function playFahhh(context: vscode.ExtensionContext): void {
  const config = vscode.workspace.getConfiguration('fahhh');
  if (!config.get<boolean>('enabled', true)) return;

  const cooldown = config.get<number>('cooldownMs', 2000);
  const now = Date.now();
  if (now - lastPlayTime < cooldown) return;
  lastPlayTime = now;

  const soundFile = getSoundPath(context);
  if (!fs.existsSync(soundFile)) {
    vscode.window.showErrorMessage(`FAHHH: Sound file not found at ${soundFile}`);
    return;
  }

  const platform = os.platform();

  try {
    if (platform === 'darwin') {
      // macOS
      cp.spawn('afplay', [soundFile], { detached: true, stdio: 'ignore' }).unref();

    } else if (platform === 'win32') {
      // Windows — PowerShell with Media.SoundPlayer (MP3 needs WMP)
      const script = `
        Add-Type -AssemblyName presentationCore;
        $player = New-Object System.Windows.Media.MediaPlayer;
        $player.Open([System.Uri]::new('${soundFile.replace(/\\/g, '\\\\')}'));
        $player.Play();
        Start-Sleep -Seconds 5;
      `;
      cp.spawn('powershell', ['-Command', script], { detached: true, stdio: 'ignore' }).unref();

    } else {
      // Linux — try multiple players in order of preference
      const players = [
        ['mpg123', ['-q', soundFile]],
        ['mpg321', ['-q', soundFile]],
        ['ffplay', ['-nodisp', '-autoexit', '-loglevel', 'quiet', soundFile]],
        ['vlc', ['--play-and-exit', '--intf', 'dummy', soundFile]],
        ['paplay', [soundFile]],        // PulseAudio (won't work for mp3 but fallback)
      ] as [string, string[]][];

      let played = false;
      for (const [cmd, args] of players) {
        try {
          cp.spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
          played = true;
          break;
        } catch {
          // try next
        }
      }

      if (!played) {
        vscode.window.showWarningMessage(
          'FAHHH: No audio player found. Install mpg123 (`sudo apt install mpg123`) to enable sounds.'
        );
      }
    }
  } catch (err) {
    console.error('[FAHHH] Error playing sound:', err);
  }
}

// ─── Status Bar ───────────────────────────────────────────────────────────────
function updateStatusBar(enabled: boolean): void {
  statusBarItem.text = enabled ? '$(unmute) FAHHH' : '$(mute) FAHHH';
  statusBarItem.tooltip = enabled ? 'FAHHH sound is ON — click to mute' : 'FAHHH sound is OFF — click to unmute';
}

// ─── Diagnostics Watcher ──────────────────────────────────────────────────────
function watchDiagnostics(context: vscode.ExtensionContext): vscode.Disposable {
  return vscode.languages.onDidChangeDiagnostics(() => {
    const config = vscode.workspace.getConfiguration('fahhh');
    if (!config.get<boolean>('triggerOnDiagnostics', true)) return;

    let errorCount = 0;
    vscode.languages.getDiagnostics().forEach(([, diags]) => {
      errorCount += diags.filter(d => d.severity === vscode.DiagnosticSeverity.Error).length;
    });

    // Only play when NEW errors appear (count went up)
    if (errorCount > prevErrorCount) {
      playFahhh(context);
    }
    prevErrorCount = errorCount;
  });
}

// ─── Terminal Watcher ─────────────────────────────────────────────────────────
// VS Code API doesn't expose terminal stdout directly, so we use the
// Terminal data write event (available since VS Code 1.68)
function watchTerminal(context: vscode.ExtensionContext): vscode.Disposable {
  const ERROR_PATTERNS = [
    /\berror\b/i,
    /\bfailed\b/i,
    /\bfatal\b/i,
    /\bexception\b/i,
    /\btraceback\b/i,
    /\bnot found\b/i,
    /\bsyntaxerror\b/i,
    /\btypeerror\b/i,
    /\bnameerror\b/i,
    /\bvalueerror\b/i,
    /\bimporterror\b/i,
    /npm ERR!/i,
    /ENOENT/,
    /EACCES/,
    /command not found/i,
    /No such file or directory/i,
    /\bpanic\b/i,       // Rust/Go
    /\baborted\b/i,
    /exit code [^0]/i,
    /\[ERROR\]/i,
    /✖|✗/,              // Common CLI error symbols
  ];

  return (vscode.window as any).onDidWriteTerminalData
    ? (vscode.window as any).onDidWriteTerminalData((e: { terminal: vscode.Terminal; data: string }) => {
        const config = vscode.workspace.getConfiguration('fahhh');
        if (!config.get<boolean>('triggerOnTerminalOutput', true)) return;

        const text = e.data;
        if (ERROR_PATTERNS.some(pattern => pattern.test(text))) {
          playFahhh(context);
        }
      })
    : { dispose: () => {} };
}

// ─── Activation ───────────────────────────────────────────────────────────────
export function activate(context: vscode.ExtensionContext): void {
  console.log('[FAHHH] Extension activated 🔊');

  // Status bar button
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBarItem.command = 'fahhh.toggleSound';
  const enabled = vscode.workspace.getConfiguration('fahhh').get<boolean>('enabled', true);
  updateStatusBar(enabled);
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  // Commands
  context.subscriptions.push(
    vscode.commands.registerCommand('fahhh.testSound', () => {
      playFahhh(context);
      vscode.window.showInformationMessage('FAHHH! 🔊');
    }),

    vscode.commands.registerCommand('fahhh.toggleSound', () => {
      const config = vscode.workspace.getConfiguration('fahhh');
      const current = config.get<boolean>('enabled', true);
      config.update('enabled', !current, vscode.ConfigurationTarget.Global);
      updateStatusBar(!current);
      vscode.window.showInformationMessage(`FAHHH sound ${!current ? 'enabled 🔊' : 'muted 🔇'}`);
    })
  );

  // Watchers
  context.subscriptions.push(
    watchDiagnostics(context),
    watchTerminal(context)
  );

  // Re-sync status bar if config changes externally
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('fahhh.enabled')) {
        const en = vscode.workspace.getConfiguration('fahhh').get<boolean>('enabled', true);
        updateStatusBar(en);
      }
    })
  );
}

export function deactivate(): void {
  console.log('[FAHHH] Extension deactivated.');
}
