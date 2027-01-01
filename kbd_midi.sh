#!/bin/bash

os=$(uname -s)

if [[ "$os" != *Linux* ]]; then
    echo "Unsupported OS: $os"
    exit 1
fi

arch=$(uname -m)
target_file="kbd_midi_${arch}.bin"


# Uncomment the line below and change keys / values if needed. Port name: 'kbd_midi'

# ./bindir/"$target_file" --keys 1,2,3,4,q,w --values 60,62,64,65,12,13 &



