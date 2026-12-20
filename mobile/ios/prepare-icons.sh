#!/bin/sh
# Package existing game icons for the iOS asset catalogue.
set -eu
cd "$(dirname "$0")"
source=../../assets/app/icon-maskable-512.png
dest=AWorthy/Assets.xcassets
magick "$source" -alpha off -resize 1024x1024 -strip "PNG24:$dest/AppIcon.appiconset/AWorthy.png"
cp "$source" "$dest/LaunchArtwork.imageset/LaunchArtwork.png"
