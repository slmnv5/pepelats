# Pepelats – audio looper with drums

## Installation

- Install latest Raspberry Pi OS Lite 64 bit. I recommend rpi imager that allows to configure Wi-Fi (network ID and
  password). Assign host name (example: loop).
- Connect keyboard and HDMI display or, better, connect via SSH from another computer and run below command to install
  looper.
  The script will download `pepelats.zip`, install to `~/pepe/` directory, append startup command to `~/.profile`

```bash
wget -qO- https://github.com/slmnv5/pepelats/releases/latest/download/install.sh | bash
```

- Connect your MIDI controller and make sure it's name (or part of name) is listed in user.ini file.
- Also check that MIDI controller notes are listed in user.ini
- If your MIDI controller uses Bluetooth you need to run few commands on Raspberry Pi to connect it.
- You may use computer keyboard instead of MIDI controller as described below. Do this for quick start and leave MIDI
  configuration for later especially if your controller uses Bluetooth.
- Check log file for any errors related to MIDI or Audio. You may do this on the application [main page](../index.html).

### Important files you may view / edit from main page

- log.txt – log file for current session
- old.txt – log that keeps about 1000 lines from past sessions
- default.ini – default configuration, serves as an example
- user.ini – user specific configuration, overrides defaults
- license.ini – user's email and license number. Valid lincense allows saving files and using all drum types.

### Important directories

- ~/save_song – directory where song files are saved
- ./config – directory where configurations for drums and menus are stored

## Configuration details

All configurations are saved in two files:

- [default.ini](../config/default.ini) - contains all default configurations and comments explaining each option
- user.ini - user configuration, initially empty, edit this file to change defaults.

### Configurations for Audio and MIDI

- audio_names – list of names (or part of names) of audio devices, case-sensitive. First found will be used. If none is
  found looper will log errors and restart in 1 minute.
- midi_in_names – list of names (or part of names) for MIDI input controls, case-sensitive. First found will be used. If
  none is found looper will log errors and restart in 1 minute.
- midi_values – MIDI notes (or CC) numbers that MIDI device sends. This is list of integer values from 0 to 127.
- midi_out_names – list of names (or part of names) for MIDI output for drums, case-sensitive. First found device in the
  list will be used.

### Checking errors and correcting configurations

If MIDI input or audio device are not found the looper saves errors in the log.
You have one minute to cconnect it befor looper restarts.
There are 3 ways to run it and fix any issues

- No screen, no SSH connection, there is Wi-Fi connection – status on [main page](../index.html), check log for errors,
  edit configurations before it restarts.
- Screen connected to Raspberry Pi – status on screen. You need computer keyboard to run commands, check logs, edit
  configurations.
- Looper started via SSH connection – status on SSH terminal, similar to the previous case, but you work from another
  computer.

### Control change MIDI messages

If foot controller sends control change (CC) messages (e.g.from expression pedal) the looper can convert them into
notes.
As example CC 12 will be converted to note 12 ON/OFF.
We may plug ON/OFF button instead of expression pedal and use it with the looper.
This is how 2 more buttons were added to iRig BlueBoard MIDI controller.

### Using computer keyboard instead of MIDI controller

You may use a computer keyboard instead of a MIDI controller.
The installation already includes files for that.
You need to modify file [kbd_midi.sh](../kbd_midi.sh) and uncomment one line.
It will create port named **kbd_midi** before starting the looper.
For more details look at project kbd_midi on GitHub.

## MIDI controller and multi-tapping

There are only few buttons on foot controllers and number of looper commands is much bigger. To deal with it
multi-tapping is used. If delay between taps is less than 0.5 seconds they belong to one series and produce MIDI note as
explained below.

Assume button A sends note ON for note 60 with velocity 100. Multiple tapping will send one additional note ON for note
60 with changed velocity.   
This additional note ON message will have velocity equal to number of taps + 5 if there is a hold in the end. For this
example:

- one tap: note 60 velocity = 100 + note 60 velocity = 1
- double tap: note 60 velocity = 100 + note 60 velocity = 2
- triple tap: note 60 velocity = 100 + note 60 velocity = 3
- one tap + hold: note 60 velocity = 100 + note 60 velocity = 1 + 5 = 6
- double tap + hold: note 60 velocity = 100 + note 60 velocity = 2 + 5 = 7

Using multi-taps one button sends different MIDI messages with velocities 1,2,3... Multiple taps use 0.5 seconds delay
to see if there is a next tap. Because of this it should not be used for time critical commands – like play start or
stop. Use it for other commands like changing volume, scrolling song list, etc.

### Menu files – link buttons, MIDI messages and actions

In menu files we use button label A and number of taps to assign actions:

