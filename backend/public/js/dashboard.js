const $ = id => document.getElementById(id);

const role = document.body.dataset.role;

// DINH DANG TIEN VIET NAM
function formatMoney(value) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(Number(value) || 0);
}

// DINH DANG NGAY
function formatDate(value) {
    if (!value) return '---';

    return new Date(value).toLocaleString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh'
    });
}

// DONG HO
function updateClock() {
    $('clock').textContent = new Date()
        .toLocaleTimeString('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh'
        });
}

updateClock();

setInterval(updateClock, 1000);

// MENU RESPONSIVE
$('menuToggle').addEventListener('click', () => {
    $('sidebar').classList.toggle('open');
});

document.addEventListener('click', event => {
    if (
        window.innerWidth <= 950 &&
        !$('sidebar').contains(event.target) &&
        !$('menuToggle').contains(event.target)
    ) {
        $('sidebar').classList.remove('open');
    }
});

// GOI API WEBSITE
async function getData(url) {
    const response = await fetch(url, {
        credentials: 'same-origin',
        cache: 'no-store'
    });

    if (response.redirected || response.status === 401) {
        window.location.href = '/login';
        throw new Error('Phiên đăng nhập đã hết hạn');
    }

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Không thể tải dữ liệu'
        );
    }

    return result;
}

// CAP NHAT VAN BAN
function setText(id, value) {
    const element = $(id);

    if (element) {
        element.textContent = value ?? 0;
    }
}

// TRANG THAI DON HANG
const statusNames = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    picked_up: 'Đã nhận đồ',
    washing: 'Đang giặt',
    drying: 'Đang sấy',
    ironing: 'Đang ủi',
    ready: 'Đã đóng gói',
    delivering: 'Đang giao',
    delivered: 'Đã giao đồ',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy'
};

// DASHBOARD
async function loadDashboard() {
    const result = await getData('/web/dashboard/data');
    const data = result.data;

    const fields = [
        'totalOrders',
        'pendingOrders',
        'processingOrders',
        'completedOrders',
        'cancelledOrders',
        'totalCustomers',
        'totalStaff',
        'totalServices',
        'totalSchedules',
        'totalAssignments'
    ];

    fields.forEach(field => {
        setText(field, data[field]);
    });

    const moneyFields = [
        'totalRevenue',
        'unpaidAmount',
        'reconciledAmount',
        'refundedAmount'
    ];

    moneyFields.forEach(field => {
        setText(field, formatMoney(data[field]));
    });

    setText(
        'averageRating',
        data.totalReviews
            ? data.averageRating + '/5'
            : 'Chưa có'
    );

    const percent = Math.max(
        0,
        Math.min(100, Number(data.completionRate) || 0)
    );

    setText('completionRate', percent + '%');

    const circle = document.querySelector('.completion-circle');

    circle.style.background =
        `conic-gradient(#00f5ff ${percent * 3.6}deg, #263247 0deg)`;

    renderOrders(data.recentOrders || []);
}

// HIEN THI DON HANG
function renderOrders(orders) {
    const tbody = $('recentOrders');

    tbody.replaceChildren();

    if (!orders.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');

        td.colSpan = 5;
        td.className = 'empty-state';
        td.textContent = 'Chưa có đơn hàng nào';

        tr.appendChild(td);
        tbody.appendChild(tr);

        return;
    }

    orders.forEach(order => {
        const tr = document.createElement('tr');

        const values = [
            order.orderCode,
            order.customerId?.fullname || 'Khách hàng',
            formatMoney(order.totalAmount)
        ];

        values.forEach(value => {
            const td = document.createElement('td');

            td.textContent = value;
            tr.appendChild(td);
        });

        const statusCell = document.createElement('td');
        const badge = document.createElement('span');

        badge.className = 'status';

        if (statusNames[order.status]) {
            badge.classList.add(order.status);
        }

        badge.textContent =
            statusNames[order.status] || order.status;

        statusCell.appendChild(badge);

        tr.appendChild(statusCell);

        const dateCell = document.createElement('td');

        dateCell.textContent = formatDate(order.createdAt);

        tr.appendChild(dateCell);

        tbody.appendChild(tr);
    });
}

