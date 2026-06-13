const CORRECT_PIN = "1234";

const WRITING_PROMPTS = [
    "What is one tiny thing that made you smile today? ✨",
    "If today was a flavor of ice cream, what would it be? 🍦",
    "Spill the tea on something funny you overheard or saw today. ☕",
    "What are you most looking forward to tomorrow? 🌅",
    "Describe your absolute mood right now using only colors. 🎨"
];

const FLOATING_EMOJIS = ["🌸", "💮", "🌼", "💖", "✨", "💋", "💕"];

let currentCalendarDate = new Date();
let selectedDiaryDateString = new Date().toISOString().split('T');

document.addEventListener("DOMContentLoaded", () => {
    setTheme(localStorage.getItem("diaryTheme") || "pink");
    document.getElementById("entry-date").value = selectedDiaryDateString;
    
    generateRandomPrompt();
    renderCalendar();
    displayEntries();
    
    setInterval(spawnFloatingEmoji, 600);
});

// --- 🌸 Floating Emoji Engine ---
function spawnFloatingEmoji() {
    const bgContainer = document.getElementById("emoji-background");
    if (!bgContainer) return;
    const emojiSpan = document.createElement("span");
    emojiSpan.classList.add("floating-bg-item");
    emojiSpan.innerText = FLOATING_EMOJIS[Math.floor(Math.random() * FLOATING_EMOJIS.length)];

    const randomLeft = Math.random() * 100;
    const randomSize = 1 + Math.random() * 1.5;
    const duration = 6 + Math.random() * 6;

    emojiSpan.style.left = `${randomLeft}%`;
    emojiSpan.style.fontSize = `${randomSize}rem`;
    emojiSpan.style.animationDuration = `${duration}s`;
    emojiSpan.style.setProperty('--drift-x', (Math.random() * 200 - 100) + "px");
    emojiSpan.style.setProperty('--spin-degree', (Math.random() * 360 - 180) + "deg");

    bgContainer.appendChild(emojiSpan);
    setTimeout(() => emojiSpan.remove(), duration * 1000);
}

// --- 🛠️ Rich Text Editor Commands ---
function formatDoc(command) {
    document.execCommand(command, false, null);
    document.getElementById("editor").focus();
}

function addHeartSticker() {
    document.execCommand("insertHTML", false, "<span style='font-size:1.3rem; margin:0 2px;'>💖</span>");
}

// --- 📅 Fixed Calendar Grid View Renderer ---
function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    const monthYearTitle = document.getElementById("calendar-month-year");
    if (!grid) return;

    grid.innerHTML = "";
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    monthYearTitle.innerText = currentCalendarDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const entries = JSON.parse(localStorage.getItem("diaryEntries")) || [];

    // Render empty layout spacer blocks for preceding weekdays
    for (let i = 0; i < firstDayIndex; i++) {
        const emptyCell = document.createElement("div");
        grid.appendChild(emptyCell);
    }

    // Build functional date day elements
    for (let day = 1; day <= totalDays; day++) {
        const dayCell = document.createElement("div");
        dayCell.classList.add("calendar-day");
        dayCell.innerText = day;

        const currentString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        // Locate saved database maps matching this day's key sequence string
        const dayEntries = entries.filter(e => e.rawDate === currentString);
        
        // FIXED SAFETY CHECK: Only inject mood indicators if an actual entry dataset item exists!
        if (dayEntries.length > 0 && dayEntries) {
            dayCell.classList.add("has-entry");
            
            // Check to ensure the mood variable is valid text, otherwise fall back gracefully
            const resolvedMood = dayEntries.mood || "😊";
            
            const moodBadge = document.createElement("span");
            moodBadge.classList.add("day-mood-dot");
            moodBadge.innerText = resolvedMood;
            dayCell.appendChild(moodBadge);
        }

        if (currentString === selectedDiaryDateString) {
            dayCell.classList.add("active-day");
        }

        dayCell.onclick = () => {
            selectedDiaryDateString = currentString;
            document.getElementById("entry-date").value = currentString;
            document.querySelectorAll(".calendar-day").forEach(c => c.classList.remove("active-day"));
            dayCell.classList.add("active-day");
            displayEntries(); 
        };

        grid.appendChild(dayCell);
    }
}

function changeMonth(direction) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
    renderCalendar();
}

// --- 🐾 App Splash Lifecycle ---
function startApp() {
    const meowSound = document.getElementById("meow-sound");
    const music = document.getElementById("bg-music");
    if (meowSound) meowSound.play().catch(e => console.log(e));
    if (music) { music.play().then(() => music.pause()).catch(e => console.log(e)); }

    document.getElementById("intro-splash").classList.add("splash-fade-out");
    setTimeout(() => {
        document.getElementById("intro-splash").style.display = "none";
        document.getElementById("main-app").classList.remove("hidden-app");
        document.getElementById("main-app").classList.add("show-app-content");
    }, 600);
}

