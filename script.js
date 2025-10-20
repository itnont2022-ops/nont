// Data storage
let krathongs = JSON.parse(localStorage.getItem('krathongs') || '[]');
let selectedKrathongType = '';
let isAdminLoggedIn = false;

// Admin password (in real app, this should be server-side)
const ADMIN_PASSWORD = 'thenont';

// Default krathong types
let krathongTypes = JSON.parse(localStorage.getItem('krathongTypes') || JSON.stringify([
    { id: 'marigold', emoji: '🌼', image: null, name: 'ดอกดาวเรือง', meaning: 'ความรุ่งเรือง' },
    { id: 'banana', emoji: '🍌', image: null, name: 'กระทงกล้วย', meaning: 'ความอุดมสมบูรณ์' },
    { id: 'jasmine', emoji: '🌸', image: null, name: 'ดอกมะลิ', meaning: 'ความรักบริสุทธิ์' }
]));

// Default companions
let companions = JSON.parse(localStorage.getItem('companions') || JSON.stringify([
    {
        id: 'somnuek',
        name: 'นายสมนึก ธนเดชากุล',
        emoji: '🧙‍♂️',
        image: null,
        messages: [
            "ไม่ต้องเหงานะครับ ลอยกับลุงสมนึกก็ได้ ขอให้ปีนี้สุขใจนะครับ 🌕",
            "ลุงจะเป็นคู่ลอยให้นะครับ ขอให้โชคดีมีชัยตลอดไป 🙏",
            "อย่าเศร้านะครับ ลุงสมนึกอยู่เคียงข้างเสมอ ขอให้มีความสุขมาก ๆ 😊",
            "ลอยกระทงกับลุงเถอะ ขอให้ทุกสิ่งที่อธิษฐานจงเป็นจริง ✨"
        ]
    }
]));

let currentCompanion = companions[0];

// Lucky messages
const luckyMessages = [
    "ขอให้ความสุขเบิกบานมาเยือนตลอดปี",
    "ขอให้โชคดีมีชัยในทุกเรื่องราว",
    "ขอให้สุขภาพแข็งแรงและมีความสุข",
    "ขอให้ประสบความสำเร็จในสิ่งที่ปรารถนา",
    "ขอให้มีแต่สิ่งดี ๆ เข้ามาในชีวิต",
    "ขอให้ครอบครัวอบอุ่นและมีความสุข"
];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateStats();
    displayExistingKrathongs();
    updateKrathongOptions();
    updateCompanionDisplay();

    // Krathong selection
    document.addEventListener('click', function(e) {
        if (e.target.closest('.krathong-option')) {
            document.querySelectorAll('.krathong-option').forEach(opt => opt.classList.remove('selected'));
            e.target.closest('.krathong-option').classList.add('selected');
            selectedKrathongType = e.target.closest('.krathong-option').dataset.type;
        }
    });

    // Form submission
    document.getElementById('krathongForm').addEventListener('submit', function(e) {
        e.preventDefault();
        createKrathong();
    });

    // Button events
    document.getElementById('openFormBtn').addEventListener('click', openFormModal);
    document.getElementById('closeFormBtn').addEventListener('click', closeFormModal);
    document.getElementById('viewAllBtn').addEventListener('click', showAllKrathongs);
    document.getElementById('fireworksBtn').addEventListener('click', showFireworks);
    document.getElementById('shareFB').addEventListener('click', () => shareToSocial('facebook'));
    document.getElementById('shareLine').addEventListener('click', () => shareToSocial('line'));
    document.getElementById('closeLucky').addEventListener('click', () => {
        document.getElementById('luckyModal').classList.add('hidden');
    });

    // Admin events
    document.getElementById('adminBtn').addEventListener('click', openAdminLogin);
    document.getElementById('closeAdminLoginBtn').addEventListener('click', closeAdminLogin);
    document.getElementById('closeAdminBtn').addEventListener('click', closeAdmin);
    document.getElementById('adminLoginForm').addEventListener('submit', handleAdminLogin);
    document.getElementById('addKrathongForm').addEventListener('submit', addKrathongType);
    document.getElementById('addCompanionForm').addEventListener('submit', addCompanion);

    // Admin tabs
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchAdminTab(this.dataset.tab);
        });
    });

    // Close modal when clicking outside
    document.getElementById('formModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeFormModal();
        }
    });

    document.getElementById('adminLoginModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeAdminLogin();
        }
    });

    document.getElementById('adminPanel').addEventListener('click', function(e) {
        if (e.target === this) {
            closeAdmin();
        }
    });

    // Check if user has partner
    document.getElementById('partnerName').addEventListener('input', function() {
        const companion = document.getElementById('companion');
        if (this.value.trim() === '') {
            companion.style.display = 'block';
            updateCompanionMessage();
        } else {
            companion.style.display = 'none';
        }
    });

    // Show companion initially
    document.getElementById('companion').style.display = 'block';
    updateCompanionMessage();
});