// VE BIEU DO DOANH THU
async function loadRevenue() {
    const days = $('revenueDays').value;

    const result = await getData(
        '/web/dashboard/revenue?days=' +
        encodeURIComponent(days)
    );

    setText(
        'chartRevenue',
        formatMoney(result.totalRevenue)
    );

    const chart = $('revenueChart');

    chart.replaceChildren();

    const data = result.data || [];

    if (!data.length) {
        chart.textContent = 'Chưa có dữ liệu doanh thu';
        return;
    }

    const maximum = Math.max(
        1,
        ...data.map(item => Number(item.revenue) || 0)
    );

    data.forEach((item, index) => {
        const column = document.createElement('div');

        column.className = 'bar-column';

        column.title =
            item.date + ': ' + formatMoney(item.revenue);

        const area = document.createElement('div');

        area.className = 'bar-area';

        const bar = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg'
        );

        bar.classList.add('bar');

        bar.setAttribute('viewBox', '0 0 20 100');

        bar.setAttribute(
            'preserveAspectRatio',
            'none'
        );

        bar.style.height =
            (item.revenue / maximum * 100) + '%';

        const rect = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'rect'
        );

        rect.setAttribute('width', '20');
        rect.setAttribute('height', '100');
        rect.setAttribute('rx', '2');
        rect.setAttribute(
            'fill',
            index % 2 === 0 ? '#00f5ff' : '#a855f7'
        );

        bar.appendChild(rect);
        area.appendChild(bar);

        const label = document.createElement('small');

        label.textContent =
            item.date.slice(8, 10) + '/' +
            item.date.slice(5, 7);

        column.appendChild(area);
        column.appendChild(label);

        chart.appendChild(column);
    });
}

// DICH VU PHO BIEN
async function loadServices() {
    const result = await getData(
        '/web/dashboard/services'
    );

    const container = $('popularServices');

    container.replaceChildren();

    const services = result.data || [];

    if (!services.length) {
        const message = document.createElement('p');

        message.className = 'empty-state';

        message.textContent =
            'Chưa có đơn hàng hoàn thành để thống kê dịch vụ';

        container.appendChild(message);

        return;
    }

    const maximum = Math.max(
        1,
        ...services.map(item => item.totalOrders)
    );

    services.forEach(service => {
        const row = document.createElement('div');

        row.className = 'service-stat';

        const info = document.createElement('div');

        info.className = 'service-stat-info';

        const name = document.createElement('span');

        name.textContent = service.serviceName;

        const count = document.createElement('span');

        count.textContent =
            service.totalOrders + ' đơn';

        info.appendChild(name);
        info.appendChild(count);

        const track = document.createElement('div');

        track.className = 'service-track';

        const progress = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg'
        );

        progress.classList.add('service-progress');

        progress.setAttribute('viewBox', '0 0 100 10');

        progress.setAttribute(
            'preserveAspectRatio',
            'none'
        );

        progress.style.width =
            (service.totalOrders / maximum * 100) + '%';

        const rect = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'rect'
        );

        rect.setAttribute('width', '100');
        rect.setAttribute('height', '10');
        rect.setAttribute('fill', '#00f5ff');

        progress.appendChild(rect);
        track.appendChild(progress);

        row.appendChild(info);
        row.appendChild(track);

        container.appendChild(row);
    });
}

// TAI TOAN BO DU LIEU
async function refreshDashboard() {
    const button = $('refreshButton');

    button.disabled = true;
    button.textContent = 'Đang tải...';

    $('statusMessage').textContent = '';

    try {
        const results = await Promise.allSettled([
            loadDashboard(),
            loadRevenue(),
            loadServices()
        ]);

        if (results.some(result => result.status === 'rejected')) {
            $('statusMessage').textContent =
                'Một số dữ liệu chưa tải được. Vui lòng thử lại.';
        }

    } finally {
        button.disabled = false;
        button.textContent = '↻ Làm mới';
    }
}

// KHOI TAO DASHBOARD ADMIN
if (role === 'admin') {
    $('refreshButton').addEventListener(
        'click',
        refreshDashboard
    );

    $('revenueDays').addEventListener(
        'change',
        refreshDashboard
    );

    refreshDashboard();
}