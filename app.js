// Google Auth
function handleCredentialResponse(response) {
    try {
        const payload = parseJwt(response.credential);
        openDashboard(payload.name);
    } catch (error) {
        console.error("Google Auth xatoligi:", error);
        alert("Google orqali kirishda xatolik yuz berdi.");
    }
}

// Mehmon sifatida kirish
function loginAsGuest(e) {
    e.preventDefault();
    const guestName = document.getElementById('guest-name').value.trim();
    if (guestName) {
        openDashboard(guestName);
    }
}

// Dashboardni ochish
function openDashboard(userName) {
    document.getElementById('user-name').innerText = userName;
    document.getElementById('user-avatar').innerText = userName.charAt(0).toUpperCase();
    
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    loadDebts();
}

// JWT Tokenni dekolash
function parseJwt(token) {
    let base64Url = token.split('.')[1];
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    let jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
}

// Chiqish
function logout() {
    location.reload();
}

// Qarzni saqlash
document.getElementById('debt-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const phone = document.getElementById('phone').value.trim();
    const amount = document.getElementById('amount').value;
    const dueDate = document.getElementById('dueDate').value;

    const newDebt = {
        id: Date.now(),
        phone,
        amount: Number(amount).toLocaleString('uz-UZ'),
        dueDate
    };

    let debts = JSON.parse(localStorage.getItem('debts')) || [];
    debts.unshift(newDebt);
    localStorage.setItem('debts', JSON.stringify(debts));

    this.reset();
    loadDebts();
});

// Qarzni o'chirish
function deleteDebt(id) {
    if (confirm("Ushbu yozuvni ro'yxatdan o'chirmoqchimisiz?")) {
        let debts = JSON.parse(localStorage.getItem('debts')) || [];
        debts = debts.filter(debt => debt.id !== id);
        localStorage.setItem('debts', JSON.stringify(debts));
        loadDebts();
    }
}

// Ro'yxatni yuklash
function loadDebts() {
    const debtList = document.getElementById('debt-list');
    const debtCount = document.getElementById('debt-count');
    debtList.innerHTML = '';
    
    const debts = JSON.parse(localStorage.getItem('debts')) || [];
    const today = new Date().toISOString().split('T')[0];

    debtCount.innerText = `${debts.length} ta`;

    if (debts.length === 0) {
        debtList.innerHTML = '<p style="color:#94a3b8; font-size:13px; text-align:center; padding: 15px 0;">Hozircha qarzlar yo\'q</p>';
        return;
    }

    debts.forEach(debt => {
        const li = document.createElement('li');
        const isExpired = debt.dueDate <= today;

        li.className = `debt-item ${isExpired ? 'expired' : ''}`;

        const smsText = encodeURIComponent(`Hurmatli mijoz, qarzingizni (${debt.amount} so'm) to'lash muddati (${debt.dueDate}) keldi.`);

        li.innerHTML = `
            <div class="debt-info">
                <span class="phone-num">${debt.phone}</span>
                <span class="amount-num">${debt.amount} so'm</span>
                <span class="date-info">
                    ${isExpired ? '⚠️ Muddati keldi:' : 'Muddat:'} ${debt.dueDate}
                </span>
            </div>
            
            <div class="actions">
                <a href="sms:${debt.phone}?body=${smsText}" class="action-btn btn-sms">
                    💬 SMS
                </a>
                <button onclick="deleteDebt(${debt.id})" class="action-btn btn-del" title="O'chirish">
                    ✕
                </button>
            </div>
        `;
        
        debtList.appendChild(li);
    });
}