# Pepelats – audio looper with drums

## Installation

- Install latest Raspberry Pi OS Lite 64 bit. I recommend 'rpi-imager' that allows to configure Wi-Fi (network ID and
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
- config/default.ini – default configuration, serves as an example
- config/user.ini – user specific configuration, overrides defaults
- config/license.ini – valid license allows saving files and using all drum types.

### Important directories

- ~/save_song – directory where song files are saved
- ./config – directory with configurations for user, drums and menus

## Configuration details

All configurations are saved in two files:

- [default.ini](../config/default.ini) - contains all default configurations and comments explaining each option
- user.ini - user configuration, initially empty, edit this file to change defaults.

### Configurations for Audio and MIDI

- audio_names – list of names (or part of names) of audio devices, case-sensitive. First found will be used. If none is
  found looper will log errors and restart in short time.
- midi_in_names – list of names (or part of names) for MIDI input controls, case-sensitive. First found will be used. If
  none is found looper will log errors and restart in short time.
- midi_values – MIDI notes (or CC) numbers that MIDI device sends. This is list of integer values from 0 to 127.

### Checking errors and correcting configurations

If MIDI input or audio device are not found the looper saves errors in the log, waits some time and restarts.
You have time to read errors edit configurations and connect devices before looper restarts.
There are 3 scenarios:

- No screen, no SSH connection, there is Wi-Fi connection – see everything on [main page](../index.html), check errors,
  edit configurations before the restart.
- Screen connected, critical errors shown on screen. You need computer keyboard to run commands, check logs, edit
  configurations.
- Looper started via SSH connection – similar to the previous case, but you work from another computer.

### Control change MIDI messages

If foot controller sends control change (CC) messages (e.g.from expression pedal) the looper can convert them into
notes - CC 12 will be converted to note 12 ON/OFF.
In other words, if ON/OFF button used instead of expression pedal it will act as a note button. 
This is how 2 more buttons were added to iRig BlueBoard MIDI controller.

### Using computer keyboard instead of MIDI controller

You may use a computer keyboard instead of a MIDI controller.
The installation already includes files for that.
You need to modify file [kbd_midi.sh](../kbd_midi.sh) and uncomment one line.
It will create port named **kbd_midi** before starting the looper.
For more details look at project kbd_midi on GitHub.

## MIDI input controller and multi-tapping

There are only few buttons on input controllers and number of looper commands is much bigger. To deal with it
multi-tapping is used. If delay between taps is less than 0.5 seconds they belong to one series and produce MIDI note as
explained below.

Assume button A sends note ON/OFF for note 60 with velocity 100. Multiple tapping will send one additional note ON for note
60 with changed velocity.
This additional note ON message will have velocity equal to number of taps + 5 if there is a hold in the end. For this
example additional not will be:

- one tap: note 60 velocity = 1
- double tap: note 60 velocity = 2
- triple tap: note 60 velocity = 3
- one tap + hold: note 60 velocity = 1 + 5 = 6
- double tap + hold: note 60 velocity = 2 + 5 = 7

This way one button sends different MIDI messages with velocities 1,2,3... Multiple taps use 0.5 seconds delay
to see if there is a next tap. Because of this it should not be used for time critical commands – like play start or
stop. Use it for other commands like changing volume, scrolling song list, etc.

### Menu files – link buttons, MIDI messages and actions

In menu files we use button label A and number of taps to assign actions:

- A: play 0 --- command for original message without any delay
- A1: menu song --- command for multi-tap message, 0.5 sec delay
- A2: stop_play slow: stop_drum --- two commands for multi-tap message, 0.5 sec delay

Here A – is original note sent instantly without any delay (note 60 with original velocity). A1, A2 – are counted notes
delayed by 0.5 seconds + time it takes to tap 1 or 2 or times (note 60, velocity 1 and 2 respectively).
Note that actions may have parameters (ex: 'play 0') and may be chained one after another separated by colon.

## Menu

Menu configurations are INI files that link together button labels, MIDI messages and looper commands. Additionally,
menu files have two options:

- description – text appearing on top of screen when menu is loaded, 
  It goes just below the loop progress bar.
- show – a command to display looper information on screen. It goes below description.

There are only three menu configurations files.

- [play.ini](../config/menu/play.ini) - play, record, clear song parts. Work with loops in song parts.
- [song.ini](../config/menu/song.ini) - delete, save, load, clear song. Select drum configuration.
- [serv.ini](../config/menu/serv.ini) - restart looper, show global info. Select drum type, adjust drum parameters.

Each menu file has two sections with different but related commands. As an example play menu has section to work with
song parts and section to work with loops inside one part. When switching menu file or menu section the look of the screen changes. 

The topmost row always shows progress bar. It includes position inside the loop, current song name, drum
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

- Web page pros: It allows you to see log files, edit configuration files.
- Web page cons: It needs Wi-Fi connection and device with web browser (phone, tablet) connected to the same Wi-Fi.
- LCD screen pros: Special 3.5 inch LCD for Raspberry Pi makes a compact looper that does not need Wi-Fi.
- LCD screen cons: Hard to edit configuration, check logs. Best way is to connect Raspberry Pi to Wi-Fi
  and use desktop computer connected via SSH.

## Drums in general

Looper has a drum machine that may use different drums:

- Loop drum – the first recorded song part becomes a drum track.
- Style drum – using text patterns – with drum names, steps and accents.
- Euclid drum - using Euclid algorithm to generate random sequences played by Style drum. 
- Midi drum – using text file configurations to send MIDI commands (volume, beat change, break, etc.)
- Pedal drum - very similar to Midi drum but used for primitive drums without clock sync. 
  Sync is done by BPM message and start/stop via BAR message.

### Drum beats and breaks, random variations

There are two modes for drums – beat and break. They implemented differently.

- Style and Euclid drum patterns are split into 2 groups based on the name – if name contains "break" it is used for breaks
  otherwise it is used for beats. If nothing is found for breaks, this feature does not work.
- Loop drum mutes some loops to play variations and breaks. Loops from the end are used for breaks. If song part does not 
  have enough loops for breaks this feature does not work.
- Midi and Pedal drum use message configuration for this.

Drum has randomness parameter saved with the song. If this parameter = 0.5 then there is
50% chance that drum pattern will be randomized at the start of a bar. For new song this parameter = 0.1
If there is only one pattern for Style drum or if there are not enough loops for Loop drum this feature does not work.

In Midi and Pedal drum use MIDI messages for this.

## Style drum

Style drum is using text patterns specific for musical style and sample WAV files to produce drum track. Each
section of INI file is a pattern. Number of steps is equal to the longest drum sequence. Examples of
styles generated by AI are below.

- [blues](../config/drum/style/blues.ini) 
- [twist](../config/drum/style/twist.ini)
- [Metronome](../config/drum/style/Metronome.ini)


## Euclid drum

It uses Euclid algorithm to generate random drum sequences for different stiles.
The algorithm uses 3 numbers for every drum sound. Sequences were generated by AI:

- [euc_latin](../config/drum/euc/euc_latin.ini)
- [euc_disco](../config/drum/euc/euc_disco.ini)
- [euc_house](../config/drum/euc/euc_house.ini)

## Loop drum

It is just a recorded song part that plays along with other parts. 
As a song part it has loops, and it is randomized by muting some of them. 
Four numbers (from 1 to 9) are used to describe this drum. These numbers and the logic are inside the INI file.

- [lp-12-12.ini](../config/drum/loop/lp-12-12.ini)
- [lp-23-11.ini](../config/drum/loop/lp-23-11.ini)

To fully utilize breaks and random variations features the song part needs to record sufficiently many loops. Thus, for
example, if song part has only one loop the drum will work but drum breaks and random variations will not work.

## Midi and Pedal drum

These drums send MIDI messages to external drum machine to synchronize it with the looper, change drum volume, etc.
Messages are defined in configuration INI file.

The difference between them is simple: Midi drums use clock synchronization.
Midi drums must have start_msg and stop messages to be standard: '[0xFA]' and '[0xFC]'

Pedal drums, most of the time, do not have clock sync. They use custom messages to set BPM, start and stop them.
Namely, the **bpm_msg** is used to set BPM. Thus, VALETON guitar pedal has special CC to seat BPM.
To correct drift Pedal drum uses **bar_msg** to start and stop at start of bar.

Midi drum examples:
  - [ClockSync.ini](../config/drum/midi/ClockSync.ini) – Funk Box IOS application, uses MIDI clock to sync.

Pedal drum examples:
- [ValGP-100.ini](../config/drum/midi/ValGP100.ini) - Valeton GP100 guitar pedal with drums.
- [MidiFire.ini](../config/drum/midi/MidiFire.ini) – MidiFire IOS application that sets dynamic MIDI clock and can
  control other IOS drum applications.

### Port names
INI files have list of MIDI ports (partial names, case-sensitive), the first found is used.
If port is not available (device is not connected) log error is recorded. 
After MIDI OUT port is connected you need to re-load song or drum configuration.

### MIDI messages used in configuration

Control messages:
- **bpm_msg** sent at start to set drum's BPM (Beats per Minute)
- **bar_msg** sent to sync at start of each bar
- **beat_msg** sent to play another beat pattern
- **break_msg** sent to play break and then another beat pattern
- **volume_msg** volume change, uses VOLUME variable
- **start_msg** drum start
- **stop_msg** drum stop

Message must be one of two types (both, decimal and hexadecimal numbers may be used):
- list of integers: [0xB0, 42, 127]
- list of lists of integers: [[0xB0, 42, 127], [0xB0, 41, 127]]

MIDI drum will ignore start_msg, stop_msg and bpm_msg as these three are covered by MIDI clock standard.



### Variables and calculations in MIDI messages

There are variables that link messages to looper's state:
- **BPM** (ex. 123.89) - beats per minute
- **COUNT** (ex. 25) - count of bars since start of current pattern
- **VOLUME** (ex. 0.85) - drum volume form 0.0 to 1.0

Messages may be constant or may be calculated right before sending.
Calculations may use:

- Three variables
- Function: min, max, round, randint, choice, bpm_to_list
- Operators: +, -, %
- Logical if: 'A if X else B'

Send drum volume as integer from 0 to 127 when VOLUME value is [0..1):
- volume_msg : [0xB0, 8, round(VOLUME * 128)]

Send bar_msg not every time but on every 4-th bar:
- bar_msg : [[0xB0, 59, 127], [0xB0, 59, 0]] if (COUNT % 4 == 0) else []

To set random program change to one out of three: 
 - prog_msg : [0xC0,  choice(10, 11, 12)]

To set random program change to a number from 0 to 127:
 - prog_msg : [0xC0,  randint(0, 127)]

To send SysEx message with BPM value encoded as list of bytes (127.32 - [1, 2, 7, 3, 2]) 
- bpm_msg : [0xF0, 0x5A] + bpm_to_list(BPM) + [0xF7]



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
