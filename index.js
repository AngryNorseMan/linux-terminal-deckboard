/**
 * Linux Terminal Extension for Deckboard
 * Execute terminal commands directly from your Deckboard
 */

const { dialog } = require('electron');
const { Extension, log, INPUT_METHOD, PLATFORMS } = require('deckboard-kit');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

class LinuxTerminalExtension extends Extension {
  constructor(props) {
    super(props);
    this.name = 'Linux Terminal';
    this.platforms = [PLATFORMS.LINUX];

    // Configuration options
    this.configs = {
      shellPath: {
        type: "text",
        name: "Shell Path",
        descriptions: "Path to shell executable (default: /bin/bash)",
        value: "/bin/bash",
      },
      workingDirectory: {
        type: "text",
        name: "Working Directory",
        descriptions: "Default working directory for commands (default: $HOME)",
        value: process.env.HOME || "/home",
      },
      timeout: {
        type: "text",
        name: "Command Timeout (ms)",
        descriptions: "Maximum time to wait for command execution (default: 30000ms)",
        value: "30000",
      },
      showNotifications: {
        type: "checkbox",
        name: "Show Notifications",
        descriptions: "Show notification dialogs for command results",
        value: true,
      },
    };

    // Predefined buttons/actions
    this.inputs = [
      {
        label: 'Execute Custom Command',
        value: 'exec-custom',
        icon: 'terminal',
        fontIcon: 'fas',
        color: '#00d084',
        input: [
          {
            label: 'Command',
            ref: 'command',
            type: INPUT_METHOD.INPUT_TEXT,
          },
          {
            label: 'Show Output',
            ref: 'showOutput',
            type: INPUT_METHOD.INPUT_SELECT,
            items: [
              { value: 'true', label: 'Yes' },
              { value: 'false', label: 'No' },
            ],
          },
        ],
      },
      {
        label: 'System Update',
        value: 'system-update',
        icon: 'sync-alt',
        fontIcon: 'fas',
        color: '#ff6b6b',
        input: [
          {
            label: 'Update Command',
            ref: 'updateCmd',
            type: INPUT_METHOD.INPUT_SELECT,
            items: [
              { value: 'apt', label: 'APT (Debian/Ubuntu)' },
              { value: 'dnf', label: 'DNF (Fedora)' },
              { value: 'pacman', label: 'Pacman (Arch)' },
              { value: 'zypper', label: 'Zypper (openSUSE)' },
            ],
          },
        ],
      },
      {
        label: 'Start Service',
        value: 'start-service',
        icon: 'play-circle',
        fontIcon: 'fas',
        color: '#4ecdc4',
        input: [
          {
            label: 'Service Name',
            ref: 'serviceName',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Stop Service',
        value: 'stop-service',
        icon: 'stop-circle',
        fontIcon: 'fas',
        color: '#ff6b6b',
        input: [
          {
            label: 'Service Name',
            ref: 'serviceName',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Restart Service',
        value: 'restart-service',
        icon: 'redo-alt',
        fontIcon: 'fas',
        color: '#ffa502',
        input: [
          {
            label: 'Service Name',
            ref: 'serviceName',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Open Application',
        value: 'open-app',
        icon: 'window-restore',
        fontIcon: 'fas',
        color: '#a29bfe',
        input: [
          {
            label: 'Application Command',
            ref: 'appCommand',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Kill Process',
        value: 'kill-process',
        icon: 'skull-crossbones',
        fontIcon: 'fas',
        color: '#ee5a6f',
        input: [
          {
            label: 'Process Name or PID',
            ref: 'processId',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Screenshot',
        value: 'screenshot',
        icon: 'camera',
        fontIcon: 'fas',
        color: '#f368e0',
        input: [
          {
            label: 'Save Path',
            ref: 'savePath',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Volume Control',
        value: 'volume',
        icon: 'volume-up',
        fontIcon: 'fas',
        color: '#48dbfb',
        input: [
          {
            label: 'Volume Level (%)',
            ref: 'volumeLevel',
            type: INPUT_METHOD.INPUT_TEXT,
          },
        ],
      },
      {
        label: 'Network Status',
        value: 'network-status',
        icon: 'network-wired',
        fontIcon: 'fas',
        color: '#26de81',
        input: [],
      },
    ];

    this.initExtension();
  }

  // Initialize extension
  initExtension() {
    log.info('Linux Terminal Extension initialized');
  }

  // Execute command with proper error handling
  async executeCommand(command, options = {}) {
    try {
      const timeout = parseInt(this.configs.timeout.value) || 30000;
      const cwd = options.cwd || this.configs.workingDirectory.value;

      log.info(`Executing command: ${command}`);

      const { stdout, stderr } = await execPromise(command, {
        cwd: cwd,
        timeout: timeout,
        shell: this.configs.shellPath.value,
      });

      if (stderr && stderr.trim()) {
        log.warn(`Command stderr: ${stderr}`);
      }

      return { success: true, stdout, stderr };
    } catch (error) {
      log.error(`Command execution failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  // Show notification dialog
  showNotification(title, message, type = 'info') {
    if (this.configs.showNotifications.value) {
      dialog.showMessageBox(null, {
        type: type,
        buttons: ['OK'],
        defaultId: 0,
        title: title,
        message: message,
      });
    }
  }

  // Execute custom command
  async execCustomCommand(args) {
    const command = args.command;
    const showOutput = args.showOutput === 'true';

    if (!command || command.trim() === '') {
      this.showNotification('Error', 'Command cannot be empty', 'error');
      return;
    }

    const result = await this.executeCommand(command);

    if (result.success) {
      if (showOutput) {
        const output = result.stdout || 'Command executed successfully (no output)';
        this.showNotification('Command Output', output.substring(0, 500));
      }
      log.info('Command executed successfully');
    } else {
      this.showNotification('Command Failed', result.error, 'error');
    }
  }

  // System update
  async systemUpdate(args) {
    const updateCmd = args.updateCmd;
    let command = '';

    switch (updateCmd) {
      case 'apt':
        command = 'sudo apt update && sudo apt upgrade -y';
        break;
      case 'dnf':
        command = 'sudo dnf upgrade -y';
        break;
      case 'pacman':
        command = 'sudo pacman -Syu --noconfirm';
        break;
      case 'zypper':
        command = 'sudo zypper update -y';
        break;
      default:
        this.showNotification('Error', 'Invalid update command', 'error');
        return;
    }

    this.showNotification('System Update', 'Starting system update...');
    const result = await this.executeCommand(command);

    if (result.success) {
      this.showNotification('System Update', 'System update completed successfully');
    } else {
      this.showNotification('System Update Failed', result.error, 'error');
    }
  }

  // Start service
  async startService(args) {
    const serviceName = args.serviceName;

    if (!serviceName) {
      this.showNotification('Error', 'Service name is required', 'error');
      return;
    }

    const result = await this.executeCommand(`sudo systemctl start ${serviceName}`);

    if (result.success) {
      this.showNotification('Service Started', `Service "${serviceName}" started successfully`);
    } else {
      this.showNotification('Service Start Failed', result.error, 'error');
    }
  }

  // Stop service
  async stopService(args) {
    const serviceName = args.serviceName;

    if (!serviceName) {
      this.showNotification('Error', 'Service name is required', 'error');
      return;
    }

    const result = await this.executeCommand(`sudo systemctl stop ${serviceName}`);

    if (result.success) {
      this.showNotification('Service Stopped', `Service "${serviceName}" stopped successfully`);
    } else {
      this.showNotification('Service Stop Failed', result.error, 'error');
    }
  }

  // Restart service
  async restartService(args) {
    const serviceName = args.serviceName;

    if (!serviceName) {
      this.showNotification('Error', 'Service name is required', 'error');
      return;
    }

    const result = await this.executeCommand(`sudo systemctl restart ${serviceName}`);

    if (result.success) {
      this.showNotification('Service Restarted', `Service "${serviceName}" restarted successfully`);
    } else {
      this.showNotification('Service Restart Failed', result.error, 'error');
    }
  }

  // Open application
  async openApplication(args) {
    const appCommand = args.appCommand;

    if (!appCommand) {
      this.showNotification('Error', 'Application command is required', 'error');
      return;
    }

    // Use nohup to detach the process
    const result = await this.executeCommand(`nohup ${appCommand} > /dev/null 2>&1 &`);

    if (result.success) {
      this.showNotification('Application Launched', `Application "${appCommand}" launched`);
    } else {
      this.showNotification('Launch Failed', result.error, 'error');
    }
  }

  // Kill process
  async killProcess(args) {
    const processId = args.processId;

    if (!processId) {
      this.showNotification('Error', 'Process name or PID is required', 'error');
      return;
    }

    // Try to kill by name first, then by PID
    let command = `pkill -f "${processId}" || kill -9 ${processId}`;
    const result = await this.executeCommand(command);

    if (result.success) {
      this.showNotification('Process Killed', `Process "${processId}" terminated`);
    } else {
      this.showNotification('Kill Process Failed', result.error, 'error');
    }
  }

  // Take screenshot
  async takeScreenshot(args) {
    const savePath = args.savePath || `${process.env.HOME}/screenshot-${Date.now()}.png`;

    // Try different screenshot tools
    const commands = [
      `gnome-screenshot -f "${savePath}"`,
      `scrot "${savePath}"`,
      `import -window root "${savePath}"`, // ImageMagick
      `spectacle -b -n -o "${savePath}"`, // KDE
    ];

    let success = false;
    for (const cmd of commands) {
      const result = await this.executeCommand(cmd);
      if (result.success) {
        success = true;
        this.showNotification('Screenshot Saved', `Screenshot saved to: ${savePath}`);
        break;
      }
    }

    if (!success) {
      this.showNotification('Screenshot Failed', 'No screenshot tool found. Install gnome-screenshot, scrot, or imagemagick', 'error');
    }
  }

  // Set volume
  async setVolume(args) {
    const volumeLevel = parseInt(args.volumeLevel);

    if (isNaN(volumeLevel) || volumeLevel < 0 || volumeLevel > 100) {
      this.showNotification('Error', 'Volume level must be between 0 and 100', 'error');
      return;
    }

    // Try different volume control commands
    const commands = [
      `pactl set-sink-volume @DEFAULT_SINK@ ${volumeLevel}%`,
      `amixer set Master ${volumeLevel}%`,
    ];

    let success = false;
    for (const cmd of commands) {
      const result = await this.executeCommand(cmd);
      if (result.success) {
        success = true;
        this.showNotification('Volume Set', `Volume set to ${volumeLevel}%`);
        break;
      }
    }

    if (!success) {
      this.showNotification('Volume Control Failed', 'Unable to control volume', 'error');
    }
  }

  // Check network status
  async checkNetworkStatus() {
    const result = await this.executeCommand('ip addr show && echo "\n=== Network Status ===" && nmcli dev status');

    if (result.success) {
      this.showNotification('Network Status', result.stdout.substring(0, 500));
    } else {
      this.showNotification('Network Status Failed', result.error, 'error');
    }
  }

  // Main execute function
  async execute(action, args) {
    log.info(`Executing action: ${action}`);

    switch (action) {
      case 'exec-custom':
        return await this.execCustomCommand(args);
      case 'system-update':
        return await this.systemUpdate(args);
      case 'start-service':
        return await this.startService(args);
      case 'stop-service':
        return await this.stopService(args);
      case 'restart-service':
        return await this.restartService(args);
      case 'open-app':
        return await this.openApplication(args);
      case 'kill-process':
        return await this.killProcess(args);
      case 'screenshot':
        return await this.takeScreenshot(args);
      case 'volume':
        return await this.setVolume(args);
      case 'network-status':
        return await this.checkNetworkStatus();
      default:
        log.error(`Unknown action: ${action}`);
        break;
    }
  }
}

module.exports = (sendData) => new LinuxTerminalExtension(sendData);
