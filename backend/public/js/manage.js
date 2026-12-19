const $ = id => document.getElementById(id);

const role = document.body.dataset.role;
const section = document.body.dataset.section;

const isAdmin = role === 'admin';
const isCustomer = role === 'customer';
const isStaff = role === 'staff';

let records = [];
let currentPage = 1;
let totalPages = 1;
let formHandler = null;

const labels = {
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
    cancelled: 'Đã hủy',
    assigned: 'Đã phân công',
    processing: 'Đang thực hiện',
    pickup: 'Nhận đồ',
    delivery: 'Trả đồ',
    cash: 'Tiền mặt',
    transfer_simulated: 'Chuyển khoản giả lập',
    unpaid: 'Chưa thanh toán',
    paid: 'Đã thanh toán',
    refunded: 'Đã hoàn tiền',
    admin: 'Quản trị viên',
    staff: 'Nhân viên',
    customer: 'Khách hàng'
};

const transitions = {
    confirmed: ['picked_up'],
    picked_up: ['washing'],
    washing: ['drying', 'ready'],
    drying: ['ironing', 'ready'],
    ironing: ['ready'],
    ready: ['delivering'],
    delivering: ['delivered']
};

const money = value =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(Number(value) || 0);

const dateText = value => value
    ? new Date(value).toLocaleString('vi-VN')
    : '---';

const configs = {
    services: {
        title: 'QUẢN LÝ DỊCH VỤ',
        description: 'Quản lý dịch vụ giặt ủi và bảng giá.',
        endpoint: '/services',
        columns: ['Tên dịch vụ', 'Danh mục', 'Đơn giá', 'Đơn vị', 'Trạng thái'],
        values: r => [
            r.name,
            r.category,
            money(r.price),
            r.unit,
            r.active ? 'Đang cung cấp' : 'Đã ngừng'
        ],
        create: isAdmin
    },

    orders: {
        title: 'QUẢN LÝ ĐƠN GIẶT',
        description: 'Theo dõi đơn hàng và tiến độ xử lý.',
        endpoint: '/orders',
        columns: ['Mã đơn', 'Khách hàng', 'Tổng tiền', 'Trạng thái', 'Ngày tạo'],
        values: r => [
            r.orderCode,
            r.customerId?.fullname || 'Khách hàng',
            money(r.totalAmount),
            labels[r.status] || r.status,
            dateText(r.createdAt)
        ],
        filters: Object.keys({
            pending: 1,
            confirmed: 1,
            picked_up: 1,
            washing: 1,
            drying: 1,
            ironing: 1,
            ready: 1,
            delivering: 1,
            delivered: 1,
            completed: 1,
            cancelled: 1
        }),
        create: isCustomer
    },

    schedules: {
        title: 'LỊCH NHẬN TRẢ ĐỒ',
        description: 'Quản lý thời gian nhận đồ và giao trả.',
        endpoint: '/schedules',
        columns: ['Mã đơn', 'Loại lịch', 'Thời gian', 'Trạng thái'],
        values: r => [
            r.orderId?.orderCode || '---',
            labels[r.type] || r.type,
            dateText(r.scheduledAt),
            labels[r.status] || r.status
        ],
        filters: ['pending', 'confirmed', 'completed', 'cancelled'],
        create: isAdmin
    },

    staff: {
        title: 'QUẢN LÝ NHÂN VIÊN',
        description: 'Quản lý tài khoản và thông tin nhân viên.',
        endpoint: '/users?role=staff',
        columns: ['Họ tên', 'Email', 'Điện thoại', 'Trạng thái'],
        values: r => [
            r.fullname,
            r.email,
            r.phone,
            r.active ? 'Hoạt động' : 'Đã khóa'
        ],
        create: isAdmin
    },

    customers: {
        title: 'QUẢN LÝ KHÁCH HÀNG',
        description: 'Quản lý thông tin khách hàng.',
        endpoint: '/users?role=customer',
        columns: ['Họ tên', 'Email', 'Điện thoại', 'Trạng thái'],
        values: r => [
            r.fullname,
            r.email,
            r.phone,
            r.active ? 'Hoạt động' : 'Đã khóa'
        ],
        create: false
    },

    assignments: {
        title: 'PHÂN CÔNG CÔNG VIỆC',
        description: 'Phân công và theo dõi công việc nhân viên.',
        endpoint: '/assignments',
        columns: ['Mã đơn', 'Nhân viên', 'Công việc', 'Trạng thái'],
        values: r => [
            r.orderId?.orderCode || '---',
            r.staffId?.fullname || '---',
            r.taskType === 'processing'
                ? 'Giặt ủi'
                : labels[r.taskType],
            labels[r.status] || r.status
        ],
        filters: ['assigned', 'processing', 'completed', 'cancelled'],
        create: isAdmin
    },

    payments: {
        title: 'THANH TOÁN VÀ ĐỐI SOÁT',
        description: 'Quản lý thanh toán giả lập và doanh thu.',
        endpoint: '/payments',
        columns: ['Mã đơn', 'Số tiền', 'Phương thức', 'Trạng thái', 'Đối soát'],
        values: r => [
            r.orderId?.orderCode || '---',
            money(r.amount),
            labels[r.method],
            labels[r.status],
            r.reconciled ? 'Đã đối soát' : 'Chưa đối soát'
        ],
        filters: ['unpaid', 'paid', 'refunded'],
        create: isAdmin || isCustomer
    },

    reviews: {
        title: 'ĐÁNH GIÁ DỊCH VỤ',
        description: 'Theo dõi chất lượng dịch vụ và phản hồi.',
        endpoint: '/reviews',
        columns: ['Khách hàng', 'Mã đơn', 'Số sao', 'Nhận xét'],
        values: r => [
            r.customerId?.fullname || '---',
            r.orderId?.orderCode || '---',
            '★'.repeat(r.rating) + ' ' + r.rating + '/5',
            r.comment
        ],
        create: isCustomer
    },

    profile: {
        title: 'HỒ SƠ CÁ NHÂN',
        description: 'Quản lý thông tin tài khoản của bạn.',
        endpoint: '/profile',
        columns: ['Họ tên', 'Email', 'Điện thoại', 'Địa chỉ', 'Vai trò'],
        values: r => [
            r.fullname,
            r.email,
            r.phone,
            r.address,
            labels[r.role]
        ],
        create: false
    }
};