// Functions
function updateCompanionMessage() {
    const messageElement = document.getElementById('companionMessage');
    const randomMessage = currentCompanion.messages[Math.floor(Math.random() * currentCompanion.messages.length)];
    messageElement.textContent = randomMessage;
}

function updateCompanionDisplay() { // ขนาดรูปตรงนายก//
    const companionElement = document.getElementById('companion');
    const companionNameElement = companionElement.querySelector('.text-center.text-white.text-sm.mt-2');
    const companionImageElement = companionElement.querySelector('.text-7xl');

    companionNameElement.textContent = currentCompanion.name;

    if (currentCompanion.image) {
        companionImageElement.innerHTML = `<img src="${currentCompanion.image}" alt="${currentCompanion.name}" class="w-16 h-16 rounded-full object-cover">`;
    } else {
        companionImageElement.textContent = currentCompanion.emoji;
    }
}

function updateKrathongOptions() {
    const container = document.querySelector('.grid.grid-cols-3.gap-4');
    container.innerHTML = '';

    krathongTypes.forEach(type => {
        const option = document.createElement('div');
        option.className = 'krathong-option bg-white rounded-lg p-4 border-2 border-gray-200 text-center';
        option.dataset.type = type.id;

        const imageDisplay = type.image ?
            `<img src="${type.image}" alt="${type.name}" class="w-12 h-12 mx-auto mb-2 rounded-full object-cover">` :
            `<div class="text-4xl mb-2">${type.emoji}</div>`;

        option.innerHTML = `
            ${imageDisplay}
            <div class="text-sm font-medium">${type.name}</div>
            <div class="text-xs text-gray-600">${type.meaning}</div>
        `;
        container.appendChild(option);
    });
}

// Admin Functions
function openAdminLogin() {
    document.getElementById('adminLoginModal').classList.remove('hidden');
}

function closeAdminLogin() {
    document.getElementById('adminLoginModal').classList.add('hidden');
    document.getElementById('adminPassword').value = '';
}

function handleAdminLogin(e) {
    e.preventDefault();
    const password = document.getElementById('adminPassword').value;

    if (password === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        closeAdminLogin();
        openAdmin();
    } else {
        alert('รหัสผ่านไม่ถูกต้อง');
    }
}

function openAdmin() {
    document.getElementById('adminPanel').classList.remove('hidden');
    updateAdminData();
}

function closeAdmin() {
    document.getElementById('adminPanel').classList.add('hidden');
}

function switchAdminTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active', 'border-blue-500', 'text-blue-600');
        tab.classList.add('border-transparent', 'text-gray-500');
    });

    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active', 'border-blue-500', 'text-blue-600');
    document.querySelector(`[data-tab="${tabName}"]`).classList.remove('border-transparent', 'text-gray-500');

    // Update tab content
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.add('hidden');
    });

    document.getElementById(`${tabName}Tab`).classList.remove('hidden');

    if (tabName === 'stats') {
        updateAdminStats();
    } else if (tabName === 'krathongs') {
        updateKrathongList();
    } else if (tabName === 'companions') {
        updateCompanionList();
    }
}

function updateAdminData() {
    updateKrathongList();
    updateCompanionList();
    updateAdminStats();
}

