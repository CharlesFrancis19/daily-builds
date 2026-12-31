#!/usr/bin/env bash
# Compile and run the parking calculator (needs a JDK 17+ on PATH).
set -e
cd "$(dirname "$0")"
mkdir -p out
javac -encoding UTF-8 -d out $(find src/main/java -name '*.java')
java -cp out nz.charles.parking.Main "$@"
