import './style.css'

const root = document.querySelector('#app')

root.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <a class="brand" href="/" aria-label="S1100 home"><span class="brand-mark">S</span><span>S1100<span class="brand-muted"> / TEST BENCH</span></span></a>
      <div class="connection-pill simulated" id="connection-pill"><span class="connection-dot"></span><span id="connection-label">시뮬레이터 실행</span></div>
    </header>

    <section class="content">
      <div class="heading">
        <p class="eyebrow">INTERACTIVE HARDWARE TEST <span>·</span> S1100_01</p>
        <h1>Motor Test Bench</h1>
        <p class="subtitle">모터와 회전 센서, LED 동작을 가상으로 바로 확인하거나 Arduino 보드에 연결하세요.</p>
      </div>

      <div class="mode-switch" role="tablist" aria-label="테스트 모드">
        <button id="sim-mode-button" class="mode-button selected" type="button" role="tab" aria-selected="true">가상 테스트</button>
        <button id="hardware-mode-button" class="mode-button" type="button" role="tab" aria-selected="false">실제 Arduino</button>
      </div>

      <section class="panel" aria-label="모터 제어">
        <div class="panel-top">
          <div><span class="label">SERVO MOTOR <span class="pin-label">A5</span></span><h2>모터 위치 제어</h2></div>
          <button class="connect-button" id="connect-button" type="button" hidden>보드 연결</button>
        </div>

        <div class="motor-stage" aria-label="모터 위치 시각화">
          <div class="servo-dial">
            <div class="servo-track"></div>
            <span class="dial-mark left">0°</span><span class="dial-mark middle">90°</span><span class="dial-mark right">180°</span>
            <div class="servo-arm" id="motor-arm"></div><div class="servo-hub"></div>
          </div>
          <div class="motor-readout"><span class="label">MOTOR STATUS</span><strong id="motor-state">대기 중</strong><span><b id="angle-readout">90</b>° 목표</span></div>
        </div>

        <input id="angle-slider" class="angle-slider" type="range" min="0" max="180" value="90" aria-label="모터 목표 각도" />
        <div class="range-labels"><span>0°</span><span>90°</span><span>180°</span></div>

        <div class="control-grid">
          <label class="field"><span>움직임 방식</span>
            <select id="easing-select">
              <option value="CUBIC">부드럽게 · Cubic</option>
              <option value="LINEAR">일정하게 · Linear</option>
            </select>
          </label>
          <label class="field"><span>속도 <strong id="speed-readout">45</strong> °/s</span>
            <input id="speed-slider" type="range" min="10" max="120" value="45" aria-label="모터 이동 속도" />
          </label>
        </div>

        <button class="move-button" id="move-button" type="button"><span>목표 위치로 이동</span><span aria-hidden="true">↗</span></button>
        <div class="presets" aria-label="빠른 위치 선택">
          <button type="button" data-angle="0">0° <span>왼쪽</span></button>
          <button type="button" data-angle="90">90° <span>중앙</span></button>
          <button type="button" data-angle="180">180° <span>오른쪽</span></button>
        </div>
      </section>

      <section class="sensor-panel" aria-label="회전 센서와 LED">
        <div class="sensor-heading">
          <div><span class="label">ANALOG ROTARY SENSOR <span class="pin-label" id="sensor-pin-label">SIMULATED</span></span><h2>센서 입력 판정</h2></div>
          <span id="sensor-band" class="direction-badge">파란 LED 구간</span>
        </div>
        <div class="sensor-status">
          <div class="sensor-value-readout"><span>아날로그 입력</span><strong id="sensor-value">250</strong><small>/ 1023</small></div>
          <div class="led-status">
            <span id="blue-led" class="led-state"><i class="led-dot"></i>파란 LED <small>A1</small></span>
            <span id="red-led" class="led-state"><i class="led-dot"></i>빨간 LED <small>A2</small></span>
          </div>
        </div>
        <div id="sim-controls" class="sim-controls">
          <p>센서값 0–500은 파란 LED, 501–1023은 왕복 모터와 빨간 LED를 켭니다.</p>
          <input id="sensor-slider" class="sensor-slider" type="range" min="0" max="1023" value="250" aria-label="회전 센서 아날로그 입력" />
          <div class="sensor-range-labels"><span>0</span><span>500</span><span>501</span><span>1023</span></div>
          <div class="sensor-presets">
            <button type="button" data-sensor-value="0">0</button>
            <button type="button" data-sensor-value="500">500 · 파랑</button>
            <button type="button" data-sensor-value="501">501 · 모터+빨강</button>
            <button type="button" data-sensor-value="1023">1023</button>
          </div>
          <button id="auto-test-button" class="auto-test-button" type="button">전체 동작 자동 테스트 <span aria-hidden="true">▶</span></button>
          <p id="test-status" class="test-status" aria-live="polite">경계값 500과 501을 눌러 구간 전환을 확인하세요.</p>
        </div>
      </section>

      <p class="hint" id="hint">가상 테스트 모드입니다. 보드 없이 모든 조작을 시험할 수 있습니다.</p>
      <p class="browser-note">실제 Arduino 연결은 Chrome 또는 Edge에서 사용할 수 있습니다.</p>
    </section>
    <footer><span>S1100_01 <i>·</i> INTERACTIVE TEST BENCH</span><span>Sensor A0 <i>·</i> Blue A1 <i>·</i> Red A2 <i>·</i> Servo A5</span></footer>
  </main>