function updateKrathongList() {
    const container = document.getElementById('krathongList');
    container.innerHTML = '';

    krathongTypes.forEach(type => {
        const item = document.createElement('div');
        item.className = 'flex items-center justify-between bg-white p-3 rounded border';

        const imageDisplay = type.image ?
            `<img src="${type.image}" alt="${type.name}" class="w-8 h-8 rounded-full object-cover">` :
            `<span class="text-2xl">${type.emoji}</span>`;

        item.innerHTML = `
            <div class="flex items-center space-x-3">
                ${imageDisplay}
                <div>
                    <div class="font-medium">${type.name}</div>
                    <div class="text-sm text-gray-500">${type.meaning}</div>
                </div>
            </div>
            <div class="flex space-x-2">
                <button onclick="editKrathongType('${type.id}')" class="text-blue-500 hover:text-blue-700 text-sm px-2 py-1 border border-blue-300 rounded">
                    แก้ไข
                </button>
                <button onclick="deleteKrathongType('${type.id}')" class="text-red-500 hover:text-red-700">
                    🗑️
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

function updateCompanionList() {
    const container = document.getElementById('companionList');
    container.innerHTML = '';

    companions.forEach((companion, index) => {
        const item = document.createElement('div');
        item.className = 'bg-white p-3 rounded border';
        item.innerHTML = `
            <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-3">
                    <span class="text-2xl">${companion.image ? `<img src="${companion.image}" class="w-8 h-8 rounded-full object-cover">` : companion.emoji}</span>
                    <div class="font-medium">${companion.name}</div>
                </div>
                <div class="flex space-x-2">
                    <button onclick="setActiveCompanion(${index})" class="text-blue-500 hover:text-blue-700 text-sm">
                        ${currentCompanion.id === companion.id ? '✅ Active' : 'Set Active'}
                    </button>
                    <button onclick="deleteCompanion('${companion.id}')" class="text-red-500 hover:text-red-700">
                        🗑️
                    </button>
                </div>
            </div>
            <div class="text-sm text-gray-600">
                ${companion.messages.length} messages
            </div>
        `;
        container.appendChild(item);
    });
}

function updateAdminStats() {
    document.getElementById('adminTotalKrathongs').textContent = krathongs.length;
    document.getElementById('adminTotalWishes').textContent = krathongs.length;
    document.getElementById('adminTotalCompanions').textContent = companions.length;

    const tableBody = document.getElementById('recentKrathongsTable');
    tableBody.innerHTML = '';

    krathongs.slice(-10).reverse().forEach(krathong => {
        const row = document.createElement('tr');
        row.className = 'border-b';
        row.innerHTML = `
            <td class="py-2">${krathong.userName}</td>
            <td class="py-2">${krathong.partnerName}</td>
            <td class="py-2 max-w-xs truncate">${krathong.wish}</td>
            <td class="py-2">${krathongTypes.find(t => t.id === krathong.type)?.name || krathong.type}</td>
            <td class="py-2">${new Date(krathong.timestamp).toLocaleDateString('th-TH')}</td>
        `;
        tableBody.appendChild(row);
    });
}

function addKrathongType(e) {
    e.preventDefault();

    const emoji = document.getElementById('krathongEmoji').value.trim();
    const name = document.getElementById('krathongName').value.trim();
    const meaning = document.getElementById('krathongMeaning').value.trim();
    const type = document.getElementById('krathongType').value.trim();
    const imageFile = document.getElementById('krathongImage').files[0];
    const editingId = document.getElementById('editingId')?.value;

    if (!name || !meaning || !type) {
        alert('กรุณากรอกชื่อ ความหมาย และ Type ID');
        return;
    }

    // Check if editing existing krathong
    if (editingId) {
        const existingIndex = krathongTypes.findIndex(t => t.id === editingId);
        if (existingIndex === -1) {
            alert('ไม่พบกระทงที่ต้องการแก้ไข');
            return;
        }

        // Check if new ID conflicts with other krathongs (not the one being edited)
        if (type !== editingId && krathongTypes.find(t => t.id === type)) {
            alert('Type ID นี้มีอยู่แล้ว');
            return;
        }

        const existingKrathong = krathongTypes[existingIndex];
        const updatedKrathong = {
            id: type,
            emoji: emoji || existingKrathong.emoji,
            image: existingKrathong.image, // Keep existing image if no new one
            name,
            meaning
        };

        if (imageFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                updatedKrathong.image = e.target.result;
                krathongTypes[existingIndex] = updatedKrathong;
                localStorage.setItem('krathongTypes', JSON.stringify(krathongTypes));
                updateKrathongOptions();
                updateKrathongList();
                resetKrathongForm();
                alert('แก้ไขกระทงเรียบร้อยแล้ว');
            };
            reader.readAsDataURL(imageFile);
        } else {
            krathongTypes[existingIndex] = updatedKrathong;
            localStorage.setItem('krathongTypes', JSON.stringify(krathongTypes));
            updateKrathongOptions();
            updateKrathongList();
            resetKrathongForm();
            alert('แก้ไขกระทงเรียบร้อยแล้ว');
        }
        return;
    }

    // Adding new krathong
    if (!emoji && !imageFile) {
        alert('กรุณาเลือกรูปภาพหรือใส่ emoji');
        return;
    }

    if (krathongTypes.find(t => t.id === type)) {
        alert('Type ID นี้มีอยู่แล้ว');
        return;
    }

    const krathongData = {
        id: type,
        emoji: emoji || '🌸',
        image: null,
        name,
        meaning
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            krathongData.image = e.target.result;
            krathongTypes.push(krathongData);
            localStorage.setItem('krathongTypes', JSON.stringify(krathongTypes));
            updateKrathongOptions();
            updateKrathongList();
            resetKrathongForm();
            alert('เพิ่มกระทงใหม่เรียบร้อยแล้ว');
        };
        reader.readAsDataURL(imageFile);
    } else {
        krathongTypes.push(krathongData);
        localStorage.setItem('krathongTypes', JSON.stringify(krathongTypes));
        updateKrathongOptions();
        updateKrathongList();
        resetKrathongForm();
        alert('เพิ่มกระทงใหม่เรียบร้อยแล้ว');
    }
}

function resetKrathongForm() {
    const form = document.getElementById('addKrathongForm');
    form.reset();

    // Reset button to add mode
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Add Krathong Type';
    submitBtn.className = 'flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg';

    // Hide cancel button
    const cancelBtn = document.getElementById('cancelEditBtn');
    cancelBtn.classList.add('hidden');

    // Remove edit field
    const editField = form.querySelector('#editingId');
    if (editField) {
        editField.remove();
    }
}

function addCompanion(e) {
    e.preventDefault();

    const name = document.getElementById('companionName').value.trim();
    const emoji = document.getElementById('companionEmoji').value.trim();
    const messagesText = document.getElementById('companionMessages').value.trim();
    const imageFile = document.getElementById('companionImage').files[0];

    if (!name || !messagesText) {
        alert('กรุณากรอกชื่อและข้อความ');
        return;
    }

    const messages = messagesText.split('\n').filter(msg => msg.trim());

    if (messages.length === 0) {
        alert('กรุณาใส่ข้อความอย่างน้อย 1 ข้อความ');
        return;
    }

    const companion = {
        id: Date.now().toString(),
        name,
        emoji: emoji || '👤',
        image: null,
        messages
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            companion.image = e.target.result;
            companions.push(companion);
            localStorage.setItem('companions', JSON.stringify(companions));
            updateCompanionList();
            document.getElementById('addCompanionForm').reset();
            alert('เพิ่มตัวละครใหม่เรียบร้อยแล้ว');
        };
        reader.readAsDataURL(imageFile);
    } else {
        companions.push(companion);
        localStorage.setItem('companions', JSON.stringify(companions));
        updateCompanionList();
        document.getElementById('addCompanionForm').reset();
        alert('เพิ่มตัวละครใหม่เรียบร้อยแล้ว');
    }
}

function editKrathongType(typeId) {
    const type = krathongTypes.find(t => t.id === typeId);
    if (!type) return;

    // Fill form with existing data
    document.getElementById('krathongEmoji').value = type.emoji;
    document.getElementById('krathongName').value = type.name;
    document.getElementById('krathongMeaning').value = type.meaning;
    document.getElementById('krathongType').value = type.id;

    // Change form to edit mode
    const form = document.getElementById('addKrathongForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Krathong Type';
    submitBtn.className = 'flex-1 bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg';

    // Show cancel button
    const cancelBtn = document.getElementById('cancelEditBtn');
    cancelBtn.classList.remove('hidden');

    // Add hidden field to track edit mode
    let editField = form.querySelector('#editingId');
    if (!editField) {
        editField = document.createElement('input');
        editField.type = 'hidden';
        editField.id = 'editingId';
        form.appendChild(editField);
    }
    editField.value = typeId;

    // Scroll to form
    form.scrollIntoView({ behavior: 'smooth' });
}

function deleteKrathongType(typeId) {
    if (krathongTypes.length <= 1) {
        alert('ต้องมีกระทงอย่างน้อย 1 ประเภท');
        return;
    }

    if (confirm('ต้องการลบกระทงนี้หรือไม่?')) {
        krathongTypes = krathongTypes.filter(t => t.id !== typeId);
        localStorage.setItem('krathongTypes', JSON.stringify(krathongTypes));
        updateKrathongOptions();
        updateKrathongList();
    }
}

function deleteCompanion(companionId) {
    if (companions.length <= 1) {
        alert('ต้องมีตัวละครอย่างน้อย 1 ตัว');
        return;
    }

    if (confirm('ต้องการลบตัวละครนี้หรือไม่?')) {
        companions = companions.filter(c => c.id !== companionId);

        if (currentCompanion.id === companionId) {
            currentCompanion = companions[0];
            updateCompanionDisplay();
        }

        localStorage.setItem('companions', JSON.stringify(companions));
        updateCompanionList();
    }
}

function setActiveCompanion(index) {
    currentCompanion = companions[index];
    updateCompanionDisplay();
    updateCompanionMessage();
    updateCompanionList();
}

function openFormModal() {
    document.getElementById('formModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeFormModal() {
    document.getElementById('formModal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function createKrathong() {
    const userName = document.getElementById('userName').value.trim();
    const partnerName = document.getElementById('partnerName').value.trim();
    const userWish = document.getElementById('userWish').value.trim();

    if (!userName || !userWish || !selectedKrathongType) {
        alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        return;
    }

    const krathong = {
        id: Date.now(),
        userName,
        partnerName: partnerName || currentCompanion.name,
        wish: userWish,
        type: selectedKrathongType,
        timestamp: new Date().toISOString(),
        x: Math.random() * 80 + 10,
        y: Math.random() * 20 + 70
    };

    krathongs.push(krathong);
    localStorage.setItem('krathongs', JSON.stringify(krathongs));

    animateKrathongFloat(krathong);
    updateStats();

    // Reset form and close modal
    document.getElementById('krathongForm').reset();
    document.querySelectorAll('.krathong-option').forEach(opt => opt.classList.remove('selected'));
    selectedKrathongType = '';
    closeFormModal();

    // Show companion again if no partner
    if (!partnerName) {
        document.getElementById('companion').style.display = 'block';
        updateCompanionMessage();
    }
}

function animateKrathongFloat(krathong) {
    const container = document.getElementById('krathongsContainer');
    const krathongElement = document.createElement('div');
    krathongElement.className = 'krathong';
    krathongElement.style.bottom = '300px';
    krathongElement.style.left = '-100px';
    krathongElement.style.cursor = 'pointer';
    krathongElement.title = `${krathong.userName} & ${krathong.partnerName}: ${krathong.wish}`;

    // Get krathong display
    const krathongType = krathongTypes.find(t => t.id === krathong.type);
    let krathongDisplay;

    if (krathongType && krathongType.image) {
        krathongDisplay = `<img src="${krathongType.image}" alt="${krathongType.name}" class="w-20 h-20 rounded-full object-cover">`;
    } else {
        const krathongEmoji = krathongType ? krathongType.emoji : '🌸';
        krathongDisplay = `<div class="text-8xl">${krathongEmoji}</div>`;
    }

    krathongElement.innerHTML = `
        <div class="transform scale-125">${krathongDisplay}</div>
        <div class="candle-light" style="top: 20px; left: 50%; transform: translateX(-50%);"></div>
    `;

    container.appendChild(krathongElement);

    // Show wish bubble
    setTimeout(() => {
        const wishElement = document.createElement('div');
        wishElement.className = 'wish-bubble';
        wishElement.textContent = krathong.wish;
        wishElement.style.bottom = '380px';
        wishElement.style.left = '50px';
        container.appendChild(wishElement);

        setTimeout(() => {
            if (container.contains(wishElement)) {
                container.removeChild(wishElement);
            }
        }, 8000);
    }, 2000);

    // Show lucky message after first animation
    setTimeout(() => {
        showLuckyMessage();
    }, 15000);

    // Loop the krathong animation every 5 minutes (8s animation + 5 minutes pause)
    function loopKrathong() {
        setTimeout(() => {
            // Reset position and restart animation
            krathongElement.style.left = '-100px';
            krathongElement.style.animation = 'none';
            // Force reflow
            krathongElement.offsetHeight;
            krathongElement.style.animation = 'krathongFloat 15s linear infinite';

            // Show wish text again
            setTimeout(() => {
                const wishElement = document.createElement('div');
                wishElement.className = 'wish-bubble';
                wishElement.textContent = krathong.wish;
                wishElement.style.bottom = '380px';
                wishElement.style.left = '50px';
                container.appendChild(wishElement);

                setTimeout(() => {
                    if (container.contains(wishElement)) {
                        container.removeChild(wishElement);
                    }
                }, 8000);
            }, 2000);

            // Schedule next loop
            loopKrathong();
        }, 308000); // 15 seconds animation + 5 minutes (300 seconds) pause
    }

    // Start the loop after first animation completes
    loopKrathong();
}
// กระทงลอย
function displayExistingKrathongs() {
    const container = document.getElementById('krathongsContainer');

    krathongs.forEach(krathong => {
        const krathongElement = document.createElement('div');
        krathongElement.className = 'floating-lotus';
        krathongElement.style.position = 'absolute';
        krathongElement.style.left = krathong.x + '%';
        krathongElement.style.top = krathong.y + '%';
        krathongElement.style.cursor = 'pointer';
        krathongElement.title = `${krathong.userName} & ${krathong.partnerName}: ${krathong.wish}`;

        const krathongType = krathongTypes.find(t => t.id === krathong.type);

        if (krathongType && krathongType.image) {
            krathongElement.innerHTML = `<img src="${krathongType.image}" alt="${krathongType.name}" class="w-8 h-8 rounded-full object-cover">`;
        } else {
            const krathongEmoji = krathongType ? krathongType.emoji : '🌸';
            krathongElement.style.fontSize = '50px';
            krathongElement.textContent = krathongEmoji;
        }

        container.appendChild(krathongElement);
    });
}

function updateStats() {
    document.getElementById('totalKrathongs').textContent = krathongs.length;
    document.getElementById('totalWishes').textContent = krathongs.length;
}

function showLuckyMessage() {
    const modal = document.getElementById('luckyModal');
    const messageElement = document.getElementById('luckyMessage');
    const randomMessage = luckyMessages[Math.floor(Math.random() * luckyMessages.length)];

    messageElement.textContent = randomMessage;
    modal.classList.remove('hidden');
}

function showAllKrathongs() {
    alert(`มีกระทงทั้งหมด ${krathongs.length} ใบ กำลังลอยอยู่ในแม่น้ำ\n\nกระทงล่าสุด:\n${krathongs.slice(-3).map(k => `• ${k.userName}: ${k.wish}`).join('\n')}`);
}

function showFireworks() {
    // Create regular fireworks effect
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const firework = document.createElement('div');
            firework.className = 'fireworks';
            firework.style.top = Math.random() * 50 + 10 + '%';
            firework.style.left = Math.random() * 80 + 10 + '%';
            firework.style.animationDelay = Math.random() * 2 + 's';
            document.body.appendChild(firework);

            setTimeout(() => {
                if (document.body.contains(firework)) {
                    document.body.removeChild(firework);
                }
            }, 2000);
        }, i * 300);
    }

    // Create heart fireworks
    const heartColors = ['❤️', '💖', '💕', '💗', '💝', '💘'];
    for (let i = 0; i < 6; i++) {
        setTimeout(() => {
            const heartFirework = document.createElement('div');
            heartFirework.className = 'heart-firework';
            heartFirework.textContent = heartColors[Math.floor(Math.random() * heartColors.length)];
            heartFirework.style.top = Math.random() * 40 + 20 + '%';
            heartFirework.style.left = Math.random() * 70 + 15 + '%';
            heartFirework.style.animationDelay = Math.random() * 1 + 's';
            document.body.appendChild(heartFirework);

            setTimeout(() => {
                if (document.body.contains(heartFirework)) {
                    document.body.removeChild(heartFirework);
                }
            }, 3000);
        }, i * 400);
    }

    // Create colorful sparkles
    const sparkleColors = ['#FF69B4', '#FFD700', '#00CED1', '#FF6347', '#98FB98', '#DDA0DD', '#F0E68C', '#87CEEB'];
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.top = Math.random() * 60 + 10 + '%';
            sparkle.style.left = Math.random() * 80 + 10 + '%';
            sparkle.style.background = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
            sparkle.style.boxShadow = `0 0 10px ${sparkleColors[Math.floor(Math.random() * sparkleColors.length)]}`;

            // Random direction for sparkle movement
            const dx = (Math.random() - 0.5) * 200;
            const dy = (Math.random() - 0.5) * 200;
            sparkle.style.setProperty('--dx', dx + 'px');
            sparkle.style.setProperty('--dy', dy + 'px');

            sparkle.style.animationDelay = Math.random() * 1 + 's';
            document.body.appendChild(sparkle);

            setTimeout(() => {
                if (document.body.contains(sparkle)) {
                    document.body.removeChild(sparkle);
                }
            }, 2000);
        }, i * 100);
    }
}

function shareToSocial(platform) {
    const message = "ฉันลอยกระทงออนไลน์แล้ว! มาร่วมลอยกระทงกับเราสิ 🪷✨";
    const url = window.location.href;

    if (platform === 'facebook') {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'line') {
        window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    }
}

// Auto-update companion message every 10 seconds
setInterval(updateCompanionMessage, 10000);