// --- 🎵 Lo-Fi Music Toggler ---
function toggleMusic() {
    const music = document.getElementById("bg-music");
    const musicBtn = document.getElementById("music-toggle");
    if (music.paused) {
        music.play().catch(err => alert("Tap screen first!"));
        musicBtn.innerText = "🎵 Lo-Fi On";
        musicBtn.classList.add("playing");
    } else {
        music.pause();
        musicBtn.innerText = "🎧 Play Lo-Fi";
        musicBtn.classList.remove("playing");
    }
}

function setTheme(name) {
    document.body.className = `theme-${name}`;
    localStorage.setItem("diaryTheme", name);
    renderCalendar();
}

// --- 🔒 Access Locks Validation ---
function login() {
    const pin = document.getElementById("pin");
    if (pin.value === CORRECT_PIN) {
        document.getElementById("login-box").classList.add("hidden");
        document.getElementById("diary-dashboard").classList.remove("hidden");
        pin.value = "";
        renderCalendar();
    } else {
        alert("❌ Wrong PIN combo!");
        pin.value = "";
    }
}

function logout() {
    document.getElementById("login-box").classList.remove("hidden");
    document.getElementById("diary-dashboard").classList.add("hidden");
}

function generateRandomPrompt() {
    document.getElementById("daily-prompt-text").innerText = WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)];
}

// --- 💾 Journal Core Actions System ---
async function saveEntry() {
    const title = document.getElementById("entry-title").value.trim();
    const content = document.getElementById("editor").innerHTML.trim();
    const dateValue = document.getElementById("entry-date").value;
    const moodField = document.querySelector('input[name="mood"]:checked');
    const mood = moodField ? moodField.value : "😊";

    if (!title || content === "" || content === "<br>") {
        alert("🎀 Please give your memory a title and content!");
        return;
    }

    const newEntry = {
        id: Date.now(),
        title,
        text: content, 
        mood,
        rawDate: dateValue,
        formattedDate: new Date(dateValue + "T00:00:00").toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    try {
        // Post Request execution stream to server 
        await fetch("http://localhost:5000/save", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                date: dateValue,       
                content: content,      
                title: title,          
                mood: mood
            })
        });

        // Sync client instance records state copy
        let entries = JSON.parse(localStorage.getItem("diaryEntries")) || [];
        entries.unshift(newEntry);
        localStorage.setItem("diaryEntries", JSON.stringify(entries));

        if (typeof confetti === 'function') {
            confetti({ particleCount: 100, spread: 60, colors: ['#ffb6c1', '#a5d6a7', '#ce93d8'] });
        }

        alert("Saved!");

        // Reset elements
        document.getElementById("entry-title").value = "";
        document.getElementById("editor").innerHTML = "";
        
        renderCalendar(); 
        displayEntries();
        generateRandomPrompt();

    } catch (error) {
        console.error("Server synchronization failed:", error);
        alert("⚠️ Saved entry locally, but couldn't sync to backend port 5000 server!");
        
        // Failover resilience redundancy mechanism
        let entries = JSON.parse(localStorage.getItem("diaryEntries")) || [];
        entries.unshift(newEntry);
        localStorage.setItem("diaryEntries", JSON.stringify(entries));
        renderCalendar();
        displayEntries();
    }
}

function displayEntries(filterText = "") {
    const listDiv = document.getElementById("entries-list");
    const entries = JSON.parse(localStorage.getItem("diaryEntries")) || [];

    const filtered = entries.filter(e => {
        const matchesSearch = e.title.toLowerCase().includes(filterText.toLowerCase()) || e.text.toLowerCase().includes(filterText.toLowerCase());
        if (filterText !== "") return matchesSearch;
        return e.rawDate === selectedDiaryDateString;
    });

    if (filtered.length === 0) {
        listDiv.innerHTML = `<p style="text-align:center; opacity:0.5; padding:15px; font-weight:700;">🍁 No pages here for this day.</p>`;
        return;
    }

    listDiv.innerHTML = filtered.map(e => `
        <div class="saved-card">
            <div class="saved-header">
                <span>${e.mood} ${escapeHtmlTitle(e.title)}</span>
                <button class="btn-delete" onclick="deleteEntry(${e.id})">Delete 🧸</button>
            </div>
            <span class="saved-time">${e.formattedDate}</span>
            <div class="entry-rich-output" style="line-height:1.5; font-weight:500;">${e.text}</div>
        </div>
    `).join("");
}

function searchEntries() {
    displayEntries(document.getElementById("search-bar").value);
}

function deleteEntry(id) {
    if (confirm("Delete this sweet memory page? 🥺")) {
        let entries = JSON.parse(localStorage.getItem("diaryEntries")) || [];
        entries = entries.filter(e => e.id !== id);
        localStorage.setItem("diaryEntries", JSON.stringify(entries));
        renderCalendar();
        displayEntries();
    }
}

function escapeHtmlTitle(str) {
    return str.replace(/[&<>'"]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[m]));
}