const config = configs[section];

// GOI API
async function api(url, method = 'GET', body) {
    const options = {
        method,
        credentials: 'same-origin',
        cache: 'no-store'
    };

    if (body !== undefined) {
        options.headers = {
            'Content-Type': 'application/json'
        };

        options.body = JSON.stringify(body);
    }

    const response = await fetch('/manage' + url, options);

    if (response.redirected || response.status === 401) {
        location.href = '/login';
        throw new Error('Phiên đăng nhập đã hết hạn');
    }

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || 'Yêu cầu thất bại');
    }

    return result;
}

function notify(message, type = 'success') {
    $('notification').textContent = message;
    $('notification').className = type;
}

// TAO PHAN TU HTML AN TOAN
function element(tag, text, className) {
    const el = document.createElement(tag);

    if (text !== undefined) {
        el.textContent = text;
    }

    if (className) el.className = className;

    return el;
}

function addAction(cell, title, handler, type = '') {
    const button = element(
        'button',
        title,
        'action-button ' + type
    );

    button.type = 'button';

    button.addEventListener('click', async () => {
        try {
            await handler();
        } catch (error) {
            notify(error.message, 'error');
        }
    });

    cell.appendChild(button);
}

// THAO TAC CO XAC NHAN
async function perform(url, method, body, question) {
    if (question && !confirm(question)) return;

    const result = await api(url, method, body);

    notify(result.message || 'Thao tác thành công');

    await loadRecords();
}

