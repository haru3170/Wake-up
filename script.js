
const clock = document.getElementById("clock");
const date = document.getElementById("date");
const alarmTime = document.getElementById("alarmTime");
const setAlarm = document.getElementById("setAlarm");
const toggleAlarm = document.getElementById("toggleAlarm");
const stopAlarm = document.getElementById("stopAlarm");
const status = document.getElementById("status");

let savedAlarm = "";
let alarmEnabled = false;
let alarmTriggered = false;
let audioContext = null;
let soundTimer = null;

// 現在時刻を表示
function updateClock() {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    clock.textContent = `${hours}:${minutes}:${seconds}`;

    date.textContent = now.toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long"
    });

    checkAlarm(now);
}

// アラームを設定
setAlarm.addEventListener("click", () => {
    if (!alarmTime.value) {
        status.textContent = "時刻を選択してください";
        return;
    }

    savedAlarm = alarmTime.value;
    alarmEnabled = true;
    alarmTriggered = false;

    toggleAlarm.textContent = "ON";
    toggleAlarm.className = "on";

    status.textContent = `アラーム設定：${savedAlarm}`;
});

// ON/OFF切り替え
toggleAlarm.addEventListener("click", () => {
    if (!savedAlarm) {
        status.textContent = "先にアラームを設定してください";
        return;
    }

    alarmEnabled = !alarmEnabled;

    toggleAlarm.textContent = alarmEnabled ? "ON" : "OFF";
    toggleAlarm.className = alarmEnabled ? "on" : "off";

    status.textContent = alarmEnabled
        ? `アラーム設定：${savedAlarm}`
        : "アラームはOFFです";
});

// アラーム判定
function checkAlarm(now) {
    const current =
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");

    if (
        alarmEnabled &&
        !alarmTriggered &&
        current === savedAlarm
    ) {
        alarmTriggered = true;
        startAlarm();
    }
}

// 音を鳴らす
function startAlarm() {
    status.textContent = "アラームが鳴っています！";

    if (!audioContext) {
        audioContext = new AudioContext();
    }

    audioContext.resume();

    function playBeep() {
        if (!audioContext || audioContext.state !== "running") return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.frequency.value = 880;
        oscillator.type = "sine";

        gain.gain.setValueAtTime(0.2, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.5
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    playBeep();
    soundTimer = setInterval(playBeep, 1000);
}

// 停止ボタン
stopAlarm.addEventListener("click", () => {
    if (soundTimer) {
        clearInterval(soundTimer);
        soundTimer = null;
    }

    alarmEnabled = false;

    toggleAlarm.textContent = "OFF";
    toggleAlarm.className = "off";

    status.textContent = "アラームを停止しました";

    alarmTriggered = false;
});

// 時計を1秒ごとに更新
updateClock();
setInterval(updateClock, 1000);
