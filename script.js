/* --- CONFIGURATION --- */
let zIndex = 100;
const windows = {}; 

/* --- BOOT SEQUENCE --- */
document.addEventListener("DOMContentLoaded", () => {
    updateClock();
    setInterval(updateClock, 1000);
    
    // Simulate BIOS/Boot time
    setTimeout(() => {
        document.getElementById('boot-screen').classList.add('hidden');
        document.getElementById('login-screen').classList.remove('hidden');
    }, 4500); 
});

function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12; 
    hours = hours ? hours : 12;
    const timeString = `${hours}:${minutes} ${ampm}`;
    const clock = document.getElementById('clock');
    if (clock) clock.innerText = timeString;
}

function startLogin() {
    // Play Sound
    const audio = document.getElementById('startup-sound');
    audio.volume = 0.5; // Set volume to 50%
    audio.play().catch(e => console.log("Audio blocked by browser policy"));

    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('settings-loader').classList.remove('hidden');

    setTimeout(() => {
        document.getElementById('settings-loader').classList.add('hidden');
        document.getElementById('desktop').classList.remove('hidden');
    }, 2500); // Wait for sound to finish mostly
    
    // Load Personal Settings
    setTimeout(() => {
        document.getElementById('settings-loader').classList.add('hidden');
        document.getElementById('desktop').classList.remove('hidden');
    }, 2500);
}

/* --- WINDOW SYSTEM --- */
function openWindow(id) {
    if (windows[id]) {
        bringToFront(windows[id]);
        return;
    }

    // Clone Template
    const template = document.getElementById(`tpl-${id}`);
    if (!template) return;

    const win = document.createElement('div');
    win.className = 'window';
    win.id = `win-${id}`;
    win.style.zIndex = ++zIndex;
    
    // Position (Cascading)
    const count = Object.keys(windows).length;
    win.style.top = `${50 + (count * 30)}px`;
    win.style.left = `${100 + (count * 30)}px`;

    // Title & Icon Mapping
   // REPLACE THE CONFIG OBJECT WITH THIS:
const config = {
    about: { 
        title: 'About Me - Microsoft Word', 
        icon: 'assets/icons/docs.png' 
    },
    projects: { 
        title: 'My Projects - Explorer', 
        icon: 'assets/icons/folder.png' 
    },
    skills: { 
        title: 'System Properties', 
        icon: 'assets/icons/settings.png' 
    },
    experience: { 
        title: 'Work History', 
        icon: 'assets/icons/briefcase.png' 
    },
    resume: { 
        title: 'Resume', 
        icon: 'assets/icons/Resume.png' 
    },
    contact: { 
        title: 'Outlook Express', 
        icon: 'assets/icons/email.png' 
    }
};
    
    const winConfig = config[id] || { title: 'Window', icon: '' };

    win.innerHTML = `
        <div class="title-bar" onmousedown="startDrag(event, '${win.id}')" ontouchstart="startDrag(event, '${win.id}')">
            <div class="title-text">
                <img src="${winConfig.icon}" alt="icon">
                ${winConfig.title}
            </div>
            <div class="title-bar-controls">
                <div class="control-btn close-btn" onclick="closeWindow('${id}')">X</div>
            </div>
        </div>
        <div class="window-body" onclick="bringToFront(document.getElementById('${win.id}'))">
            ${template.innerHTML}
        </div>
    `;

    document.getElementById('window-area').appendChild(win);
    windows[id] = win;
    addTaskbarItem(id, winConfig.title, winConfig.icon);

    // Mobile Adjustments
    if (window.innerWidth < 700) {
        win.style.top = '10px';
        win.style.left = '10px';
        win.style.width = 'calc(100% - 20px)';
        win.style.height = 'calc(100% - 50px)';
    }
}

function closeWindow(id) {
    if (windows[id]) {
        windows[id].remove();
        delete windows[id];
        removeTaskbarItem(id);
    }
}

function bringToFront(el) {
    el.style.zIndex = ++zIndex;
    const id = el.id.replace('win-', '');
    highlightTaskbar(id);
}

/* --- TASKBAR --- */
function addTaskbarItem(id, title, icon) {
    const container = document.getElementById('taskbar-apps');
    const tab = document.createElement('div');
    tab.className = 'task-tab active';
    tab.id = `tab-${id}`;
    tab.innerHTML = `<img src="${icon}"> ${title}`;
    tab.onclick = () => {
        const win = windows[id];
        if (win.style.display === 'none') {
            win.style.display = 'flex';
            bringToFront(win);
        } else if (parseInt(win.style.zIndex) < zIndex) {
            bringToFront(win);
        } else {
            // Minimize (Optional)
            bringToFront(win);
        }
    };
    container.appendChild(tab);
    highlightTaskbar(id);
}

function removeTaskbarItem(id) {
    const tab = document.getElementById(`tab-${id}`);
    if (tab) tab.remove();
}

function highlightTaskbar(id) {
    document.querySelectorAll('.task-tab').forEach(t => t.classList.remove('active'));
    const tab = document.getElementById(`tab-${id}`);
    if (tab) tab.classList.add('active');
}

/* --- START MENU --- */
function toggleStartMenu() {
    document.getElementById('start-menu').classList.toggle('hidden');
}

document.addEventListener('click', (e) => {
    const menu = document.getElementById('start-menu');
    const btn = document.querySelector('.start-btn');
    if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) {
        menu.classList.add('hidden');
    }
});

/* --- DRAG LOGIC --- */
let isDragging = false;
let currentWin = null;
let offset = { x: 0, y: 0 };

function startDrag(e, winId) {
    isDragging = true;
    currentWin = document.getElementById(winId);
    bringToFront(currentWin);
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    offset.x = clientX - currentWin.offsetLeft;
    offset.y = clientY - currentWin.offsetTop;
}

document.addEventListener('mousemove', drag);
document.addEventListener('touchmove', drag, { passive: false });

document.addEventListener('mouseup', endDrag);
document.addEventListener('touchend', endDrag);

function drag(e) {
    if (!isDragging || !currentWin) return;
    e.preventDefault();
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    currentWin.style.left = `${clientX - offset.x}px`;
    currentWin.style.top = `${clientY - offset.y}px`;
}

function endDrag() {
    isDragging = false;
    currentWin = null;
}