// TAI DU LIEU
async function loadRecords() {
    try {
        $('refreshButton').disabled = true;

        let endpoint = config.endpoint;

        if (section === 'orders') {
            const params = new URLSearchParams({
                page: currentPage,
                limit: 20
            });

            if ($('searchInput').value.trim()) {
                params.set('search', $('searchInput').value.trim());
            }

            if ($('filterStatus').value) {
                params.set('status', $('filterStatus').value);
            }

            endpoint += '?' + params.toString();
        }

        const result = await api(endpoint);

        records = Array.isArray(result.data)
            ? result.data
            : result.data
                ? [result.data]
                : [];

        totalPages = Math.max(1, result.totalPages || 1);

        if (currentPage > totalPages) {
            currentPage = totalPages;
            return loadRecords();
        }

        renderTable();

    } catch (error) {
        notify(error.message, 'error');
    } finally {
        $('refreshButton').disabled = false;
    }
}

// HIEN THI BANG
function renderTable() {
    const head = $('tableHead');
    const body = $('tableBody');

    head.replaceChildren();
    body.replaceChildren();

    const headerRow = document.createElement('tr');

    [...config.columns, 'Thao tác'].forEach(title => {
        headerRow.appendChild(element('th', title));
    });

    head.appendChild(headerRow);

    const keyword = $('searchInput').value.trim().toLowerCase();
    const filter = $('filterStatus').value;

    const filtered = records.filter(record => {
        if (section === 'orders') return true;

        const text = config.values(record)
            .join(' ')
            .toLowerCase();

        return (
            text.includes(keyword) &&
            (!filter || record.status === filter)
        );
    });

    $('recordCount').textContent = filtered.length;

    if (!filtered.length) {
        const tr = document.createElement('tr');

        const td = element(
            'td',
            'Chưa có dữ liệu phù hợp',
            'empty-state'
        );

        td.colSpan = config.columns.length + 1;

        tr.appendChild(td);
        body.appendChild(tr);
    }

    filtered.forEach(record => {
        const tr = document.createElement('tr');

        config.values(record).forEach(value => {
            tr.appendChild(element('td', value ?? '---'));
        });

        const actions = document.createElement('td');

        renderActions(actions, record);

        tr.appendChild(actions);

        body.appendChild(tr);
    });

    $('pagination').hidden = section !== 'orders';

    $('pageInfo').textContent =
        'Trang ' + currentPage + '/' + totalPages;

    $('prevPage').disabled = currentPage <= 1;
    $('nextPage').disabled = currentPage >= totalPages;
}

