// Two-wire DC motor speed experiment for Arduino Uno.
// Requires a logic-level N-channel MOSFET, a flyback diode,
// a 220 ohm gate resistor, a 10k ohm gate pull-down resistor,
// and a motor supply matched to the motor rating.
// Do not connect a bare motor directly to an Arduino pin.

const uint8_t MOTOR_PWM_PIN = 9;  // PWM output to MOSFET gate through 220 ohm
const uint8_t MIN_START_PWM = 160; // Raise this value if the motor does not start
const uint8_t MAX_PWM = 255;
const uint16_t RAMP_STEP_DELAY_MS = 40;

void setMotorSpeed(uint8_t pwm) {
  analogWrite(MOTOR_PWM_PIN, pwm);
}

void setup() {
  pinMode(MOTOR_PWM_PIN, OUTPUT);
  setMotorSpeed(0);
}

void loop() {
  // Gradually speed up.
  for (int pwm = MIN_START_PWM; pwm <= MAX_PWM; pwm += 5) {
    setMotorSpeed(static_cast<uint8_t>(pwm));
    delay(RAMP_STEP_DELAY_MS);
  }

  delay(1500);

  // Gradually slow down, then pause before repeating.
  for (int pwm = MAX_PWM; pwm >= MIN_START_PWM; pwm -= 5) {
    setMotorSpeed(static_cast<uint8_t>(pwm));
    delay(RAMP_STEP_DELAY_MS);
  }

  setMotorSpeed(0);
  delay(1000);
}
