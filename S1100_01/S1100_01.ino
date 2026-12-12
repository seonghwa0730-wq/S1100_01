#include <Servo.h>
#include <ServoEasing.hpp>
#include <stdio.h>
#include <string.h>

const uint8_t SERVO_PIN = A5;
const uint8_t ROTARY_SENSOR_PIN = A0;
const uint8_t BLUE_LED_PIN = A1;
const uint8_t RED_LED_PIN = A2;
const uint8_t MAX_COMMAND_LENGTH = 32;
const int SENSOR_THRESHOLD = 500;

ServoEasing servo;
char commandBuffer[MAX_COMMAND_LENGTH];
uint8_t commandLength = 0;
bool useCubicEasing = true;
bool motorRunMode = false;
int sweepTarget = 160;
unsigned long lastSensorReportMillis = 0;

void printTarget(int angle) {
  Serial.print(F("TARGET "));
  Serial.println(angle);
}

void setMotorMode(bool shouldRun) {
  motorRunMode = shouldRun;

  if (motorRunMode) {
    digitalWrite(BLUE_LED_PIN, LOW);
    digitalWrite(RED_LED_PIN, HIGH);
    sweepTarget = 160;
    Serial.println(F("MODE RUN"));
  } else {
    servo.stop();
    digitalWrite(BLUE_LED_PIN, HIGH);
    digitalWrite(RED_LED_PIN, LOW);
    Serial.println(F("MODE STOP"));
  }
}

int readFilteredSensorValue() {
  int readings[5];
  for (uint8_t i = 0; i < 5; ++i) {
    readings[i] = analogRead(ROTARY_SENSOR_PIN);
    delayMicroseconds(400);
  }

  for (uint8_t i = 0; i < 4; ++i) {
    for (uint8_t j = i + 1; j < 5; ++j) {
      if (readings[j] < readings[i]) {
        const int temporary = readings[i];
        readings[i] = readings[j];
        readings[j] = temporary;
      }
    }
  }
  return readings[2];
}

void handleCommand(char *command) {
  if (strcmp(command, "PING") == 0) {
    Serial.println(F("READY"));
    printTarget(servo.read());
    return;
  }

  if (strncmp(command, "EASE ", 5) == 0) {
    if (strcmp(command + 5, "LINEAR") == 0) {
      useCubicEasing = false;
      servo.setEasingType(EASE_LINEAR);
      Serial.println(F("EASING LINEAR"));
    } else if (strcmp(command + 5, "CUBIC") == 0) {
      useCubicEasing = true;
      servo.setEasingType(EASE_CUBIC_IN_OUT);
      Serial.println(F("EASING CUBIC"));
    }
    return;
  }

  if (strcmp(command, "MODE RUN") == 0) {
    setMotorMode(true);
    return;
  }

  if (strcmp(command, "MODE STOP") == 0) {
    setMotorMode(false);
    return;
  }

  if (strcmp(command, "MODE AUTO") == 0 || strcmp(command, "MODE OFF") == 0) {
    setMotorMode(readFilteredSensorValue() > SENSOR_THRESHOLD);
    return;
  }

  int angle;
  int speed;
  if (sscanf(command, "MOVE %d %d", &angle, &speed) == 2) {
    angle = constrain(angle, 0, 180);
    speed = constrain(speed, 1, 180);
    servo.setEasingType(useCubicEasing ? EASE_CUBIC_IN_OUT : EASE_LINEAR);
    servo.startEaseTo(angle, speed, START_UPDATE_BY_INTERRUPT);
    printTarget(angle);
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(ROTARY_SENSOR_PIN, INPUT);
  pinMode(BLUE_LED_PIN, OUTPUT);
  pinMode(RED_LED_PIN, OUTPUT);
  digitalWrite(BLUE_LED_PIN, LOW);
  digitalWrite(RED_LED_PIN, LOW);

  servo.setEasingType(EASE_CUBIC_IN_OUT);
  if (servo.attach(SERVO_PIN, 90) == INVALID_SERVO) {
    Serial.println(F("ERROR SERVO_ATTACH"));
    return;
  }

  Serial.println(F("READY"));
  printTarget(90);
  setMotorMode(readFilteredSensorValue() > SENSOR_THRESHOLD);
}

void loop() {
  const unsigned long now = millis();
  if (now - lastSensorReportMillis >= 100) {
    lastSensorReportMillis = now;
    const int sensorValue = readFilteredSensorValue();
    const bool shouldRun = sensorValue > SENSOR_THRESHOLD;
    if (shouldRun != motorRunMode) {
      setMotorMode(shouldRun);
    }
    Serial.print(F("SENSOR "));
    Serial.println(sensorValue);
  }

  if (motorRunMode && !servo.isMoving()) {
    servo.startEaseTo(sweepTarget, 70, START_UPDATE_BY_INTERRUPT);
    sweepTarget = (sweepTarget == 160) ? 20 : 160;
  }

  while (Serial.available() > 0) {
    const char value = static_cast<char>(Serial.read());
    if (value == '\r') continue;

    if (value == '\n') {
      commandBuffer[commandLength] = '\0';
      handleCommand(commandBuffer);
      commandLength = 0;
    } else if (commandLength < MAX_COMMAND_LENGTH - 1) {
      commandBuffer[commandLength++] = value;
    } else {
      commandLength = 0;
      Serial.println(F("ERROR COMMAND_TOO_LONG"));
    }
  }
}
