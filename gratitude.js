const sound = require('sound-play');
const path = require('path');
const fs = require('fs');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const colors = {
    reset: "\x1b[0m",
    yellow: "\x1b[33m",
    magenta: "\x1b[35m",
    cyan: "\x1b[36m",
    white: "\x1b[37m",
    dim: "\x1b[2m"
};

const moveCursor = (row, col) => `\x1b[${row};${col}H`;
const clearLine = "\x1b[2K";
let isPlaying = true;

const lrcLyrics = [
    "[00:18.23]I no fit lie you wetin my eye don see, o pọ gan-an o (mm-mm)",
    "[00:22.45]So many good wey man don do, but na bad dem go talk (mm-mm)",
    "[00:26.70]Even Jesus Christ, the Lord, dem nail am for cross (mm-mm)",
    "[00:30.51]You no fit please anybody, ọmọ, o mọ p'ẹnu l'ẹbọ o",
    "[00:33.94](It's not personal, rara o)",
    "[00:36.40]Personal rara o, rara o",
    "[00:38.54]No give me yawa o (yawa o), no give me yawa o, yawa o",
    "[00:42.72]Ọmọ araye kala o, ti o ba s'owo wọn ma japa o",
    "[00:47.07]Don't take it personal (uhn), owo epo l'ọn ba'ni la",
    "[00:50.81](Hm-mm-mm-mm)",
    "[00:53.83]Mo ṣ'ori re meje-meje (mm-mm-mm)",
    "[00:57.92]Ori mi ko ma kọ blessing (mm-mm-mm)",
    "[01:02.43]Credit alert (mm-mm-mm)",
    "[01:06.41]Gratitude, shining",
    "[01:10.74]Mo ṣ'ori re meje-meje (mo ṣ'ori re)",
    "[01:15.08]Ori mi ko ma kọ blessing (ori mi)",
    "[01:19.40]Credit alert (mm-mm-mm)",
    "[01:23.48]Gratitude (shining)",
    "[01:41.98]It's not personal, rara o (rara o)",
    "[01:44.45]Personal rara o, rara o",
    "[01:46.54]No give me yawa o (yawa o), no give me yawa o, yawa o",
    "[01:50.69]Ọmọ araye kala o (kala ah), ti o ba s'owo wọn ma japa o",
    "[01:55.04]Don't take it personal, owo epo l'ọn ba'ni la",
    "[01:58.81](Hm-mm-mm-mm)",
    "[02:01.79]Mo ṣ'ori re meje-meje (mo ṣ'ori re)",
    "[02:06.05]Ori mi ko ma kọ blessing (ori mi)",
    "[02:10.43]Credit alert (mm-mm-mm)",
    "[02:14.42]Gratitude, shining",
    "[02:18.84]Mo ṣ'ori re meje-meje (mo ṣ'ori re)",
    "[02:22.98]Ori mi ko ma kọ blessing (ori mi)",
    "[02:27.44]Credit alert (mm-mm-mm)",
    "[02:31.58]Gratitude (shining)"
];

function parseLrc(lines) {
    return lines.map(line => {
        const match = line.match(/\[(\d+):(\d+)\.(\d+)\](.*)/);
        if (!match) return null;
        const minutes = parseInt(match[1], 10);
        const seconds = parseInt(match[2], 10);
        const hundredths = parseInt(match[3], 10);
        const text = match[4].trim();
        return { ms: (minutes * 60 * 1000) + (seconds * 1000) + (hundredths * 10), text };
    }).filter(item => item !== null);
}

// Upgraded audio handler using the installed sound-play dependency
function playBackgroundAudio() {
    const filePath = path.resolve(__dirname, 'audio.mp3');
    
    if (!fs.existsSync(filePath)) {
        process.stdout.write(moveCursor(15, 10) + colors.magenta + "❌ Error: 'audio.mp3' missing in this folder!" + colors.reset + "\n");
        return;
    }

    // Runs completely asynchronously without 'await' to loop in the background
    sound.play(filePath).catch((err) => {
        process.stdout.write(moveCursor(15, 10) + colors.magenta + `🎵 Audio Error: ${err.message}` + colors.reset + "\n");
    });
}

async function startVisualizer(row, col) {
    const blocks = [" ", "▃", "▄", "▅", "▆", "▇", "█"];
    while (isPlaying) {
        let bar = "";
        for (let i = 0; i < 28; i++) {
            bar += blocks[Math.floor(Math.random() * blocks.length)];
        }
        process.stdout.write("\x1b[s" + moveCursor(row, col) + colors.yellow + bar + colors.reset + "\x1b[u");
        await delay(90); 
    }
}

async function typewrite(text, row, col, color = colors.white) {
    process.stdout.write(moveCursor(row, col) + clearLine + color);
    for (const char of text) {
        process.stdout.write(char);
        await delay(25 * (0.85 + Math.random() * 0.3));
    }
    process.stdout.write(colors.reset);
}

function clearLyricBoard() {
    for (let r = 7; r <= 14; r++) {
        process.stdout.write(moveCursor(r, 10) + clearLine);
    }
}

async function main() {
    const parsedTracks = parseLrc(lrcLyrics);
    
    process.stdout.write("\x1b[2J\x1b[H"); // Wipe canvas clean
    process.stdout.write(moveCursor(2, 10) + "✨🙏  G R A T I T U D E  🙏✨");
    process.stdout.write(moveCursor(3, 10) + colors.magenta + "🎵 Asake — Gratitude 🎵" + colors.reset);
    
    playBackgroundAudio();
    startVisualizer(5, 10);

    const startTime = Date.now();

    for (let i = 0; i < parsedTracks.length; i++) {
        const item = parsedTracks[i];
        const targetTime = startTime + item.ms;
        const timeToWait = targetTime - Date.now();

        if (timeToWait > 0) {
            await delay(timeToWait);
        }

        const currentLineIndex = i % 6;
        const row = 7 + currentLineIndex;

        if (currentLineIndex === 0 && i > 0) {
            clearLyricBoard();
        }

        let pickColor = colors.cyan;
        if (item.text.startsWith("(")) pickColor = colors.dim;
        else if (item.text.includes("Credit alert") || item.text.includes("Gratitude")) pickColor = colors.white;

        await typewrite(item.text, row, 10, pickColor);
    }

    await delay(6000);
    isPlaying = false;
    process.stdout.write(moveCursor(16, 1) + "\n\n");
}

main().catch(console.error);