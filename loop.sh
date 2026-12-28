#!/bin/bash

cd "$(dirname "$0")" || exit 1

os=$(uname -s)
echo "$os"

# Kill any running loop.sh instances except this script $$
for pid in $(pgrep -f "loop.sh"); do
  if [ "$pid" != "$$" ]; then
    kill -9 "$pid" 2>/dev/null
  fi
done

# Kill any apps started by loop.sh
pkill -9 -f main.bin 2>/dev/null
pkill -9 -f main.py 2>/dev/null
pkill -9 kbd_midi 2>/dev/null

# optinal use keybord as MIDI, port name 'kbd_midi'
./kbd_midi.sh
# prepare config files, logs
./do_config.sh "$*"

if [ -f ./main.dist/main.bin ]; then
  RUN_CMD="./main.dist/main.bin $*"
  export KILL_CMD="pkill -9 main.bin"
else
  RUN_CMD="python3 ./src/main.py $*"
  PYTHONPATH="$(python3 -m site --user-site):${PYTHONPATH}"
  export KILL_CMD="pkill -9 python3"
fi

LOG="yes"
if [[ "$*" == *--no-log* ]]; then LOG=""; fi

# set big font (only Linux)
# dmesg -D
stty -echo || exit 1
setfont Uni1-VGA32x16 2>/dev/null

while true; do
  echo "=============== $(date)" >> log.txt
  clear
  if [ -n "$LOG" ]; then $RUN_CMD 2>>log.txt; else $RUN_CMD; fi
  sleep 1
  $KILL_CMD 2>/dev/null
  sleep 1
done

# Kill kbd_midi, set default font
pkill -9 kbd_midi 2>/dev/null
stty sane
setfont 2>/dev/null