// NUT THAO TAC THEO PHAN HE
function renderActions(cell, r) {
    const id = r._id;

    if (section === 'services' && isAdmin) {
        addAction(cell, 'Sửa', () => editService(r));

        if (r.active) {
            addAction(cell, 'Ngừng cung cấp', () =>
                perform(
                    '/services/' + id,
                    'DELETE',
                    undefined,
                    'Ngừng cung cấp dịch vụ này?'
                ), 'danger'
            );
        } else {
            addAction(cell, 'Khôi phục', () =>
                perform('/services/' + id, 'PUT', {
                    active: true
                }), 'success'
            );
        }
    }

    if (section === 'orders') {
        addAction(cell, 'Chi tiết', () => showOrder(id));

        if (r.status === 'pending' && (isAdmin || isCustomer)) {
            addAction(cell, 'Sửa', () => editOrder(r));

            addAction(cell, 'Hủy đơn', () =>
                perform(
                    '/orders/' + id,
                    'DELETE',
                    undefined,
                    'Bạn có muốn hủy đơn này?'
                ), 'danger'
            );
        }

        if (isAdmin && r.status === 'pending') {
            addAction(cell, 'Xác nhận', () =>
                perform('/orders/' + id + '/confirm', 'PUT', {}),
                'success'
            );
        }

        if ((isAdmin || isStaff) && transitions[r.status]) {
            addAction(cell, 'Tiến độ', () => changeOrderStatus(r));
        }

        if (isCustomer && r.status === 'delivered') {
            addAction(cell, 'Đã nhận đồ', () =>
                perform('/orders/' + id + '/received', 'PUT', {}),
                'success'
            );
        }
    }

    if (section === 'schedules' && isAdmin) {
        if (r.status !== 'completed') {
            addAction(cell, 'Sửa', () => editSchedule(r));
        }

        if (
            r.type === 'delivery' &&
            ['pending', 'confirmed'].includes(r.status)
        ) {
            addAction(cell, 'Hủy lịch', () =>
                perform(
                    '/schedules/' + id,
                    'DELETE',
                    undefined,
                    'Hủy lịch trả đồ này?'
                ), 'danger'
            );
        }
    }

    if (['staff', 'customers'].includes(section) && isAdmin) {
        addAction(cell, 'Sửa', () => editUser(r));

        if (r.active) {
            addAction(cell, 'Khóa', () =>
                perform(
                    '/users/' + id,
                    'DELETE',
                    undefined,
                    'Khóa tài khoản này?'
                ), 'danger'
            );
        } else {
            addAction(cell, 'Mở khóa', () =>
                perform('/users/' + id, 'PUT', {
                    active: true
                }), 'success'
            );
        }
    }

    if (section === 'assignments') {
        if (r.status === 'assigned') {
            addAction(cell, 'Bắt đầu', () =>
                perform('/assignments/' + id, 'PUT', {
                    status: 'processing'
                }), 'success'
            );

            if (isAdmin) {
                addAction(cell, 'Sửa', () => editAssignment(r));

                addAction(cell, 'Hủy', () =>
                    perform(
                        '/assignments/' + id,
                        'DELETE',
                        undefined,
                        'Hủy phân công này?'
                    ), 'danger'
                );
            }
        }
    }

    if (section === 'payments' && isAdmin) {
        if (r.status === 'unpaid') {
            addAction(cell, 'Xác nhận thu tiền', () =>
                perform('/payments/' + id + '/status', 'PUT', {
                    status: 'paid'
                }), 'success'
            );
        }

        if (r.status === 'paid' && !r.reconciled) {
            addAction(cell, 'Đối soát', () =>
                perform('/payments/' + id + '/reconcile', 'PUT', {}),
                'success'
            );

            addAction(cell, 'Hoàn tiền', () =>
                perform(
                    '/payments/' + id + '/status',
                    'PUT',
                    { status: 'refunded' },
                    'Xác nhận hoàn tiền giả lập?'
                ), 'danger'
            );
        }
    }

    if (section === 'reviews') {
        if (isCustomer) {
            addAction(cell, 'Sửa', () => editReview(r));
        }

        if (isAdmin || isCustomer) {
            addAction(cell, 'Xóa', () =>
                perform(
                    '/reviews/' + id,
                    'DELETE',
                    undefined,
                    'Xóa đánh giá này?'
                ), 'danger'
            );
        }
    }

    if (section === 'profile') {
        addAction(cell, 'Sửa hồ sơ', () => editProfile(r));
        addAction(cell, 'Đổi mật khẩu', changePassword);
    }

    if (!cell.children.length) {
        cell.textContent = '—';
    }
}

// TAO BIEU MAU DUNG CHUNG
function openForm(title, fields, handler) {
    $('dialogTitle').textContent = title;
    $('formFields').replaceChildren();
    $('formError').textContent = '';
    $('saveButton').hidden = !handler;

    formHandler = handler;

    fields.forEach(field => {
        const wrapper = element('div', undefined, 'form-field');

        const label = element('label', field.label);
        label.htmlFor = 'field_' + field.name;

        let input;

        if (field.type === 'select') {
            input = document.createElement('select');

            if (field.required !== false) {
                const placeholder = element('option', '-- Chọn --');
                placeholder.value = '';
                input.appendChild(placeholder);
            }

            field.options.forEach(item => {
                const option = element('option', item.label);
                option.value = item.value;
                input.appendChild(option);
            });

            input.value = field.value ?? '';

        } else if (field.type === 'textarea') {
            input = document.createElement('textarea');
            input.value = field.value ?? '';

        } else {
            input = document.createElement('input');
            input.type = field.type || 'text';

            if (field.type === 'checkbox') {
                input.checked = Boolean(field.value);
            } else {
                input.value = field.value ?? '';
            }
        }

        input.id = 'field_' + field.name;
        input.name = field.name;

        input.required =
            field.required !== false &&
            field.type !== 'checkbox';

        if (field.min !== undefined) input.min = field.min;
        if (field.max !== undefined) input.max = field.max;
        if (field.step !== undefined) input.step = field.step;
        if (field.minLength) input.minLength = field.minLength;

        if (field.type === 'password') {
            input.autocomplete = 'new-password';
        }

        if (field.readonly) {
            input.disabled = true;
        }

        wrapper.appendChild(label);
        wrapper.appendChild(input);

        $('formFields').appendChild(wrapper);
    });

    $('editorDialog').showModal();
}

