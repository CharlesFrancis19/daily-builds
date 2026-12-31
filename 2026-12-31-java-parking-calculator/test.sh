#!/usr/bin/env bash
# Compile and run the plain-Java test harness (no external dependencies).
set -e
cd "$(dirname "$0")"
mkdir -p out
javac -encoding UTF-8 -d out $(find src/main/java -name '*.java')
javac -encoding UTF-8 -cp out -d out $(find src/test/java -name '*.java')
java -cp out nz.charles.parking.ParkingCalculatorTest