- A: play 0
- A1: add_loop: record
- A2: stop_play: stop_drum

Here A – is original note sent instantly without any delay (note 60 with original velocity). A1, A2 – are counted notes
delayed by 0.5 seconds + time it takes to tap 1 or 2 or times (note 60, velocity 1 and 2 respectively).
Note that actions may have parameters (ex: 'play 0') and may be chained one after another separated by colon.

## Menu

Menu configurations are INI files that link together button labels, MIDI messages and looper commands. Additionally,
menu files have two options:

- description – text appearing on top of screen when menu is loaded, just below the loop progress bar.
- show – a command to display looper information on screen

There are only three menu configurations files.

- [play.ini](../config/menu/play.ini) - play / record / clear song parts and switching between them. Show loops for song
  part. Silence, delete, re-arrange loops.
- [song.ini](../config/menu/song.ini) - delete, save, load, initialize song. Select drum configuration.
- [serv.ini](../config/menu/serv.ini) - restart looper, show hardware ID and license. Select drum type, adjust drum
  volume, parameter.

Each menu file has two sections with different but related commands. As an example play menu has section to work with
song parts and section to work with loops inside one part.

When switching menu file or menu section the look of the screen changes. However, there is common information shown for
each menu. Namely, the top row always shows progress bar. It includes position of the loop, current song name, drum
configuration and beats per minute.

## Song

Song is collection of recorded song parts along with specific drum type and drum configuration. Songs are saved in
user's home directory ~/save_song.

Song names are 'random words' and include Drum style name (ex: Disco, Blues,...) and sampling frequency (ex: k48, k44,).
The latter prevents loading song recorded on a devices with different sampling frequency.

## Screen

Looper outputs its state on:

- text screen – attached screen via SPI or HDMI connection
- web page – http://loop.local:8000 Here 'loop' is host name of raspberry pi and HTTP port is always 8000

If screen is attached – it is used, otherwise web page is used to output looper state.

- Web page pros: It allows you to see log files, edit configuration files, restart looper.
- Web page cons: You need to carry a device with web browser (phone, tablet) that is connected to the same Wi-Fi as the
  looper.
- LCD screen pros: If we use special 3.5 inch LCD for Raspberry Pi it will make a simple compact looper that does not
  need Wi-Fi connection.
- LCD screen cons: Hard to change configuration or check logs for errors. Best way is to connect Raspberry Pi to Wi-Fi
  and use another computer over SSH connection.

## Drums in general

Looper has embedded drum machine that may use different drums:

- Style drum – using text patterns – with drum names, steps and accents
- MIDI drum – using text file configurations to send MID commands (stop, set BPM, start of loop, etc.)
- Loop drum – the first recorded song part becomes a drum track.

### Drum breaks

There are two modes for drums – normal beat and break. Different types of drums implement breaks as described here.

- Style drum patterns are split into 2 groups based on the name – if pattern name contains "break" it is used for breaks
  otherwise it is used for beats. If drums are not found for breaks or for beats, this feature does not work.
- Loop drum mutes some loops to play variations and breaks. If song part does not have enough loops for breaks this
  feature does not work.
- MIDI drum break may be configured in INI file by sending specific MIDI command. This command may be program change or
  other command specific for connected drum machine. Again, if program change command is not set correctly, this feature
  does not work.

### Drum random variations

Every drum has randomness parameter that can be adjusted and saved with the song. If this parameter = 0.5 then there is
50% chance that drum pattern will be randomized at start of bar. For new song this parameter = 0.1

If there is only one pattern for Style drum, random variations do not work. Similarly, if there are not enough loops for
Loop drum this feature does not work.

## Style drum

Style drum is using text patterns specific for musical style and sample WAV files to produce drum accompaniment. Each
style pattern sits inside one section of INI file. Number of steps is equal to the longest drum length. Two examples of
styles are below.

- [Metronome](../config/drum/style/Metronome.ini) – style patterns for metronome
- [blues](../config/drum/style/blues.ini) – style patterns for blues
- [twist](../config/drum/style/twist.ini) – style patterns for twist

Drum sample names used in pattern and WAV file names are the same (ex. sd.wav, bd.wav).
Sequences were generated by AI to capture typical featurchers of each style.

## Eucleadean drum

This drum type uses Eucleadean algorithm to generate random drum sequences for different stiles.
Drums loops are sligly different every time.
The algorith uses 3 numbers to generate a sequence for every drum sound.
Sequences were generated by AI to match different drum styles.

- [euc_latin](../config/drum/euc/euc_latin.ini) – Euclid patterns for latin
- [euc_disco](../config/drum/euc/euc_disco.ini) – Euclid patterns for disco
- [euc_house](../config/drum/euc/euc_house.ini) – Euclid patterns for house