$('editorForm').addEventListener('submit', async event => {
    event.preventDefault();

    if (!formHandler) return;

    $('saveButton').disabled = true;
    $('formError').textContent = '';

    try {
        const data = {};

        $('formFields')
            .querySelectorAll('input,select,textarea')
            .forEach(input => {
                if (!input.name || input.disabled) return;

                if (input.type === 'checkbox') {
                    data[input.name] = input.checked;

                } else if (input.type === 'number') {
                    data[input.name] = Number(input.value);

                } else if (input.type === 'datetime-local') {
                    if (input.value) {
                        data[input.name] =
                            new Date(input.value).toISOString();
                    }

                } else {
                    data[input.name] = input.value;
                }
            });

        const result = await formHandler(data);

        $('editorDialog').close();

        notify(result.message || 'Lưu thông tin thành công');

        await loadRecords();

    } catch (error) {
        $('formError').textContent = error.message;

    } finally {
        $('saveButton').disabled = false;
    }
});

function closeForm() {
    $('editorDialog').close();
}

$('closeDialog').addEventListener('click', closeForm);
$('cancelButton').addEventListener('click', closeForm);

function options(values) {
    return values.map(value => ({
        value,
        label: labels[value] || value
    }));
}

function localDate(value) {
    if (!value) return '';

    const date = new Date(value);

    return new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);
}

// THEM SUA DICH VU
function editService(r = null) {
    openForm(
        r ? 'CẬP NHẬT DỊCH VỤ' : 'THÊM DỊCH VỤ',
        [
            { name: 'name', label: 'Tên dịch vụ', value: r?.name },
            { name: 'category', label: 'Danh mục', value: r?.category },
            {
                name: 'description',
                label: 'Mô tả',
                type: 'textarea',
                required: false,
                value: r?.description
            },
            {
                name: 'price',
                label: 'Đơn giá (VNĐ)',
                type: 'number',
                min: 0,
                step: 1,
                value: r?.price
            },
            {
                name: 'unit',
                label: 'Đơn vị',
                type: 'select',
                options: options(['kg', 'cái', 'đôi', 'bộ']),
                value: r?.unit || 'kg'
            },
            {
                name: 'image',
                label: 'Đường dẫn ảnh',
                required: false,
                value: r?.image
            }
        ],
        data => api(
            r ? '/services/' + r._id : '/services',
            r ? 'PUT' : 'POST',
            data
        )
    );
}

// QUAN LY TAI KHOAN
function editUser(r = null) {
    const fields = [
        { name: 'fullname', label: 'Họ tên', value: r?.fullname },
        {
            name: 'phone',
            label: 'Số điện thoại',
            required: false,
            value: r?.phone
        },
        {
            name: 'address',
            label: 'Địa chỉ',
            required: false,
            value: r?.address
        }
    ];

    if (!r) {
        fields.push(
            { name: 'email', label: 'Email', type: 'email' },
            {
                name: 'password',
                label: 'Mật khẩu nhân viên (ít nhất 12 ký tự)',
                type: 'password',
                minLength: 12
            }
        );
    }

    openForm(
        r ? 'CẬP NHẬT TÀI KHOẢN' : 'THÊM NHÂN VIÊN',
        fields,
        data => api(
            r ? '/users/' + r._id : '/users',
            r ? 'PUT' : 'POST',
            data
        )
    );
}

// LAY DANH SACH DON HANG CHO CAC BIEU MAU
async function allOrders() {
    let page = 1;
    const result = [];

    do {
        const response = await api(
            '/orders?limit=100&page=' + page
        );

        result.push(...response.data);

        if (page >= response.totalPages) break;

        page++;
    } while (true);

    return result;
}

