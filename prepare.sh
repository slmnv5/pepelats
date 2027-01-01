#!/bin/bash

cd "$(dirname "$0")" || exit 1

if [ ! -f ./config/license.ini ]; then
  echo -e "\nowner: myname@mail.com\nlicense: 01-23-45-67-89-ab-cd-ef\n" > ./config/license.ini
fi

if [ ! -f ./config/user.ini ]; then
  echo -e "\n\n" > ./config/user.ini
fi

mkdir ~/save_song
touch log.txt
cat log.txt >> old.txt
echo "" > log.txt
tail -n 1000 old.txt > old.tmp
mv -f old.tmp old.txt


if [[ "$*" == *--debug* ]] && [[ "$os" == *Linux* ]]; then
  echo "-------------- Power errors ----------------" >> log.txt
  val=$(vcgencmd get_throttled | cut -d= -f2)
  if (( (val & 0x10001) != 0 )); then
    echo "Power is not good, under-voltage" >> log.txt
  elif (( (val & 0x40004) != 0 )); then
    echo "Over heat throttling detected" >> log.txt
  else
    echo "Power is OK" >> log.txt
  fi
  echo "-------------- Boot errors ----------------" >> log.txt
  journalctl -p err -b >> log.txt
  echo "-------------- MIDI devices ---------------" >> log.txt
  aconnect -l >> log.txt
  echo "-------------- Audio devices --------------" >> log.txt
  aplay -l >> log.txt
  echo "-------------------------------------------" >> log.txt
fi

echo "========= COMPLETED CONFIGURATIONS AND FILES ============"