`

const simModeButton = document.querySelector('#sim-mode-button')
const hardwareModeButton = document.querySelector('#hardware-mode-button')
const connectButton = document.querySelector('#connect-button')
const moveButton = document.querySelector('#move-button')
const angleSlider = document.querySelector('#angle-slider')
const speedSlider = document.querySelector('#speed-slider')
const easingSelect = document.querySelector('#easing-select')
const angleReadout = document.querySelector('#angle-readout')
const speedReadout = document.querySelector('#speed-readout')
const connectionLabel = document.querySelector('#connection-label')
const connectionPill = document.querySelector('#connection-pill')
const hint = document.querySelector('#hint')
const sensorValueReadout = document.querySelector('#sensor-value')
const sensorSlider = document.querySelector('#sensor-slider')
const sensorBand = document.querySelector('#sensor-band')
const blueLed = document.querySelector('#blue-led')
const redLed = document.querySelector('#red-led')
const sensorPinLabel = document.querySelector('#sensor-pin-label')
const simControls = document.querySelector('#sim-controls')
const motorArm = document.querySelector('#motor-arm')
const motorState = document.querySelector('#motor-state')
const testStatus = document.querySelector('#test-status')
const autoTestButton = document.querySelector('#auto-test-button')

let activeMode = 'simulator'
let port
let writer
let activeReader
let readerTask
let connecting = false
let disconnecting = false
let currentAngle = 90
let sensorStaleTimer
let sensorHistory = []
let lastCommandedRunMode = null
let motorMoveId = 0
const encoder = new TextEncoder()
const decoder = new TextDecoder()
let pendingText = ''

function renderMode() {
  const simulator = activeMode === 'simulator'
  simModeButton.classList.toggle('selected', simulator)
  hardwareModeButton.classList.toggle('selected', !simulator)
  simModeButton.setAttribute('aria-selected', String(simulator))
  hardwareModeButton.setAttribute('aria-selected', String(!simulator))
  connectButton.hidden = simulator
  connectButton.disabled = connecting || disconnecting
  connectButton.textContent = disconnecting ? '해제 중…' : connecting ? '연결 중…' : port ? '연결 해제' : '보드 연결'
  simControls.hidden = !simulator
  sensorPinLabel.textContent = simulator ? 'SIMULATED' : 'A0'
  moveButton.disabled = !simulator && !port
  connectionPill.classList.toggle('simulated', simulator)
  connectionPill.classList.toggle('connected', !simulator && Boolean(port))
  connectionLabel.textContent = simulator ? '시뮬레이터 실행' : port ? '보드 연결됨' : '보드 연결 대기'
  hint.textContent = simulator
    ? '가상 테스트 모드입니다. 보드 없이 모터·센서·LED 조작을 시험할 수 있습니다.'
    : port
      ? 'Arduino 보드 연결됨. 센서값 500/501 경계에서 모터와 LED가 전환됩니다.'
      : 'Arduino Uno의 A0 센서값을 읽어 실제 서보와 LED를 제어합니다.'
}

function setConnected(connected) {
  connectButton.textContent = connected ? '연결 해제' : '보드 연결'
  renderMode()
}

function setLeds(color) {
  blueLed.classList.toggle('active', color === 'BLUE')
  redLed.classList.toggle('active', color === 'RED')
  const motorRunning = color === 'RED'
  motorArm.classList.toggle('running', motorRunning)
  motorState.textContent = motorRunning ? '왕복 회전 중' : '정지'
}

function applySensorValue(value) {
  const reading = Number(value)
  if (!Number.isInteger(reading) || reading < 0 || reading > 1023) return false
  const shouldRun = reading > 500
  sensorValueReadout.textContent = String(reading)
  sensorSlider.value = String(reading)
  sensorBand.textContent = shouldRun ? '501–1023 · 모터 + 빨간 LED' : '0–500 · 파란 LED'
  sensorBand.classList.toggle('counterclockwise', shouldRun)
  sensorBand.classList.toggle('clockwise', !shouldRun)
  setLeds(shouldRun ? 'RED' : 'BLUE')

  if (activeMode === 'hardware' && writer && lastCommandedRunMode !== shouldRun) {
    void sendCommand(shouldRun ? 'MODE RUN' : 'MODE STOP')
    lastCommandedRunMode = shouldRun
  }

  return true
}

function moveMotor(angle) {
  const nextAngle = Math.max(0, Math.min(180, Number(angle)))
  const distance = Math.abs(nextAngle - currentAngle)
  const duration = Math.max(0.18, distance / Number(speedSlider.value))
  const thisMove = ++motorMoveId

  currentAngle = nextAngle
  angleSlider.value = String(nextAngle)
  angleReadout.textContent = String(nextAngle)
  motorArm.style.transitionDuration = `${duration}s`
  motorArm.style.transitionTimingFunction = easingSelect.value === 'CUBIC'
    ? 'cubic-bezier(0.65, 0, 0.35, 1)'
    : 'linear'
  motorArm.style.transform = `rotate(${nextAngle - 90}deg)`
  motorState.textContent = distance ? '이동 중' : '정지'

  if (activeMode === 'hardware') {
    void sendCommand(`MOVE ${nextAngle} ${speedSlider.value}`)
  }

  window.setTimeout(() => {
    if (thisMove === motorMoveId) motorState.textContent = '정지'
  }, duration * 1000)
  return duration * 1000
}

function handleSerialLine(line) {
  const message = line.trim()
  if (!message || activeMode !== 'hardware') return

  if (message === 'READY') {
    hint.textContent = '보드가 준비되었습니다. 목표 각도를 선택하거나 센서를 돌려보세요.'
  } else if (message.startsWith('TARGET ')) {
    const match = /^TARGET\s+(\d{1,3})$/.exec(message)
    if (!match) return
    const angle = Number(match[1])
    if (angle > 180) return
    currentAngle = angle
    angleSlider.value = String(angle)
    angleReadout.textContent = String(angle)
    motorArm.style.transform = `rotate(${angle - 90}deg)`
    motorState.textContent = '정지'
  } else if (message.startsWith('ERROR ')) {
    hint.textContent = `보드 오류: ${message.slice(6)}`
  } else if (message.startsWith('SENSOR ')) {
    const match = /^SENSOR\s+(\d{1,4})$/.exec(message)
    const rawReading = match ? Number(match[1]) : NaN
    if (Number.isInteger(rawReading) && rawReading >= 0 && rawReading <= 1023) {
      sensorHistory.push(rawReading)
      if (sensorHistory.length > 5) sensorHistory.shift()
      const stableReading = [...sensorHistory].sort((a, b) => a - b)[Math.floor(sensorHistory.length / 2)]
      applySensorValue(stableReading)
      window.clearTimeout(sensorStaleTimer)
      connectionPill.classList.remove('stale')
      sensorStaleTimer = window.setTimeout(() => {
        if (activeMode === 'hardware' && port) {
          connectionPill.classList.add('stale')
          hint.textContent = '센서값이 1초 넘게 갱신되지 않았습니다. A0 배선과 보드 연결을 확인하세요.'
        }
      }, 1200)
    }
  } else if (message === 'MODE RUN' || message === 'MODE STOP' || message === 'MODE AUTO' || message === 'MODE OFF') {
    const shouldRun = message === 'MODE RUN'
    if (message === 'MODE RUN' || message === 'MODE STOP') {
      lastCommandedRunMode = shouldRun
      setLeds(shouldRun ? 'RED' : 'BLUE')
    }
  }
}

async function readSerial(serialPort) {
  while (port === serialPort && serialPort.readable) {
    const reader = serialPort.readable.getReader()
    activeReader = reader
    try {
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        pendingText += decoder.decode(value, { stream: true })
        const lines = pendingText.split(/\r?\n/)
        pendingText = lines.pop() ?? ''
        if (pendingText.length > 32) pendingText = ''
        lines.forEach(handleSerialLine)
      }
    } catch (error) {
      if (activeMode === 'hardware') hint.textContent = `시리얼 읽기 오류: ${error.message}`
    } finally {
      reader.releaseLock()
      if (activeReader === reader) activeReader = undefined
    }
  }
}

async function sendCommand(command) {
  if (!writer) return
  await writer.write(encoder.encode(`${command}\n`))
}

async function disconnectBoard() {
  const closingPort = port
  if (!closingPort || disconnecting) return

  disconnecting = true
  port = undefined
  renderMode()
  let disconnectError
  try {
    const reader = activeReader
    if (reader) await reader.cancel()
    await readerTask
  } catch (error) {
    disconnectError = error
  }
  try {
    writer?.releaseLock()
  } catch (error) {
    disconnectError ??= error
  }
  writer = undefined
  try {
    await closingPort.close()
  } catch (error) {
    disconnectError ??= error
  }

  activeReader = undefined
  readerTask = undefined
  disconnecting = false
  setLeds('OFF')
  lastCommandedRunMode = null
  sensorHistory = []
  window.clearTimeout(sensorStaleTimer)
  connectionPill.classList.remove('stale')
  if (disconnectError) hint.textContent = `연결 해제 오류: ${disconnectError.message}`
  renderMode()
}

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))

async function runAutoTest() {
  autoTestButton.disabled = true
  simModeButton.disabled = true
  hardwareModeButton.disabled = true
  testStatus.textContent = '1/4 · 센서값 500: 파란 LED, 모터 정지'
  sensorSlider.value = '500'
  applySensorValue(500)
  await wait(700)
  testStatus.textContent = '2/4 · 센서값 501: 빨간 LED와 모터 왕복 회전'
  sensorSlider.value = '501'
  applySensorValue(501)
  await wait(1800)
  testStatus.textContent = '3/4 · 센서값 1023: 높은 구간 유지 확인'
  sensorSlider.value = '1023'
  applySensorValue(1023)
  await wait(700)
  testStatus.textContent = '4/4 · 센서값 500: 모터 정지, 파란 LED로 복귀'
  sensorSlider.value = '500'
  applySensorValue(500)
  await wait(500)
  testStatus.textContent = '자동 테스트 완료 · 500/501 경계와 1023 입력 확인'
  autoTestButton.disabled = false
  simModeButton.disabled = false
  hardwareModeButton.disabled = false
}

simModeButton.addEventListener('click', async () => {
  activeMode = 'simulator'
  renderMode()
  if (port) await disconnectBoard()
  lastCommandedRunMode = null
  sensorSlider.value = '250'
  applySensorValue(250)
  testStatus.textContent = '경계값 500과 501을 눌러 구간 전환을 확인하세요.'
  renderMode()
})

hardwareModeButton.addEventListener('click', () => {
  activeMode = 'hardware'
  lastCommandedRunMode = null
  renderMode()
})

connectButton.addEventListener('click', async () => {
  if (port) {
    await disconnectBoard()
    return
  }

  if (!('serial' in navigator)) {
    hint.textContent = 'Web Serial을 지원하는 최신 Chrome 또는 Edge가 필요합니다.'
    return
  }

  connecting = true
  renderMode()
  try {
    const selectedPort = await navigator.serial.requestPort()
    await selectedPort.open({ baudRate: 9600 })
    port = selectedPort
    writer = selectedPort.writable.getWriter()
    pendingText = ''
    sensorHistory = []
    lastCommandedRunMode = null
    setConnected(true)
    hint.textContent = '보드 응답을 기다리는 중입니다…'
    readerTask = readSerial(selectedPort)
    await sendCommand('PING')
    await sendCommand(`EASE ${easingSelect.value}`)
  } catch (error) {
    port = undefined
    writer = undefined
    hint.textContent = error.name === 'NotFoundError' ? '선택된 시리얼 포트가 없습니다.' : `연결 실패: ${error.message}`
  } finally {
    connecting = false
    renderMode()
  }
})

angleSlider.addEventListener('input', () => {
  angleReadout.textContent = angleSlider.value
})

speedSlider.addEventListener('input', () => {
  speedReadout.textContent = speedSlider.value
})

moveButton.addEventListener('click', () => moveMotor(angleSlider.value))

easingSelect.addEventListener('change', async () => {
  motorArm.style.transitionTimingFunction = easingSelect.value === 'CUBIC'
    ? 'cubic-bezier(0.65, 0, 0.35, 1)'
    : 'linear'
  if (activeMode === 'hardware') await sendCommand(`EASE ${easingSelect.value}`)
})

document.querySelectorAll('[data-angle]').forEach((button) => {
  button.addEventListener('click', () => moveMotor(button.dataset.angle))
})

sensorSlider.addEventListener('input', () => applySensorValue(sensorSlider.value))
document.querySelectorAll('[data-sensor-value]').forEach((button) => {
  button.addEventListener('click', () => {
    sensorSlider.value = button.dataset.sensorValue
    applySensorValue(button.dataset.sensorValue)
  })
})
autoTestButton.addEventListener('click', runAutoTest)

navigator.serial?.addEventListener('disconnect', (event) => {
  if (!port || event.port !== port) return
  window.clearTimeout(sensorStaleTimer)
  connectionPill.classList.remove('stale')
  writer = undefined
  port = undefined
  activeReader = undefined
  sensorHistory = []
  lastCommandedRunMode = null
  setLeds('OFF')
  setConnected(false)
  hint.textContent = 'USB 연결이 끊겼습니다. 보드를 다시 연결하세요.'
})

renderMode()
applySensorValue(Number(sensorSlider.value))