function orderOptions(orders) {
    return orders.map(order => ({
        value: order._id,
        label: order.orderCode + ' - ' + money(order.totalAmount)
    }));
}

// TAO DON GIAT NHIEU DICH VU
async function createOrder() {
    const response = await api('/services');
    const services = response.data;

    if (!services.length) {
        throw new Error('Chưa có dịch vụ đang cung cấp');
    }

    const fields = [
        { name: 'address', label: 'Địa chỉ nhận đồ' },
        { name: 'phone', label: 'Số điện thoại', type: 'tel' },
        {
            name: 'pickupAt',
            label: 'Thời gian nhận đồ',
            type: 'datetime-local'
        },
        {
            name: 'note',
            label: 'Ghi chú',
            type: 'textarea',
            required: false
        }
    ];

    openForm('ĐẶT DỊCH VỤ GIẶT ỦI', fields, data => {
        const items = [];

        document.querySelectorAll('.order-item').forEach(row => {
            items.push({
                serviceId: row.querySelector('select').value,
                quantity: Number(row.querySelector('input').value)
            });
        });

        if (!items.length) {
            throw new Error('Vui lòng chọn dịch vụ');
        }

        return api('/orders', 'POST', {
            address: data.address,
            phone: data.phone,
            pickupAt: data.pickupAt,
            note: data.note,
            items
        });
    });

    const container = element('div');

    $('formFields').prepend(container);

    function addItem() {
        const row = element('div', undefined, 'order-item form-field');

        const select = document.createElement('select');

        select.required = true;

        services.forEach(service => {
            const option = element(
                'option',
                service.name + ' - ' +
                money(service.price) + '/' + service.unit
            );

            option.value = service._id;
            select.appendChild(option);
        });

        const quantity = document.createElement('input');

        quantity.type = 'number';
        quantity.min = '0.1';
        quantity.max = '1000';
        quantity.step = '0.1';
        quantity.value = '1';
        quantity.required = true;

        const remove = element(
            'button',
            'Bỏ dịch vụ',
            'action-button danger'
        );

        remove.type = 'button';
        remove.onclick = () => row.remove();

        row.appendChild(element('label', 'Dịch vụ'));
        row.appendChild(select);
        row.appendChild(element('label', 'Số lượng'));
        row.appendChild(quantity);
        row.appendChild(remove);

        container.appendChild(row);
    }

    const add = element(
        'button',
        '+ Thêm dịch vụ khác',
        'action-button'
    );

    add.type = 'button';
    add.onclick = addItem;

    container.after(add);

    addItem();
}

// CHI TIET DON HANG
async function showOrder(id) {
    const response = await api('/orders/' + id);
    const order = response.data;

    openForm('CHI TIẾT ' + order.orderCode, [], null);

    const container = $('formFields');

    const values = [
        ['Mã đơn', order.orderCode],
        ['Trạng thái', labels[order.status]],
        ['Địa chỉ', order.address],
        ['Điện thoại', order.phone],
        ['Tổng tiền', money(order.totalAmount)],
        ['Ghi chú', order.note || 'Không có']
    ];

    values.forEach(([name, value]) => {
        const row = element('div', undefined, 'metric');

        row.appendChild(element('span', name));
        row.appendChild(element('strong', value));

        container.appendChild(row);
    });

    container.appendChild(element('h3', 'Dịch vụ đã đặt'));

    order.items.forEach(item => {
        container.appendChild(element(
            'p',
            item.serviceName + ' × ' + item.quantity +
            ' — ' + money(item.subtotal)
        ));
    });

    container.appendChild(element('h3', 'Lịch nhận trả'));

    (response.schedules || []).forEach(schedule => {
        container.appendChild(element(
            'p',
            labels[schedule.type] + ': ' +
            dateText(schedule.scheduledAt) +
            ' — ' + labels[schedule.status]
        ));
    });
}

