// معرف الديسكورد الخاص بك لربط الـ Lanyard API
const DISCORD_ID = "1164698747918360617"; 

let isPlaying = false;

function enterSite() {
    const enterScreen = document.getElementById('enter-screen');
    const mainContent = document.getElementById('main-content');
    const music = document.getElementById('bg-music');
    const video = document.getElementById('cyberVideo');

    enterScreen.style.opacity = '0';
    setTimeout(() => { enterScreen.style.display = 'none'; }, 500);

    mainContent.style.opacity = '1';
    mainContent.style.transform = 'scale(1)';

    music.play().then(() => { isPlaying = true; }).catch(e => console.log(e));
    video.play().catch(e => console.log(e));
}

function toggleMusic() {
    const music = document.getElementById('bg-music');
    const btnIcon = document.querySelector('#volume-btn i');
    if (isPlaying) {
        music.pause();
        btnIcon.className = "fa-solid fa-volume-xmark";
        isPlaying = false;
    } else {
        music.play();
        btnIcon.className = "fa-solid fa-volume-high";
        isPlaying = true;
    }
}

// === تحريك الماوس الدائري بنظام الـ Slow Trail المطور ===
const cursor = document.getElementById('custom-cursor');
const spotlight = document.getElementById('spotlight');

let mouseX = 0, mouseY = 0;   // إحداثيات ماوس الويندوز الحقيقي
let cursorX = 0, cursorY = 0; // إحداثيات دائرة النيون التي تلحق يدك

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // الكشاف الخلفي المضيء يتحرك فوراً بدون تأخير
    spotlight.style.left = mouseX + 'px';
    spotlight.style.top = mouseY + 'px';
});

// دالة الحسابات الرياضية لخلق تأثير الثقل والبطء الفخم للماوس (Smooth Interpolation)
function animateCursor() {
    // نسبة السرعة: كلما قل الرقم عن 0.10 زاد ثقل وبطء حركة الماوس الفخمة
    const easeFactor = 0.09; 
    
    cursorX += (mouseX - cursorX) * easeFactor;
    cursorY += (mouseY - cursorY) * easeFactor;
    
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    
    requestAnimationFrame(animateCursor);
}
// تفعيل الأنميشن فوراً
animateCursor();

// تأثير تفاعل الدائرة الكبيرة وتوسعها عند ملامسة الأيقونات والروابط
document.querySelectorAll('a, button').forEach(elem => {
    elem.addEventListener('mouseenter', () => {
        cursor.style.width = '48px';
        cursor.style.height = '48px';
        cursor.style.borderColor = 'var(--neon-purple)';
        cursor.style.backgroundColor = 'rgba(138, 46, 255, 0.08)';
    });
    elem.addEventListener('mouseleave', () => {
        cursor.style.width = '26px';
        cursor.style.height = '26px';
        cursor.style.borderColor = 'var(--neon-blue)';
        cursor.style.backgroundColor = 'transparent';
    });
});


// === نظام عداد الزوار الذكي والمستقل (LocalStorage) ===
function updateLiveCounter() {
    const counterElement = document.getElementById('live-views-text');
    
    // جلب عدد الزيارات المخزن بالمتصفح، وإذا كان فارغاً نضبطه كبداية على 144 ليكون فخماً
    let currentViews = localStorage.getItem('badrooola_views_count');
    
    if (currentViews === null) {
        currentViews = 144; 
    } else {
        currentViews = parseInt(currentViews);
    }
    
    // زيادة العدد بمقدار 1 مع كل زيارة أو دخول للموقع
    currentViews++;
    localStorage.setItem('badrooola_views_count', currentViews);
    
    // طباعة الرقم مباشرة كنص نقي
    counterElement.innerText = currentViews;
}
// تفعيل العداد تلقائياً
updateLiveCounter();


// === جلب البيانات الحية من ديسكورد عبر Lanyard ===
async function fetchDiscordStatus() {
    if(!DISCORD_ID) return;
    try {
        const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
        const data = await response.json();
        
        if (data.success) {
            const user = data.data;
            const avatarUrl = `https://cdn.discordapp.com/avatars/${user.discord_user.id}/${user.discord_user.avatar}.png?size=256`;
            
            if(user.discord_user.avatar) {
                document.getElementById('discord-avatar').src = avatarUrl;
                document.getElementById('main-avatar').src = avatarUrl;
            }
            document.getElementById('discord-name').innerText = user.discord_user.username;
            
            const statusDot = document.getElementById('status-dot');
            statusDot.className = "status-dot " + user.discord_status;
            
            const activityElement = document.getElementById('discord-activity');
            if (user.activities && user.activities.length > 0) {
                const customStatus = user.activities.find(act => act.type === 4);
                if (customStatus) {
                    activityElement.innerText = customStatus.state || "Online / Active";
                } else {
                    activityElement.innerText = `Playing ${user.activities[0].name}`;
                }
            } else {
                activityElement.innerText = user.discord_status === "offline" ? "Offline / Resting" : "Online / Active";
            }
        }
    } catch (error) {
        console.error("Lanyard error:", error);
    }
}
fetchDiscordStatus();
setInterval(fetchDiscordStatus, 15000);