## Loop drum

Loop drum is just a recorded song part that plays along with other parts. As any song part it may have many parallel
loops, and it is randomized by muting some of them. It has INI configuration that defines how beats and breaks are
played and randomized. Four small numbers (1-9) are used, two numbers for beats and two for breaks. For convenience
these numbers are included in configuration file name and inside the file there is description of the logic.

- [lp-12-12.ini](../config/drum/loop/lp-12-12.ini)
- [lp-23-11.ini](../config/drum/loop/lp-23-11.ini)

To fully utilize breaks and random variations features the song part needs to record sufficiently many loops. Thus, for
example, if song part has only one loop the drum will work but drum breaks and random variations will not work.

## MIDI drum

MIDI drum sends MIDI messages to external drum machine to synchronize it with the looper, change drum volume, program
number, etc.

MIDI messages are defined in configuration INI file. There are few ready-made configurations that may serve as examples.

- [ValGP-100.ini](../config/drum/midi/ValGP100.ini) - Valeton GP100 guitar pedal with drums.
- [MidiFire.ini](../config/drum/midi/MidiFire.ini) – MidiFire IOS application that sets dynamic MIDI clock and can
  control other IOS drum applications.
- [FunkBox.ini](../config/drum/midi/FunkBox.ini) – Funk Box IOS drum application.

### MIDI messages and variables used in configuration

There are six messages to control MIDI device, each may contain variables:

- **bpm_msg** sent when BPM is set, uses BPM or BPM_LIST variables
- **tap_msg** sent when BPM is set, uses tap tempo
- **bar_msg** sent at start of each bar, likely to use variables
- **prog_msg** sent when prog changes, uses PROG variable
- **volume_msg** sent when volume changes, uses VOLUME variable
- **stop_msg** sent when drum stops, usually no variables used

Just remember than message must be one of two types:

- list of integeres **stop_msg : [0xB0, 42, 127]**
- list of lists of integers **bar_msg : [[0xB0, 42, 127], [0xB0, 41, 127]]**

There are five variables to link messages to looper's state:

- **BPM** (= 123.89) - beats per minute
- **BPM_LIST** (= \[0,1,2,3,8,9\]) - BPM as list of bytes for SysEx message
- **COUNT** (= 85) - count of bars since latest start
- **PROG** (= 125) - MIDI prog. value from 0 to 127
- **VOLUME** (= 0.85) - drum volume form 0.0 to 1.0

### Calculations used to define MIDI messages

When using variables we convert them into MIDI values with the help of:

- Three function: min, max, round
- Few operators: +, -, %
- Logical if: 'X if Y else Z'
  For example to send drum volume as integer from 0 to 127 when VOLUME variable has value [0..1) we use: round(VOLUME *
  127).
  To send bar_msg not every time but on every 4-th bar we use: [] if COUNT % 4 == 0 else [0xB0, 12, 127]

### MIDI sync messages

Two messages from above are used to sync external drum with the looper: **tap_msg, bar_msg**.
Some primitive drums do not support MIDI CLOCK, and we need to use these two.
Example of such drum is VALETON guitar pedal.
It has special CC to seat BMP (bpm_msg). To keep it in sync at each bar we send CC to change program (bar_msg)
[ValGP-100.ini](../config/drum/midi/ValGP100.ini)

### MIDI out port for MIDI drum

Main configuration INI file has option "midi_out_names".
This is list of MIDI port names (or part of names) used for MIDI drums.
First found port is used and drum configuration screen will show MIDI port name if connected or nothing otherwise.

If port is not available (device is not connected) the drum will default to a style drum.
Messages about available and missing ports are in log. After device is connected you need to re-start the looper.

## Troubleshooting errors

Sometimes your audio device may have issues with audio capture or playback volume.
To fix you need install a text user interface (TUI) command so that you can see and change playback and recording
volumes.

```bash
sudo apt install alsa-utils
alsamixer
```

I recommend setting levels for playback and recording around 80-90%.
If your recording after capture sounds louder you need to decrease capture level.

Advanced audio devices as a rule have all these levels regulated in hardware. Only basic USB devices that do not have
any knobs need adjusting levels by software settings.

To save the setting that you made run this:

```bash
sudo alsactl store
```

Setting are saved for each device separately and restored after device is connected.

### Changing log settings

If you have errors you need to connect to Raspberry pi box using SSH and run this commands:

```bash
cd ~/pepe;

./loop.sh --debug;

cat log.txt
```

The logging levels: --warn, --info and especially –-debug will provide more details in the log file.

Finally, if you connect via SSH and want to run looper and work with logs and configuration using web browser run this:

```bash
cd ~/pepe

./loop.sh --debug –web
```