// SUA DON HANG
function editOrder(r) {
    openForm(
        'CẬP NHẬT ĐƠN GIẶT',
        [
            { name: 'address', label: 'Địa chỉ', value: r.address },
            { name: 'phone', label: 'Số điện thoại', value: r.phone },
            {
                name: 'pickupAt',
                label: 'Đổi lịch nhận đồ (không bắt buộc)',
                type: 'datetime-local',
                required: false
            },
            {
                name: 'note',
                label: 'Ghi chú',
                type: 'textarea',
                required: false,
                value: r.note
            }
        ],
        data => api('/orders/' + r._id, 'PUT', data)
    );
}

// CAP NHAT TIEN DO
function changeOrderStatus(r) {
    openForm(
        'CẬP NHẬT TIẾN ĐỘ',
        [{
            name: 'status',
            label: 'Trạng thái tiếp theo',
            type: 'select',
            options: options(transitions[r.status] || [])
        }],
        data => api('/orders/' + r._id + '/status', 'PUT', data)
    );
}

// LICH NHAN TRA
async function editSchedule(r = null) {
    const fields = [
        {
            name: 'scheduledAt',
            label: 'Thời gian nhận/trả đồ',
            type: 'datetime-local',
            value: localDate(r?.scheduledAt)
        },
        {
            name: 'note',
            label: 'Ghi chú',
            type: 'textarea',
            required: false,
            value: r?.note
        }
    ];

    if (!r) {
        const orders = await allOrders();

        const available = orders.filter(order =>
            ['confirmed', 'picked_up', 'washing',
             'drying', 'ironing', 'ready'].includes(order.status)
        );

        fields.unshift({
            name: 'orderId',
            label: 'Chọn đơn hàng cần giao trả',
            type: 'select',
            options: orderOptions(available)
        });
    }

    openForm(
        r ? 'CẬP NHẬT LỊCH' : 'TẠO LỊCH TRẢ ĐỒ',
        fields,
        data => {
            if (!r) data.type = 'delivery';

            return api(
                r ? '/schedules/' + r._id : '/schedules',
                r ? 'PUT' : 'POST',
                data
            );
        }
    );
}

// PHAN CONG NHAN VIEN
async function editAssignment(r = null) {
    const staffResponse = await api('/users?role=staff&active=true');

    const staffOptions = staffResponse.data.map(user => ({
        value: user._id,
        label: user.fullname + ' - ' + user.email
    }));

    const fields = [
        {
            name: 'staffId',
            label: 'Nhân viên',
            type: 'select',
            options: staffOptions,
            value: r?.staffId?._id
        },
        {
            name: 'note',
            label: 'Ghi chú công việc',
            type: 'textarea',
            required: false,
            value: r?.note
        }
    ];

    if (!r) {
        const orders = await allOrders();

        fields.unshift(
            {
                name: 'orderId',
                label: 'Đơn hàng',
                type: 'select',
                options: orderOptions(
                    orders.filter(order =>
                        !['pending', 'completed',
                          'cancelled', 'delivered'].includes(order.status)
                    )
                )
            },
            {
                name: 'taskType',
                label: 'Loại công việc',
                type: 'select',
                options: [
                    { value: 'pickup', label: 'Nhận đồ' },
                    { value: 'processing', label: 'Giặt ủi' },
                    { value: 'delivery', label: 'Giao trả đồ' }
                ]
            }
        );
    }

    openForm(
        r ? 'CẬP NHẬT PHÂN CÔNG' : 'PHÂN CÔNG NHÂN VIÊN',
        fields,
        data => api(
            r ? '/assignments/' + r._id : '/assignments',
            r ? 'PUT' : 'POST',
            data
        )
    );
}

// TAO THANH TOAN GIA LAP
async function createPayment() {
    const orders = await allOrders();

    const eligible = orders.filter(order =>
        ['delivered', 'completed'].includes(order.status)
    );

    openForm(
        'TẠO THANH TOÁN GIẢ LẬP',
        [
            {
                name: 'orderId',
                label: 'Chọn đơn hàng',
                type: 'select',
                options: orderOptions(eligible)
            },
            {
                name: 'method',
                label: 'Phương thức thanh toán',
                type: 'select',
                options: options(['cash', 'transfer_simulated']),
                value: 'cash'
            }
        ],
        data => api('/payments', 'POST', data)
    );
}

