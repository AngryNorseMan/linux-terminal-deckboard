# Linux Terminal Extension for Deckboard

Execute Linux terminal commands directly from your Deckboard interface. This extension provides powerful system control and automation capabilities through an intuitive button interface.

## Features

### Pre-configured Actions

1. **Execute Custom Command** - Run any terminal command
2. **System Update** - Update your system using various package managers (APT, DNF, Pacman, Zypper)
3. **Service Management** - Start, stop, and restart systemd services
4. **Open Application** - Launch applications from command line
5. **Kill Process** - Terminate processes by name or PID
6. **Screenshot** - Capture screenshots using available tools
7. **Volume Control** - Adjust system volume levels
8. **Network Status** - Check network interface status

## Installation

### Option 1: Using deckboard-kit (Recommended)

```bash
cd /home/leisure/deckboard/extensions/linux-terminal-deckboard
npm install
npm run build
npm run install
```

### Option 2: Manual Build

```bash
cd /home/leisure/deckboard/extensions/linux-terminal-deckboard
npm install
npm run build
```

Then copy the generated `.asar` file to your Deckboard extensions directory.

## Configuration

Access the extension settings in Deckboard to configure:

- **Shell Path**: Path to your shell executable (default: `/bin/bash`)
- **Working Directory**: Default directory for command execution (default: `$HOME`)
- **Command Timeout**: Maximum execution time in milliseconds (default: 30000ms)
- **Show Notifications**: Enable/disable notification dialogs for command results

## Usage Examples

### Execute Custom Commands

Create a button to execute any command:
- **Command**: `ls -la /home`
- **Show Output**: Yes/No

Example commands:
```bash
# List files
ls -la

# Check disk usage
df -h

# Monitor system resources
top -bn1 | head -20

# Custom scripts
/path/to/your/script.sh
```

### System Updates

Select your package manager:
- **APT** (Debian/Ubuntu): `sudo apt update && sudo apt upgrade -y`
- **DNF** (Fedora): `sudo dnf upgrade -y`
- **Pacman** (Arch): `sudo pacman -Syu --noconfirm`
- **Zypper** (openSUSE): `sudo zypper update -y`

### Service Management

Manage systemd services:
- **Service Name**: `nginx`, `apache2`, `docker`, etc.

Examples:
```bash
# Start Docker service
Service Name: docker
Action: Start Service

# Restart networking
Service Name: NetworkManager
Action: Restart Service
```

### Open Applications

Launch applications in the background:
- **Application Command**: `firefox`, `code`, `spotify`, etc.

Examples:
```bash
firefox https://github.com
code /path/to/project
gnome-terminal
```

### Process Management

Kill processes by name or PID:
- **Process Name or PID**: `firefox`, `1234`, etc.

### Screenshots

Supported tools (automatically detected):
- gnome-screenshot
- scrot
- ImageMagick (import)
- Spectacle (KDE)

Specify save path or leave empty for default (`~/screenshot-<timestamp>.png`)

### Volume Control

Set system volume:
- **Volume Level**: 0-100 (percentage)

Uses PulseAudio or ALSA depending on availability.

## Security Considerations

This extension executes commands with the same permissions as the Deckboard application. Be cautious when:

- Running commands that require `sudo` (you may need to configure passwordless sudo for specific commands)
- Executing untrusted scripts or commands
- Using elevated privileges

### Setting up Passwordless Sudo (Optional)

For commands that require sudo (like system updates or service management), you can configure passwordless sudo for specific commands:

```bash
sudo visudo
```

Add lines like:
```
your_username ALL=(ALL) NOPASSWD: /usr/bin/systemctl
your_username ALL=(ALL) NOPASSWD: /usr/bin/apt
your_username ALL=(ALL) NOPASSWD: /usr/bin/dnf
```

## Troubleshooting

### Commands not executing
- Check the shell path in settings
- Verify working directory exists
- Increase timeout for long-running commands
- Check Deckboard logs for errors

### Sudo commands fail
- Configure passwordless sudo (see Security Considerations)
- Or remove `sudo` from commands and run Deckboard with appropriate permissions

### Screenshot fails
Install one of the supported screenshot tools:
```bash
# Ubuntu/Debian
sudo apt install gnome-screenshot

# or
sudo apt install scrot

# or
sudo apt install imagemagick
```

### Volume control fails
Ensure PulseAudio or ALSA is installed:
```bash
# Check PulseAudio
pactl --version

# Check ALSA
amixer --version
```

## Advanced Usage

### Creating Custom Buttons

You can create buttons for frequently used commands:

1. Use the "Execute Custom Command" action
2. Enter your command
3. Choose whether to show output
4. Customize the button appearance in Deckboard

### Chaining Commands

Use shell operators to chain commands:
```bash
cd /var/log && tail -f syslog
```

```bash
systemctl status nginx && systemctl restart nginx
```

### Environment Variables

Commands have access to standard environment variables:
- `$HOME` - User home directory
- `$USER` - Current username
- `$PATH` - System PATH

## Examples of Useful Buttons

### Development
```bash
# Start development server
cd ~/projects/myapp && npm start

# Run tests
cd ~/projects/myapp && npm test

# Git pull latest
cd ~/projects/myapp && git pull
```

### System Monitoring
```bash
# CPU usage
top -bn1 | head -15

# Memory usage
free -h

# Disk space
df -h

# Network connections
ss -tuln
```

### Media Control
```bash
# Take screenshot
Screenshot with custom path

# Set volume to 50%
Volume Level: 50

# Open music player
spotify
```

## License

MIT

## Contributing

Feel free to submit issues or pull requests to improve this extension.

## Author

Created for the Deckboard community.