// DANH GIA DICH VU
async function editReview(r = null) {
    const fields = [
        {
            name: 'rating',
            label: 'Số sao (1–5)',
            type: 'number',
            min: 1,
            max: 5,
            step: 1,
            value: r?.rating || 5
        },
        {
            name: 'comment',
            label: 'Nhận xét',
            type: 'textarea',
            required: false,
            value: r?.comment
        }
    ];

    if (!r) {
        const orders = await allOrders();

        fields.unshift({
            name: 'orderId',
            label: 'Đơn hàng đã hoàn thành',
            type: 'select',
            options: orderOptions(
                orders.filter(order => order.status === 'completed')
            )
        });
    }

    openForm(
        r ? 'SỬA ĐÁNH GIÁ' : 'ĐÁNH GIÁ DỊCH VỤ',
        fields,
        data => api(
            r ? '/reviews/' + r._id : '/reviews',
            r ? 'PUT' : 'POST',
            data
        )
    );
}

// HO SO
function editProfile(r) {
    openForm(
        'CẬP NHẬT HỒ SƠ',
        [
            { name: 'fullname', label: 'Họ tên', value: r.fullname },
            {
                name: 'phone',
                label: 'Điện thoại',
                required: false,
                value: r.phone
            },
            {
                name: 'address',
                label: 'Địa chỉ',
                required: false,
                value: r.address
            }
        ],
        data => api('/profile', 'PUT', data)
    );
}

function changePassword() {
    openForm(
        'ĐỔI MẬT KHẨU',
        [
            {
                name: 'currentPassword',
                label: 'Mật khẩu hiện tại',
                type: 'password'
            },
            {
                name: 'newPassword',
                label: 'Mật khẩu mới',
                type: 'password',
                minLength: 8
            },
            {
                name: 'confirmPassword',
                label: 'Nhập lại mật khẩu mới',
                type: 'password',
                minLength: 8
            }
        ],
        data => {
            if (data.newPassword !== data.confirmPassword) {
                throw new Error('Hai mật khẩu mới không trùng khớp');
            }

            return api('/profile/password', 'PUT', {
                currentPassword: data.currentPassword,
                newPassword: data.newPassword
            });
        }
    );
}

// NUT THEM MOI
const createHandlers = {
    services: editService,
    orders: createOrder,
    schedules: editSchedule,
    staff: editUser,
    assignments: editAssignment,
    payments: createPayment,
    reviews: editReview
};

$('createButton').addEventListener('click', async () => {
    try {
        await createHandlers[section]?.();
    } catch (error) {
        notify(error.message, 'error');
    }
});

$('refreshButton').addEventListener('click', loadRecords);

let searchTimer;

$('searchInput').addEventListener('input', () => {
    if (section === 'orders') {
        clearTimeout(searchTimer);

        searchTimer = setTimeout(() => {
            currentPage = 1;
            loadRecords();
        }, 300);

    } else {
        renderTable();
    }
});

$('filterStatus').addEventListener('change', () => {
    currentPage = 1;

    if (section === 'orders') {
        loadRecords();
    } else {
        renderTable();
    }
});

$('prevPage').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadRecords();
    }
});

$('nextPage').addEventListener('click', () => {
    if (currentPage < totalPages) {
        currentPage++;
        loadRecords();
    }
});

$('menuToggle').addEventListener('click', () => {
    $('sidebar').classList.toggle('open');
});

document.querySelectorAll('.menu a').forEach(link => {
    if (link.getAttribute('href') === '/manage/page/' + section) {
        link.classList.add('active');
    }
});

// KHOI TAO
$('pageTitle').textContent = config.title;
$('heading').textContent = config.title;
$('description').textContent = config.description;
$('createButton').hidden = !config.create;

if (config.filters) {
    config.filters.forEach(status => {
        const option = element('option', labels[status] || status);

        option.value = status;

        $('filterStatus').appendChild(option);
    });
} else {
    $('filterStatus').hidden = true;
}

loadRecords();  