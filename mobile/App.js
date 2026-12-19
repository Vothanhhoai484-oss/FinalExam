import React, {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    ActivityIndicator,
    Alert,
    RefreshControl,
    Platform,
    KeyboardAvoidingView
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

import {
    SafeAreaProvider,
    SafeAreaView
} from 'react-native-safe-area-context';

import DateTimePicker from '@react-native-community/datetimepicker';

import * as Clipboard from 'expo-clipboard';

import {
    api,
    saveToken,
    getToken,
    removeToken
} from './services/api';

// BANG MAU CYBERPUNK
const C = {
    bg: '#090E1A',
    card: '#111827',
    cyan: '#00F5FF',
    purple: '#A855F7',
    yellow: '#FCEE09',
    white: '#F8FAFC',
    muted: '#94A3B8',
    border: '#263247',
    green: '#22C55E',
    red: '#EF4444'
};

// TRANG THAI DON HANG
const STATUS = {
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

const PAYMENT = {
    unpaid: 'Chưa thanh toán',
    paid: 'Đã thanh toán',
    refunded: 'Đã hoàn tiền'
};

const money = value =>
    new Intl.NumberFormat('vi-VN').format(
        Number(value) || 0
    ) + ' đ';

const dateText = value =>
    value
        ? new Date(value).toLocaleString('vi-VN')
        : 'Chưa cập nhật';

const getId = value =>
    typeof value === 'object'
        ? value?._id
        : value;

// COMPONENT NUT BAM
function Button({
    title,
    onPress,
    color = C.cyan,
    disabled = false,
    outline = false
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.75}
            disabled={disabled}
            onPress={onPress}
            style={[
                s.button,
                {
                    backgroundColor: outline
                        ? 'transparent'
                        : color,
                    borderColor: color,
                    opacity: disabled ? 0.5 : 1
                }
            ]}
        >
            <Text
                style={[
                    s.buttonText,
                    {
                        color: outline
                            ? color
                            : C.bg
                    }
                ]}
            >
                {title}
            </Text>
        </TouchableOpacity>
    );
}

// COMPONENT NHAP DU LIEU
function Field({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    keyboardType = 'default',
    multiline = false
}) {
    return (
        <View style={s.field}>
            <Text style={s.label}>{label}</Text>

            <TextInput
                style={[
                    s.input,
                    multiline && s.textarea
                ]}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={C.muted}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                autoCapitalize="none"
                autoCorrect={false}
                multiline={multiline}
            />
        </View>
    );
}

// COMPONENT TIEU DE
function SectionTitle({ title, subtitle }) {
    return (
        <View style={s.sectionTitle}>
            <Text style={s.heading}>{title}</Text>

            {subtitle ? (
                <Text style={s.muted}>
                    {subtitle}
                </Text>
            ) : null}
        </View>
    );
}

// COMPONENT TRANG THAI
function Badge({ status }) {
    let color = C.cyan;

    if (status === 'pending') {
        color = C.yellow;
    }

    if (
        ['completed', 'delivered', 'paid']
            .includes(status)
    ) {
        color = C.green;
    }

    if (
        ['cancelled', 'refunded']
            .includes(status)
    ) {
        color = C.red;
    }

    return (
        <View
            style={[
                s.badge,
                { borderColor: color }
            ]}
        >
            <Text
                style={[
                    s.badgeText,
                    { color }
                ]}
            >
                {STATUS[status] ||
                    PAYMENT[status] ||
                    status}
            </Text>
        </View>
    );
}

// COMPONENT DU LIEU TRONG
function Empty({ text }) {
    return (
        <View style={s.empty}>
            <Text style={s.emptyIcon}>◇</Text>
            <Text style={s.muted}>{text}</Text>
        </View>
    );
}

// COMPONENT DICH VU
function ServiceCard({ item, onAdd }) {
    return (
        <View style={s.serviceCard}>
            <View style={s.serviceIcon}>
                <Text style={s.icon}>👕</Text>
            </View>

            <View style={s.flex}>
                <Text style={s.cardTitle}>
                    {item.name}
                </Text>

                <Text style={s.muted}>
                    {item.category}
                </Text>

                <Text
                    style={s.description}
                    numberOfLines={2}
                >
                    {item.description ||
                        'Dịch vụ giặt ủi chuyên nghiệp'}
                </Text>

                <Text style={s.price}>
                    {money(item.price)}/{item.unit}
                </Text>
            </View>

            <TouchableOpacity
                style={s.addButton}
                onPress={() => onAdd(item)}
            >
                <Text style={s.addText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

// COMPONENT DON HANG
function OrderCard({ item, onPress }) {
    return (
        <TouchableOpacity
            style={s.card}
            onPress={onPress}
        >
            <View style={s.rowBetween}>
                <Text style={s.orderCode}>
                    #{item.orderCode}
                </Text>

                <Badge status={item.status} />
            </View>

            <Text style={s.muted}>
                {dateText(item.createdAt)}
            </Text>

            <View style={s.divider} />

            {(item.items || []).map((service, i) => (
                <Text
                    key={i}
                    style={s.bodyText}
                >
                    {service.serviceName}
                    {' × '}
                    {service.quantity}
                </Text>
            ))}

            <View style={s.rowBetween}>
                <Text style={s.muted}>
                    Tổng tiền
                </Text>

                <Text style={s.price}>
                    {money(item.totalAmount)}
                </Text>
            </View>

            <Text style={s.link}>
                Xem chi tiết →
            </Text>
        </TouchableOpacity>
    );
}

// UNG DUNG CHINH
function CyberWash() {
    const [booting, setBooting] = useState(true);
    const [busy, setBusy] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const [user, setUser] = useState(null);
    const [screen, setScreen] = useState('home');
    const [authMode, setAuthMode] = useState('login');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullname, setFullname] = useState('');
    const [authPhone, setAuthPhone] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [services, setServices] = useState([]);
    const [orders, setOrders] = useState([]);
    const [payments, setPayments] = useState([]);
    const [reviews, setReviews] = useState([]);

    const [cart, setCart] = useState([]);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [schedules, setSchedules] = useState([]);

    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [note, setNote] = useState('');

    const [pickupAt, setPickupAt] = useState(
        new Date(Date.now() + 2 * 60 * 60 * 1000)
    );

    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState('date');

    const [profileName, setProfileName] = useState('');
    const [profilePhone, setProfilePhone] = useState('');
    const [profileAddress, setProfileAddress] = useState('');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');

    const [editAddress, setEditAddress] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [editNote, setEditNote] = useState('');

    const [errorMessage, setErrorMessage] = useState('');

    // XU LY LOI
    const handleError = async error => {
        if (error.status === 401 && user) {
            await removeToken();

            setUser(null);
            setCart([]);
            setScreen('home');

            Alert.alert(
                'Phiên đăng nhập hết hạn',
                'Vui lòng đăng nhập lại.'
            );

            return;
        }

        setErrorMessage(error.message);
    };

    // CHAY TAC VU BAT DONG BO
    async function run(action) {
        if (busy) return;

        setBusy(true);
        setErrorMessage('');

        try {
            await action();
        } catch (error) {
            await handleError(error);
        } finally {
            setBusy(false);
        }
    }

    // CAP NHAT THONG TIN TAI KHOAN
    function applyUser(profile) {
        setUser(profile);

        setProfileName(profile.fullname || '');
        setProfilePhone(profile.phone || '');
        setProfileAddress(profile.address || '');

        setAddress(profile.address || '');
        setPhone(profile.phone || '');
    }

    // KHOI PHUC PHIEN DANG NHAP
    useEffect(() => {
        async function restoreSession() {
            try {
                const token = await getToken();

                if (token) {
                    const result = await api('/profile');

                    const profile =
                        result.data?.user ||
                        result.data ||
                        result.user;

                    if (profile?.role !== 'customer') {
                        await removeToken();
                        return;
                    }

                    applyUser(profile);
                }

            } catch (error) {
                if (error.status === 401) {
                    await removeToken();
                }

                setErrorMessage(error.message);

            } finally {
                setBooting(false);
            }
        }

        restoreSession();
    }, []);

    // TAI DICH VU
    const loadServices = useCallback(async () => {
        const result = await api('/services');

        const list = Array.isArray(result.data)
            ? result.data
            : result.data?.services || [];

        setServices(
            list.filter(item => item.active !== false)
        );
    }, []);

    // TAI DON HANG
    const loadOrders = useCallback(async () => {
        const result = await api('/orders?limit=100');

        const list = Array.isArray(result.data)
            ? result.data
            : result.data?.orders || [];

        setOrders(list);
    }, []);

    // TAI THANH TOAN
    const loadPayments = useCallback(async () => {
        const result = await api('/payments');

        setPayments(
            Array.isArray(result.data)
                ? result.data
                : []
        );
    }, []);

    // TAI DANH GIA
    const loadReviews = useCallback(async () => {
        const result = await api('/reviews');

        setReviews(
            Array.isArray(result.data)
                ? result.data
                : result.data?.reviews || []
        );
    }, []);

    // TAI DU LIEU BAN DAU
    useEffect(() => {
        if (!user) return;

        async function initData() {
            setRefreshing(true);

            try {
                await Promise.all([
                    loadServices(),
                    loadOrders(),
                    loadPayments(),
                    loadReviews()
                ]);

            } catch (error) {
                await handleError(error);

            } finally {
                setRefreshing(false);
            }
        }

        initData();
    }, [user?._id]);

    // LAM MOI DU LIEU
    async function refresh() {
        setRefreshing(true);
        setErrorMessage('');

        try {
            await Promise.all([
                loadServices(),
                loadOrders(),
                loadPayments(),
                loadReviews()
            ]);

            if (
                screen === 'detail' &&
                selectedOrder?._id
            ) {
                await loadOrderDetail(
                    selectedOrder._id,
                    false
                );
            }

        } catch (error) {
            await handleError(error);

        } finally {
            setRefreshing(false);
        }
    }

    // DIEU HUONG
    function navigate(name) {
        setErrorMessage('');
        setShowPicker(false);
        setScreen(name);
    }

    // DANG NHAP VA DANG KY
    async function authenticate() {
        if (!email.trim() || !password) {
            setErrorMessage(
                'Vui lòng nhập email và mật khẩu.'
            );

            return;
        }

        if (
            authMode === 'register' &&
            !fullname.trim()
        ) {
            setErrorMessage('Vui lòng nhập họ tên.');
            return;
        }

        run(async () => {
            if (authMode === 'register') {
                await api('/auth/register', 'POST', {
                    fullname: fullname.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                    phone: authPhone.trim()
                });

                setAuthMode('login');
                setPassword('');

                Alert.alert(
                    'Thành công',
                    'Đăng ký thành công. Hãy đăng nhập.'
                );

                return;
            }

            const result = await api(
                '/auth/login',
                'POST',
                {
                    email: email.trim().toLowerCase(),
                    password
                }
            );

            const token =
                result.token ||
                result.data?.token ||
                result.data?.accessToken;

            if (!token) {
                throw new Error(
                    'Backend chưa trả về JWT.'
                );
            }

            await saveToken(token);

            try {
                const profileResult = await api('/profile');

                const profile =
                    profileResult.data?.user ||
                    profileResult.data ||
                    profileResult.user;

                if (profile?.role !== 'customer') {
                    throw new Error(
                        'Ứng dụng này dành cho khách hàng.'
                    );
                }

                applyUser(profile);

                setPassword('');
                setCart([]);
                setScreen('home');

            } catch (error) {
                await removeToken();
                throw error;
            }
        });
    }

    // DANG XUAT
    function logout() {
        Alert.alert(
            'Đăng xuất',
            'Bạn có muốn kết thúc phiên đăng nhập?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Đăng xuất',
                    style: 'destructive',
                    onPress: async () => {
                        await removeToken();

                        setUser(null);
                        setCart([]);
                        setOrders([]);
                        setServices([]);
                        setPayments([]);
                        setReviews([]);
                        setSelectedOrder(null);
                        setSchedules([]);
                        setPassword('');
                        setScreen('home');
                        setErrorMessage('');
                    }
                }
            ]
        );
    }

    // GIO HANG
    function addToCart(service) {
        setCart(old => {
            const exists = old.find(
                item => item._id === service._id
            );

            if (exists) {
                return old.map(item =>
                    item._id === service._id
                        ? {
                            ...item,
                            quantity: item.quantity + 1
                        }
                        : item
                );
            }

            return [
                ...old,
                {
                    ...service,
                    quantity: 1
                }
            ];
        });
    }

    function updateQuantity(id, amount) {
        setCart(old =>
            old.map(item =>
                item._id === id
                    ? {
                        ...item,
                        quantity: Math.max(
                            1,
                            item.quantity + amount
                        )
                    }
                    : item
            )
        );
    }

    function removeCartItem(id) {
        setCart(old =>
            old.filter(item => item._id !== id)
        );
    }

    const cartCount = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const total = cart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    // DAT DON
    function createOrder() {
        if (!cart.length) {
            setErrorMessage(
                'Giỏ hàng chưa có dịch vụ.'
            );

            return;
        }

        if (!address.trim()) {
            setErrorMessage(
                'Vui lòng nhập địa chỉ nhận đồ.'
            );

            return;
        }

        if (!/^0\d{9}$/.test(phone.trim())) {
            setErrorMessage(
                'Số điện thoại phải gồm 10 chữ số.'
            );

            return;
        }

        if (pickupAt.getTime() <= Date.now()) {
            setErrorMessage(
                'Thời gian nhận đồ phải ở tương lai.'
            );

            return;
        }

        run(async () => {
            const result = await api(
                '/orders',
                'POST',
                {
                    items: cart.map(item => ({
                        serviceId: item._id,
                        quantity: item.quantity
                    })),
                    address: address.trim(),
                    phone: phone.trim(),
                    note: note.trim(),
                    pickupAt: pickupAt.toISOString()
                }
            );

            setCart([]);
            setNote('');
            setScreen('orders');

            Alert.alert(
                'Đặt đơn thành công',
                result.message ||
                    'Đơn giặt đã được gửi đến hệ thống.'
            );

            await loadOrders();
        });
    }

    // CHI TIET DON
    async function loadOrderDetail(id, changeScreen = true) {
        const result = await api('/orders/' + id);

        const order =
            result.data?.order ||
            result.data;

        setSelectedOrder(order);

        setSchedules(
            result.schedules ||
            result.data?.schedules ||
            []
        );

        if (changeScreen) {
            navigate('detail');
        }
    }

    function openOrder(id) {
        run(() => loadOrderDetail(id));
    }

    // CAP NHAT DON
    function openEditOrder() {
        setEditAddress(selectedOrder.address || '');
        setEditPhone(selectedOrder.phone || '');
        setEditNote(selectedOrder.note || '');

        navigate('editOrder');
    }

    function updateOrder() {
        if (
            !editAddress.trim() ||
            !/^0\d{9}$/.test(editPhone.trim())
        ) {
            setErrorMessage(
                'Vui lòng kiểm tra địa chỉ và số điện thoại.'
            );

            return;
        }

        run(async () => {
            await api(
                '/orders/' + selectedOrder._id,
                'PUT',
                {
                    address: editAddress.trim(),
                    phone: editPhone.trim(),
                    note: editNote.trim()
                }
            );

            await loadOrders();

            await loadOrderDetail(selectedOrder._id);

            Alert.alert(
                'Thành công',
                'Đã cập nhật đơn giặt.'
            );
        });
    }

    // HUY DON
    function cancelOrder() {
        Alert.alert(
            'Hủy đơn hàng',
            'Bạn có chắc chắn muốn hủy đơn giặt này?',
            [
                {
                    text: 'Không',
                    style: 'cancel'
                },
                {
                    text: 'Hủy đơn',
                    style: 'destructive',
                    onPress: () =>
                        run(async () => {
                            await api(
                                '/orders/' + selectedOrder._id,
                                'DELETE'
                            );

                            await loadOrders();

                            navigate('orders');

                            Alert.alert(
                                'Thành công',
                                'Đơn giặt đã được hủy.'
                            );
                        })
                }
            ]
        );
    }

    // XAC NHAN NHAN DO
    function confirmReceived() {
        Alert.alert(
            'Xác nhận nhận đồ',
            'Bạn đã nhận đầy đủ đồ giặt?',
            [
                { text: 'Chưa', style: 'cancel' },
                {
                    text: 'Đã nhận',
                    onPress: () =>
                        run(async () => {
                            await api(
                                '/orders/' +
                                selectedOrder._id +
                                '/received',
                                'PUT',
                                {}
                            );

                            await loadOrders();

                            await loadOrderDetail(
                                selectedOrder._id
                            );

                            Alert.alert(
                                'Thành công',
                                'Đơn hàng đã hoàn thành.'
                            );
                        })
                }
            ]
        );
    }

    // SAO CHEP MA DON
    async function copyOrder() {
        try {
            await Clipboard.setStringAsync(
                selectedOrder.orderCode
            );

            Alert.alert(
                'Thành công',
                'Đã sao chép mã đơn hàng.'
            );

        } catch (error) {
            setErrorMessage(error.message);
        }
    }

    // THANH TOAN GIA LAP
    function createPayment() {
        run(async () => {
            await api('/payments', 'POST', {
                orderId: selectedOrder._id,
                method: paymentMethod
            });

            await loadPayments();

            navigate('payments');

            Alert.alert(
                'Thành công',
                'Đã tạo yêu cầu thanh toán giả lập.'
            );
        });
    }

    // DANH GIA
    const existingReview = reviews.find(
        item =>
            getId(item.orderId) === selectedOrder?._id
    );

    function openReview() {
        setRating(existingReview?.rating || 5);
        setComment(existingReview?.comment || '');

        navigate('review');
    }

    function submitReview() {
        run(async () => {
            if (existingReview) {
                await api(
                    '/reviews/' + existingReview._id,
                    'PUT',
                    {
                        rating,
                        comment: comment.trim()
                    }
                );

            } else {
                await api('/reviews', 'POST', {
                    orderId: selectedOrder._id,
                    rating,
                    comment: comment.trim()
                });
            }

            await loadReviews();

            navigate('detail');

            Alert.alert(
                'Cảm ơn bạn',
                'Đánh giá đã được lưu.'
            );
        });
    }

    function deleteReview() {
        if (!existingReview) return;

        Alert.alert(
            'Xóa đánh giá',
            'Bạn muốn xóa đánh giá này?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: () =>
                        run(async () => {
                            await api(
                                '/reviews/' + existingReview._id,
                                'DELETE'
                            );

                            await loadReviews();

                            navigate('detail');
                        })
                }
            ]
        );
    }

    // CAP NHAT HO SO
    function updateProfile() {
        if (!profileName.trim()) {
            setErrorMessage(
                'Họ tên không được để trống.'
            );

            return;
        }

        run(async () => {
            await api('/profile', 'PUT', {
                fullname: profileName.trim(),
                phone: profilePhone.trim(),
                address: profileAddress.trim()
            });

            const result = await api('/profile');

            applyUser(
                result.data?.user ||
                result.data ||
                result.user
            );

            navigate('profile');

            Alert.alert(
                'Thành công',
                'Đã cập nhật hồ sơ.'
            );
        });
    }

    // DOI MAT KHAU
    function changePassword() {
        if (
            !currentPassword ||
            newPassword.length < 8
        ) {
            setErrorMessage(
                'Nhập mật khẩu hiện tại và mật khẩu mới ít nhất 8 ký tự.'
            );

            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage(
                'Mật khẩu xác nhận không trùng khớp.'
            );

            return;
        }

        run(async () => {
            await api('/profile/password', 'PUT', {
                currentPassword,
                newPassword
            });

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            navigate('profile');

            Alert.alert(
                'Thành công',
                'Đã thay đổi mật khẩu.'
            );
        });
    }

    // CHON NGAY GIO
    function openPicker(mode) {
        setPickerMode(mode);
        setShowPicker(true);
    }

    function onDateChange(event, value) {
        if (Platform.OS === 'android') {
            setShowPicker(false);
        }

        if (
            event.type === 'dismissed' ||
            !value
        ) {
            return;
        }

        const next = new Date(pickupAt);

        if (pickerMode === 'date') {
            next.setFullYear(
                value.getFullYear(),
                value.getMonth(),
                value.getDate()
            );

        } else {
            next.setHours(
                value.getHours(),
                value.getMinutes(),
                0,
                0
            );
        }

        setPickupAt(next);
    }

    // MAN HINH KHOI DONG
    if (booting) {
        return (
            <SafeAreaView style={s.center}>
                <StatusBar style="light" />

                <Text style={s.logo}>
                    CYBER WASH
                </Text>

                <Text style={s.logoYear}>
                    2077
                </Text>

                <ActivityIndicator
                    size="large"
                    color={C.cyan}
                />

                <Text style={s.muted}>
                    Đang khởi động hệ thống...
                </Text>
            </SafeAreaView>
        );
    }

    // MAN HINH DANG NHAP / DANG KY
    if (!user) {
        return (
            <SafeAreaView style={s.root}>
                <StatusBar style="light" />

                <KeyboardAvoidingView
                    style={s.flex}
                    behavior={
                        Platform.OS === 'ios'
                            ? 'padding'
                            : undefined
                    }
                >
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={s.authContent}
                    >
                        <View style={s.authLogo}>
                            <View style={s.logoCircle}>
                                <Text style={s.bigIcon}>
                                    👕
                                </Text>

                                <Text style={s.logoYear}>
                                    2077
                                </Text>
                            </View>

                            <Text style={s.logo}>
                                CYBER WASH
                            </Text>

                            <Text style={s.purpleText}>
                                SMART LAUNDRY SYSTEM
                            </Text>

                            <Text style={s.online}>
                                ● SECURE ACCESS
                            </Text>
                        </View>

                        <View style={s.authCard}>
                            <Text style={s.authTitle}>
                                {authMode === 'login'
                                    ? 'ĐĂNG NHẬP'
                                    : 'ĐĂNG KÝ'}
                            </Text>

                            {authMode === 'register' ? (
                                <>
                                    <Field
                                        label="HỌ TÊN"
                                        value={fullname}
                                        onChangeText={setFullname}
                                        placeholder="Nhập họ tên"
                                    />

                                    <Field
                                        label="SỐ ĐIỆN THOẠI"
                                        value={authPhone}
                                        onChangeText={setAuthPhone}
                                        keyboardType="phone-pad"
                                        placeholder="Nhập số điện thoại"
                                    />
                                </>
                            ) : null}

                            <Field
                                label="EMAIL"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                placeholder="Nhập địa chỉ email"
                            />

                            <Field
                                label="MẬT KHẨU"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                placeholder="Nhập mật khẩu"
                            />

                            <TouchableOpacity
                                onPress={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                <Text style={s.link}>
                                    {showPassword
                                        ? 'Ẩn mật khẩu'
                                        : 'Hiện mật khẩu'}
                                </Text>
                            </TouchableOpacity>

                            {errorMessage ? (
                                <Text style={s.error}>
                                    {errorMessage}
                                </Text>
                            ) : null}

                            <Button
                                title={
                                    busy
                                        ? 'ĐANG XỬ LÝ...'
                                        : authMode === 'login'
                                            ? 'TRUY CẬP HỆ THỐNG'
                                            : 'TẠO TÀI KHOẢN'
                                }
                                disabled={busy}
                                onPress={authenticate}
                            />

                            <TouchableOpacity
                                onPress={() => {
                                    setErrorMessage('');

                                    setAuthMode(
                                        authMode === 'login'
                                            ? 'register'
                                            : 'login'
                                    );
                                }}
                            >
                                <Text style={s.switchText}>
                                    {authMode === 'login'
                                        ? 'Chưa có tài khoản? Đăng ký'
                                        : 'Đã có tài khoản? Đăng nhập'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={s.footer}>
                            VÕ THANH HOÀI
                            {'\n'}
                            CDCNTT18A14
                            {'\n'}
                            FINAL EXAM • LAUNDRY
                        </Text>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        );
    }

    // LOC DICH VU
    const filteredServices = services.filter(item =>
        [
            item.name,
            item.category,
            item.description
        ].join(' ')
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // LOC DON HANG
    const filteredOrders = orders.filter(item =>
        filter === 'all' || item.status === filter
    );

    const selectedPayment = payments.find(
        item =>
            getId(item.orderId) === selectedOrder?._id
    );

    const titles = {
        home: 'CYBER WASH 2077',
        services: 'DỊCH VỤ',
        cart: 'GIỎ HÀNG',
        booking: 'ĐẶT LỊCH NHẬN ĐỒ',
        orders: 'ĐƠN GIẶT CỦA TÔI',
        detail: 'CHI TIẾT ĐƠN GIẶT',
        editOrder: 'CẬP NHẬT ĐƠN',
        profile: 'HỒ SƠ CÁ NHÂN',
        editProfile: 'SỬA HỒ SƠ',
        password: 'ĐỔI MẬT KHẨU',
        payment: 'THANH TOÁN',
        payments: 'LỊCH SỬ THANH TOÁN',
        review: 'ĐÁNH GIÁ DỊCH VỤ'
    };

    const backScreens = {
        booking: 'cart',
        detail: 'orders',
        editOrder: 'detail',
        editProfile: 'profile',
        password: 'profile',
        payment: 'detail',
        payments: 'profile',
        review: 'detail'
    };

    const activeTab =
        ['booking'].includes(screen)
            ? 'cart'
            : ['detail', 'editOrder', 'payment', 'review']
                .includes(screen)
                ? 'orders'
                : ['editProfile', 'password', 'payments']
                    .includes(screen)
                    ? 'profile'
                    : screen;

    return (
        <SafeAreaView style={s.root}>
            <StatusBar style="light" />

            <View style={s.header}>
                <View style={s.row}>
                    {backScreens[screen] ? (
                        <TouchableOpacity
                            style={s.backButton}
                            onPress={() =>
                                navigate(backScreens[screen])
                            }
                        >
                            <Text style={s.backText}>‹</Text>
                        </TouchableOpacity>
                    ) : null}

                    <View style={s.flex}>
                        <Text style={s.headerTitle}>
                            {titles[screen]}
                        </Text>

                        <Text style={s.online}>
                            ● SYSTEM ONLINE
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={() => navigate('cart')}
                >
                    <Text style={s.headerCart}>
                        🛒 {cartCount}
                    </Text>
                </TouchableOpacity>
            </View>

            {busy ? (
                <ActivityIndicator
                    color={C.cyan}
                    style={s.loading}
                />
            ) : null}

            <KeyboardAvoidingView
                style={s.flex}
                behavior={
                    Platform.OS === 'ios'
                        ? 'padding'
                        : undefined
                }
            >
                <ScrollView
                    key={screen}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={s.content}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={refresh}
                            tintColor={C.cyan}
                            colors={[C.cyan]}
                        />
                    }
                >
                    {errorMessage ? (
                        <View style={s.errorBox}>
                            <Text style={s.error}>
                                {errorMessage}
                            </Text>

                            <Button
                                title="ĐÓNG THÔNG BÁO"
                                outline
                                color={C.red}
                                onPress={() =>
                                    setErrorMessage('')
                                }
                            />
                        </View>
                    ) : null}

                    {/* TRANG CHU */}
                    {screen === 'home' ? (
                        <>
                            <Text style={s.muted}>
                                Xin chào,
                            </Text>

                            <Text style={s.welcomeName}>
                                {user.fullname}
                            </Text>

                            <View style={s.hero}>
                                <Text style={s.purpleText}>
                                    FUTURE LAUNDRY / 2077
                                </Text>

                                <Text style={s.heroTitle}>
                                    GIẶT SẠCH
                                </Text>

                                <Text style={s.heroCyan}>
                                    CHUẨN TƯƠNG LAI
                                </Text>

                                <Text style={s.description}>
                                    Đặt dịch vụ trực tuyến.
                                    Nhận và trả đồ tận nơi.
                                </Text>

                                <Button
                                    title="KHÁM PHÁ DỊCH VỤ →"
                                    onPress={() =>
                                        navigate('services')
                                    }
                                />
                            </View>

                            <View style={s.row}>
                                <View style={s.stat}>
                                    <Text style={s.statValue}>
                                        {services.length}
                                    </Text>

                                    <Text style={s.muted}>
                                        Dịch vụ
                                    </Text>
                                </View>

                                <View style={s.stat}>
                                    <Text style={s.statValue}>
                                        {orders.length}
                                    </Text>

                                    <Text style={s.muted}>
                                        Đơn hàng
                                    </Text>
                                </View>
                            </View>

                            <SectionTitle
                                title="DỊCH VỤ NỔI BẬT"
                                subtitle="Dữ liệu trực tiếp từ hệ thống"
                            />

                            {!services.length ? (
                                <Empty text="Chưa có dịch vụ" />
                            ) : null}

                            {services.slice(0, 4).map(item => (
                                <ServiceCard
                                    key={item._id}
                                    item={item}
                                    onAdd={addToCart}
                                />
                            ))}

                            <Button
                                title="XEM TẤT CẢ DỊCH VỤ"
                                outline
                                onPress={() =>
                                    navigate('services')
                                }
                            />
                        </>
                    ) : null}

                    {/* DANH SACH DICH VU */}
                    {screen === 'services' ? (
                        <>
                            <SectionTitle
                                title="BẢNG GIÁ DỊCH VỤ"
                                subtitle="Lựa chọn dịch vụ phù hợp"
                            />

                            <Field
                                label="TÌM KIẾM"
                                value={search}
                                onChangeText={setSearch}
                                placeholder="Tên dịch vụ..."
                            />

                            {filteredServices.map(item => (
                                <ServiceCard
                                    key={item._id}
                                    item={item}
                                    onAdd={addToCart}
                                />
                            ))}

                            {!filteredServices.length ? (
                                <Empty text="Không tìm thấy dịch vụ" />
                            ) : null}

                            <Button
                                title={
                                    'XEM GIỎ HÀNG (' +
                                    cartCount + ')'
                                }
                                onPress={() => navigate('cart')}
                            />
                        </>
                    ) : null}

                    {/* GIO HANG */}
                    {screen === 'cart' ? (
                        <>
                            <SectionTitle
                                title="GIỎ HÀNG CỦA BẠN"
                                subtitle="Điều chỉnh số lượng dịch vụ"
                            />

                            {!cart.length ? (
                                <>
                                    <Empty text="Giỏ hàng đang trống" />

                                    <Button
                                        title="CHỌN DỊCH VỤ"
                                        onPress={() =>
                                            navigate('services')
                                        }
                                    />
                                </>
                            ) : null}

                            {cart.map(item => (
                                <View
                                    style={s.card}
                                    key={item._id}
                                >
                                    <Text style={s.cardTitle}>
                                        {item.name}
                                    </Text>

                                    <Text style={s.price}>
                                        {money(item.price)}/{item.unit}
                                    </Text>

                                    <View style={s.rowBetween}>
                                        <View style={s.quantity}>
                                            <TouchableOpacity
                                                style={s.quantityButton}
                                                onPress={() =>
                                                    updateQuantity(
                                                        item._id,
                                                        -1
                                                    )
                                                }
                                            >
                                                <Text style={s.cyanText}>
                                                    −
                                                </Text>
                                            </TouchableOpacity>

                                            <Text style={s.quantityText}>
                                                {item.quantity}
                                            </Text>

                                            <TouchableOpacity
                                                style={s.quantityButton}
                                                onPress={() =>
                                                    updateQuantity(
                                                        item._id,
                                                        1
                                                    )
                                                }
                                            >
                                                <Text style={s.cyanText}>
                                                    +
                                                </Text>
                                            </TouchableOpacity>
                                        </View>

                                        <TouchableOpacity
                                            onPress={() =>
                                                removeCartItem(item._id)
                                            }
                                        >
                                            <Text style={s.redText}>
                                                Xóa
                                            </Text>
                                        </TouchableOpacity>
                                    </View>

                                    <Text style={s.price}>
                                        {money(
                                            item.price *
                                            item.quantity
                                        )}
                                    </Text>
                                </View>
                            ))}

                            {cart.length ? (
                                <View style={s.card}>
                                    <Text style={s.muted}>
                                        TỔNG THANH TOÁN DỰ KIẾN
                                    </Text>

                                    <Text style={s.total}>
                                        {money(total)}
                                    </Text>

                                    <Button
                                        title="TIẾP TỤC ĐẶT LỊCH"
                                        onPress={() =>
                                            navigate('booking')
                                        }
                                    />
                                </View>
                            ) : null}
                        </>
                    ) : null}

                    {/* DAT LICH */}
                    {screen === 'booking' ? (
                        <>
                            <SectionTitle
                                title="THÔNG TIN NHẬN ĐỒ"
                                subtitle="Chọn địa chỉ và thời gian phù hợp"
                            />

                            <View style={s.card}>
                                <Field
                                    label="ĐỊA CHỈ"
                                    value={address}
                                    onChangeText={setAddress}
                                    placeholder="Địa chỉ nhận đồ"
                                    multiline
                                />

                                <Field
                                    label="SỐ ĐIỆN THOẠI"
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    placeholder="Số điện thoại liên hệ"
                                />

                                <Text style={s.label}>
                                    THỜI GIAN NHẬN ĐỒ
                                </Text>

                                <Text style={s.price}>
                                    {dateText(pickupAt)}
                                </Text>

                                <Button
                                    title="📅 CHỌN NGÀY"
                                    outline
                                    onPress={() =>
                                        openPicker('date')
                                    }
                                />

                                <Button
                                    title="◷ CHỌN GIỜ"
                                    outline
                                    onPress={() =>
                                        openPicker('time')
                                    }
                                />

                                {showPicker ? (
                                    <>
                                        <DateTimePicker
                                            value={pickupAt}
                                            mode={pickerMode}
                                            display={
                                                Platform.OS === 'ios'
                                                    ? 'spinner'
                                                    : 'default'
                                            }
                                            minimumDate={
                                                pickerMode === 'date'
                                                    ? new Date()
                                                    : undefined
                                            }
                                            themeVariant="dark"
                                            onChange={onDateChange}
                                        />

                                        {Platform.OS === 'ios' ? (
                                            <Button
                                                title="XONG"
                                                onPress={() =>
                                                    setShowPicker(false)
                                                }
                                            />
                                        ) : null}
                                    </>
                                ) : null}

                                <Field
                                    label="GHI CHÚ"
                                    value={note}
                                    onChangeText={setNote}
                                    placeholder="Yêu cầu thêm..."
                                    multiline
                                />
                            </View>

                            <View style={s.card}>
                                <Text style={s.muted}>
                                    TỔNG TIỀN DỰ KIẾN
                                </Text>

                                <Text style={s.total}>
                                    {money(total)}
                                </Text>

                                <Text style={s.description}>
                                    Giá chính thức được tính lại
                                    bởi Backend khi đặt đơn.
                                </Text>

                                <Button
                                    title={
                                        busy
                                            ? 'ĐANG ĐẶT ĐƠN...'
                                            : 'XÁC NHẬN ĐẶT ĐƠN'
                                    }
                                    disabled={busy}
                                    onPress={createOrder}
                                />
                            </View>
                        </>
                    ) : null}

                    {/* DANH SACH DON */}
                    {screen === 'orders' ? (
                        <>
                            <SectionTitle
                                title="LỊCH SỬ ĐƠN GIẶT"
                                subtitle="Theo dõi tiến độ xử lý"
                            />

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={s.filters}
                            >
                                {[
                                    'all',
                                    'pending',
                                    'washing',
                                    'delivering',
                                    'delivered',
                                    'completed',
                                    'cancelled'
                                ].map(status => (
                                    <TouchableOpacity
                                        key={status}
                                        style={[
                                            s.filter,
                                            filter === status &&
                                            s.filterActive
                                        ]}
                                        onPress={() =>
                                            setFilter(status)
                                        }
                                    >
                                        <Text
                                            style={[
                                                s.muted,
                                                filter === status &&
                                                s.cyanText
                                            ]}
                                        >
                                            {status === 'all'
                                                ? 'Tất cả'
                                                : STATUS[status]}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            {!filteredOrders.length ? (
                                <Empty text="Chưa có đơn hàng phù hợp" />
                            ) : null}

                            {filteredOrders.map(item => (
                                <OrderCard
                                    key={item._id}
                                    item={item}
                                    onPress={() =>
                                        openOrder(item._id)
                                    }
                                />
                            ))}
                        </>
                    ) : null}

                    {/* CHI TIET DON */}
                    {screen === 'detail' &&
                        selectedOrder ? (
                        <>
                            <View style={s.card}>
                                <View style={s.rowBetween}>
                                    <Text style={s.orderCode}>
                                        #{selectedOrder.orderCode}
                                    </Text>

                                    <Badge
                                        status={selectedOrder.status}
                                    />
                                </View>

                                <TouchableOpacity
                                    onPress={copyOrder}
                                >
                                    <Text style={s.link}>
                                        Sao chép mã đơn
                                    </Text>
                                </TouchableOpacity>

                                <Text style={s.total}>
                                    {money(
                                        selectedOrder.totalAmount
                                    )}
                                </Text>
                            </View>

                            <SectionTitle title="DỊCH VỤ ĐÃ ĐẶT" />

                            <View style={s.card}>
                                {(selectedOrder.items || [])
                                    .map((item, i) => (
                                        <View
                                            key={i}
                                            style={s.infoRow}
                                        >
                                            <Text style={s.bodyText}>
                                                {item.serviceName}
                                                {' × '}
                                                {item.quantity}
                                            </Text>

                                            <Text style={s.price}>
                                                {money(item.subtotal)}
                                            </Text>
                                        </View>
                                    ))}
                            </View>

                            <SectionTitle title="THÔNG TIN NHẬN ĐỒ" />

                            <View style={s.card}>
                                <Text style={s.label}>
                                    ĐỊA CHỈ
                                </Text>

                                <Text style={s.bodyText}>
                                    {selectedOrder.address}
                                </Text>

                                <Text style={s.label}>
                                    ĐIỆN THOẠI
                                </Text>

                                <Text style={s.bodyText}>
                                    {selectedOrder.phone}
                                </Text>

                                <Text style={s.label}>
                                    GHI CHÚ
                                </Text>

                                <Text style={s.bodyText}>
                                    {selectedOrder.note || 'Không có'}
                                </Text>
                            </View>

                            <SectionTitle title="LỊCH NHẬN TRẢ" />

                            {schedules.length ? (
                                schedules.map(item => (
                                    <View
                                        key={item._id}
                                        style={s.card}
                                    >
                                        <Text style={s.cardTitle}>
                                            {item.type === 'pickup'
                                                ? 'Nhận đồ'
                                                : 'Trả đồ'}
                                        </Text>

                                        <Text style={s.price}>
                                            {dateText(item.scheduledAt)}
                                        </Text>

                                        <Badge status={item.status} />
                                    </View>
                                ))
                            ) : (
                                <Empty text="Chưa có lịch hiển thị" />
                            )}

                            <SectionTitle title="LỊCH SỬ TIẾN ĐỘ" />

                            <View style={s.card}>
                                {(selectedOrder.statusHistory || [])
                                    .map((item, i) => (
                                        <View
                                            key={i}
                                            style={s.timelineRow}
                                        >
                                            <View style={s.timelineDot} />

                                            <View style={s.flex}>
                                                <Text style={s.cardTitle}>
                                                    {STATUS[item.status] ||
                                                        item.status}
                                                </Text>

                                                <Text style={s.muted}>
                                                    {dateText(item.updatedAt)}
                                                </Text>
                                            </View>
                                        </View>
                                    ))}

                                {!selectedOrder.statusHistory?.length
                                    ? (
                                        <Badge
                                            status={selectedOrder.status}
                                        />
                                    ) : null}
                            </View>

                            {selectedOrder.status === 'pending' ? (
                                <>
                                    <Button
                                        title="CẬP NHẬT ĐƠN"
                                        disabled={busy}
                                        onPress={openEditOrder}
                                    />

                                    <Button
                                        title="HỦY ĐƠN GIẶT"
                                        color={C.red}
                                        outline
                                        disabled={busy}
                                        onPress={cancelOrder}
                                    />
                                </>
                            ) : null}

                            {selectedOrder.status === 'delivered' ? (
                                <Button
                                    title="XÁC NHẬN ĐÃ NHẬN ĐỒ"
                                    disabled={busy}
                                    onPress={confirmReceived}
                                />
                            ) : null}

                            {['delivered', 'completed']
                                .includes(selectedOrder.status) ? (
                                    selectedPayment ? (
                                        <View style={s.card}>
                                            <Text style={s.label}>
                                                THANH TOÁN
                                            </Text>

                                            <Badge
                                                status={selectedPayment.status}
                                            />

                                            <Text style={s.price}>
                                                {money(selectedPayment.amount)}
                                            </Text>
                                        </View>
                                    ) : (
                                        <Button
                                            title="TẠO THANH TOÁN GIẢ LẬP"
                                            onPress={() =>
                                                navigate('payment')
                                            }
                                        />
                                    )
                                ) : null}

                            {selectedOrder.status === 'completed' ? (
                                <Button
                                    title={
                                        existingReview
                                            ? 'SỬA ĐÁNH GIÁ'
                                            : 'ĐÁNH GIÁ DỊCH VỤ'
                                    }
                                    color={C.yellow}
                                    onPress={openReview}
                                />
                            ) : null}

                            <Button
                                title="↻ CẬP NHẬT TIẾN ĐỘ"
                                outline
                                disabled={busy}
                                onPress={() =>
                                    openOrder(selectedOrder._id)
                                }
                            />
                        </>
                    ) : null}

                    {/* CAP NHAT DON */}
                    {screen === 'editOrder' ? (
                        <View style={s.card}>
                            <SectionTitle
                                title="SỬA THÔNG TIN ĐƠN"
                                subtitle="Chỉ sửa đơn đang chờ xác nhận"
                            />

                            <Field
                                label="ĐỊA CHỈ"
                                value={editAddress}
                                onChangeText={setEditAddress}
                                multiline
                            />

                            <Field
                                label="ĐIỆN THOẠI"
                                value={editPhone}
                                onChangeText={setEditPhone}
                                keyboardType="phone-pad"
                            />

                            <Field
                                label="GHI CHÚ"
                                value={editNote}
                                onChangeText={setEditNote}
                                multiline
                            />

                            <Button
                                title="LƯU THAY ĐỔI"
                                disabled={busy}
                                onPress={updateOrder}
                            />
                        </View>
                    ) : null}

                    {/* THANH TOAN */}
                    {screen === 'payment' &&
                        selectedOrder ? (
                        <View style={s.card}>
                            <SectionTitle title="THANH TOÁN GIẢ LẬP" />

                            <Text style={s.orderCode}>
                                #{selectedOrder.orderCode}
                            </Text>

                            <Text style={s.total}>
                                {money(selectedOrder.totalAmount)}
                            </Text>

                            {[
                                ['cash', 'Tiền mặt'],
                                [
                                    'transfer_simulated',
                                    'Chuyển khoản giả lập'
                                ]
                            ].map(([value, label]) => (
                                <TouchableOpacity
                                    key={value}
                                    style={[
                                        s.option,
                                        paymentMethod === value &&
                                        s.optionActive
                                    ]}
                                    onPress={() =>
                                        setPaymentMethod(value)
                                    }
                                >
                                    <Text style={s.bodyText}>
                                        {paymentMethod === value
                                            ? '◉ '
                                            : '○ '}
                                        {label}
                                    </Text>
                                </TouchableOpacity>
                            ))}

                            <Text style={s.description}>
                                Đây là chức năng mô phỏng,
                                không thực hiện giao dịch tiền thật.
                                Admin sẽ xác nhận thanh toán
                                trên Website.
                            </Text>

                            <Button
                                title="TẠO YÊU CẦU THANH TOÁN"
                                disabled={busy}
                                onPress={createPayment}
                            />
                        </View>
                    ) : null}

                    {/* LICH SU THANH TOAN */}
                    {screen === 'payments' ? (
                        <>
                            <SectionTitle title="LỊCH SỬ THANH TOÁN" />

                            {!payments.length ? (
                                <Empty text="Chưa có thanh toán" />
                            ) : null}

                            {payments.map(item => (
                                <View
                                    key={item._id}
                                    style={s.card}
                                >
                                    <Text style={s.orderCode}>
                                        {item.orderId?.orderCode ||
                                            'Đơn giặt'}
                                    </Text>

                                    <Text style={s.total}>
                                        {money(item.amount)}
                                    </Text>

                                    <Badge status={item.status} />

                                    <Text style={s.description}>
                                        {item.method === 'cash'
                                            ? 'Tiền mặt'
                                            : 'Chuyển khoản giả lập'}
                                    </Text>

                                    <Text style={s.muted}>
                                        {item.reconciled
                                            ? 'Đã đối soát'
                                            : 'Chưa đối soát'}
                                    </Text>
                                </View>
                            ))}
                        </>
                    ) : null}

                    {/* DANH GIA */}
                    {screen === 'review' ? (
                        <View style={s.card}>
                            <SectionTitle
                                title="ĐÁNH GIÁ CHẤT LƯỢNG"
                                subtitle="Chia sẻ trải nghiệm của bạn"
                            />

                            <View style={s.stars}>
                                {[1, 2, 3, 4, 5].map(value => (
                                    <TouchableOpacity
                                        key={value}
                                        onPress={() =>
                                            setRating(value)
                                        }
                                    >
                                        <Text
                                            style={[
                                                s.star,
                                                {
                                                    color: value <= rating
                                                        ? C.yellow
                                                        : C.border
                                                }
                                            ]}
                                        >
                                            ★
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <Text style={s.ratingText}>
                                {rating}/5 sao
                            </Text>

                            <Field
                                label="NHẬN XÉT"
                                value={comment}
                                onChangeText={setComment}
                                placeholder="Nhập nhận xét..."
                                multiline
                            />

                            <Button
                                title="GỬI ĐÁNH GIÁ"
                                color={C.yellow}
                                disabled={busy}
                                onPress={submitReview}
                            />

                            {existingReview ? (
                                <Button
                                    title="XÓA ĐÁNH GIÁ"
                                    color={C.red}
                                    outline
                                    onPress={deleteReview}
                                />
                            ) : null}
                        </View>
                    ) : null}

                    {/* HO SO */}
                    {screen === 'profile' ? (
                        <>
                            <View style={s.profileHero}>
                                <View style={s.avatar}>
                                    <Text style={s.avatarText}>
                                        {(user.fullname || 'C')
                                            .charAt(0)
                                            .toUpperCase()}
                                    </Text>
                                </View>

                                <Text style={s.welcomeName}>
                                    {user.fullname}
                                </Text>

                                <Text style={s.muted}>
                                    {user.email}
                                </Text>

                                <Text style={s.purpleText}>
                                    CUSTOMER
                                </Text>
                            </View>

                            <View style={s.card}>
                                <Text style={s.label}>
                                    SỐ ĐIỆN THOẠI
                                </Text>

                                <Text style={s.bodyText}>
                                    {user.phone || 'Chưa cập nhật'}
                                </Text>

                                <Text style={s.label}>
                                    ĐỊA CHỈ
                                </Text>

                                <Text style={s.bodyText}>
                                    {user.address || 'Chưa cập nhật'}
                                </Text>
                            </View>

                            <Button
                                title="SỬA HỒ SƠ CÁ NHÂN"
                                outline
                                onPress={() =>
                                    navigate('editProfile')
                                }
                            />

                            <Button
                                title="LỊCH SỬ THANH TOÁN"
                                outline
                                onPress={() =>
                                    navigate('payments')
                                }
                            />

                            <Button
                                title="ĐỔI MẬT KHẨU"
                                outline
                                color={C.purple}
                                onPress={() =>
                                    navigate('password')
                                }
                            />

                            <Button
                                title="ĐĂNG XUẤT"
                                color={C.red}
                                outline
                                onPress={logout}
                            />

                            <View style={s.card}>
                                <Text style={s.cardTitle}>
                                    THÔNG TIN ỨNG DỤNG
                                </Text>

                                <Text style={s.muted}>
                                    CYBER WASH 2077
                                </Text>

                                <Text style={s.muted}>
                                    Version 1.0.0
                                </Text>

                                <Text style={s.yellowText}>
                                    Võ Thanh Hoài
                                </Text>

                                <Text style={s.yellowText}>
                                    CDCNTT18A14
                                </Text>
                            </View>
                        </>
                    ) : null}

                    {/* SUA HO SO */}
                    {screen === 'editProfile' ? (
                        <View style={s.card}>
                            <Field
                                label="HỌ TÊN"
                                value={profileName}
                                onChangeText={setProfileName}
                            />

                            <Field
                                label="ĐIỆN THOẠI"
                                value={profilePhone}
                                onChangeText={setProfilePhone}
                                keyboardType="phone-pad"
                            />

                            <Field
                                label="ĐỊA CHỈ"
                                value={profileAddress}
                                onChangeText={setProfileAddress}
                                multiline
                            />

                            <Button
                                title="LƯU HỒ SƠ"
                                disabled={busy}
                                onPress={updateProfile}
                            />
                        </View>
                    ) : null}

                    {/* DOI MAT KHAU */}
                    {screen === 'password' ? (
                        <View style={s.card}>
                            <Field
                                label="MẬT KHẨU HIỆN TẠI"
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                secureTextEntry
                            />

                            <Field
                                label="MẬT KHẨU MỚI"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry
                            />

                            <Field
                                label="XÁC NHẬN MẬT KHẨU"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                            />

                            <Button
                                title="CẬP NHẬT MẬT KHẨU"
                                disabled={busy}
                                onPress={changePassword}
                            />
                        </View>
                    ) : null}

                    <Text style={s.footer}>
                        CYBER WASH 2077
                        {'\n'}
                        VÕ THANH HOÀI • CDCNTT18A14
                    </Text>

                </ScrollView>
            </KeyboardAvoidingView>

            {/* THANH DIEU HUONG */}
            <View style={s.bottomNav}>
                {[
                    ['home', '⌂', 'Trang chủ'],
                    ['services', '👕', 'Dịch vụ'],
                    ['cart', '🛒', 'Giỏ hàng'],
                    ['orders', '▣', 'Đơn giặt'],
                    ['profile', '♙', 'Hồ sơ']
                ].map(([key, icon, label]) => (
                    <TouchableOpacity
                        key={key}
                        style={[
                            s.navItem,
                            activeTab === key &&
                            s.navActive
                        ]}
                        onPress={() => navigate(key)}
                    >
                        <Text
                            style={[
                                s.navIcon,
                                {
                                    color: activeTab === key
                                        ? C.cyan
                                        : C.muted
                                }
                            ]}
                        >
                            {icon}
                        </Text>

                        {key === 'cart' && cartCount > 0 ? (
                            <View style={s.cartBadge}>
                                <Text style={s.cartBadgeText}>
                                    {cartCount}
                                </Text>
                            </View>
                        ) : null}

                        <Text
                            style={[
                                s.navLabel,
                                {
                                    color: activeTab === key
                                        ? C.cyan
                                        : C.muted
                                }
                            ]}
                        >
                            {label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaView>
    );
}

// APP ROOT
export default function App() {
    return (
        <SafeAreaProvider>
            <CyberWash />
        </SafeAreaProvider>
    );
}

// GIAO DIEN CYBERPUNK
const s = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: C.bg
    },

    flex: {
        flex: 1
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 20,
        backgroundColor: C.bg
    },

    content: {
        padding: 16,
        paddingBottom: 30
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        flexWrap: 'wrap'
    },

    authContent: {
        padding: 22,
        flexGrow: 1,
        justifyContent: 'center'
    },

    authLogo: {
        alignItems: 'center',
        marginBottom: 25
    },

    logoCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 2,
        borderColor: C.cyan,
        backgroundColor: C.card,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20
    },

    bigIcon: {
        fontSize: 44
    },

    logo: {
        color: C.cyan,
        fontSize: 30,
        fontWeight: '900',
        letterSpacing: 2
    },

    logoYear: {
        color: C.yellow,
        fontSize: 34,
        fontWeight: '900',
        letterSpacing: 4
    },

    purpleText: {
        color: C.purple,
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginVertical: 8
    },

    online: {
        color: C.green,
        fontSize: 10,
        letterSpacing: 1,
        marginTop: 5
    },

    authCard: {
        padding: 22,
        backgroundColor: C.card,
        borderWidth: 1,
        borderColor: C.cyan,
        borderRadius: 14
    },

    authTitle: {
        color: C.yellow,
        fontSize: 28,
        fontWeight: '900',
        marginBottom: 22
    },

    field: {
        marginBottom: 16
    },

    label: {
        color: C.cyan,
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 8,
        marginTop: 6
    },

    input: {
        borderColor: C.border,
        borderWidth: 1,
        backgroundColor: C.bg,
        color: C.white,
        padding: 15,
        borderRadius: 8,
        fontSize: 15
    },

    textarea: {
        minHeight: 95,
        textAlignVertical: 'top'
    },

    button: {
        paddingVertical: 15,
        paddingHorizontal: 12,
        marginVertical: 7,
        borderRadius: 7,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },

    buttonText: {
        fontWeight: '900',
        fontSize: 12,
        letterSpacing: 0.5,
        textAlign: 'center'
    },

    switchText: {
        color: C.purple,
        textAlign: 'center',
        fontSize: 13,
        marginTop: 18
    },

    header: {
        backgroundColor: C.card,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        paddingHorizontal: 16,
        paddingVertical: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    headerTitle: {
        color: C.cyan,
        fontSize: 16,
        fontWeight: '900'
    },

    headerCart: {
        color: C.yellow,
        fontSize: 15,
        fontWeight: 'bold'
    },

    backButton: {
        paddingRight: 8
    },

    backText: {
        color: C.cyan,
        fontSize: 35,
        lineHeight: 36
    },

    welcomeName: {
        color: C.white,
        fontSize: 27,
        fontWeight: '900',
        marginVertical: 7
    },

    hero: {
        backgroundColor: C.card,
        padding: 22,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: C.purple,
        marginVertical: 16
    },

    heroTitle: {
        color: C.yellow,
        fontSize: 34,
        fontWeight: '900',
        letterSpacing: 1
    },

    heroCyan: {
        color: C.cyan,
        fontSize: 23,
        fontWeight: '900',
        marginBottom: 12
    },

    stat: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: C.card,
        borderWidth: 1,
        borderColor: C.border,
        borderTopColor: C.cyan,
        borderTopWidth: 3,
        borderRadius: 9,
        padding: 18
    },

    statValue: {
        color: C.cyan,
        fontSize: 30,
        fontWeight: '900'
    },

    sectionTitle: {
        marginTop: 20,
        marginBottom: 15
    },

    heading: {
        color: C.cyan,
        fontSize: 17,
        fontWeight: '900',
        marginBottom: 6,
        letterSpacing: 0.7
    },

    muted: {
        color: C.muted,
        fontSize: 12,
        lineHeight: 20
    },

    description: {
        color: C.muted,
        fontSize: 13,
        lineHeight: 20,
        marginVertical: 7
    },

    card: {
        backgroundColor: C.card,
        borderColor: C.border,
        borderWidth: 1,
        padding: 17,
        borderRadius: 11,
        marginBottom: 13
    },

    cardTitle: {
        fontSize: 15,
        color: C.white,
        fontWeight: 'bold',
        marginBottom: 5
    },

    serviceCard: {
        backgroundColor: C.card,
        borderColor: C.border,
        borderWidth: 1,
        padding: 13,
        borderRadius: 11,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    serviceIcon: {
        width: 53,
        height: 65,
        borderRadius: 8,
        backgroundColor: '#00F5FF12',
        borderWidth: 1,
        borderColor: '#00F5FF44',
        alignItems: 'center',
        justifyContent: 'center'
    },

    icon: {
        fontSize: 28
    },

    addButton: {
        width: 35,
        height: 35,
        borderRadius: 7,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: C.cyan
    },

    addText: {
        color: C.bg,
        fontWeight: '900',
        fontSize: 24
    },

    price: {
        color: C.yellow,
        fontWeight: 'bold',
        fontSize: 15,
        marginVertical: 5
    },

    total: {
        color: C.yellow,
        fontSize: 29,
        fontWeight: '900',
        marginVertical: 10
    },

    quantity: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginVertical: 10
    },

    quantityButton: {
        width: 35,
        height: 35,
        borderWidth: 1,
        borderColor: C.cyan,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center'
    },

    quantityText: {
        color: C.white,
        fontSize: 19,
        fontWeight: 'bold'
    },

    cyanText: {
        color: C.cyan,
        fontWeight: 'bold'
    },

    yellowText: {
        color: C.yellow,
        marginTop: 5,
        fontWeight: 'bold'
    },

    redText: {
        color: C.red,
        fontWeight: 'bold',
        padding: 8
    },

    bodyText: {
        color: C.white,
        fontSize: 14,
        lineHeight: 23
    },

    divider: {
        height: 1,
        backgroundColor: C.border,
        marginVertical: 13
    },

    badge: {
        borderWidth: 1,
        borderRadius: 5,
        paddingVertical: 5,
        paddingHorizontal: 8,
        alignSelf: 'flex-start',
        marginVertical: 4
    },

    badgeText: {
        fontWeight: 'bold',
        fontSize: 11
    },

    orderCode: {
        color: C.cyan,
        fontSize: 16,
        fontWeight: '900'
    },

    infoRow: {
        paddingVertical: 12,
        borderBottomColor: C.border,
        borderBottomWidth: 1
    },

    link: {
        color: C.cyan,
        fontSize: 13,
        fontWeight: 'bold',
        marginVertical: 12
    },

    empty: {
        alignItems: 'center',
        paddingVertical: 30,
        paddingHorizontal: 10
    },

    emptyIcon: {
        color: C.cyan,
        fontSize: 45,
        marginBottom: 10
    },

    filters: {
        marginBottom: 20
    },

    filter: {
        paddingHorizontal: 13,
        paddingVertical: 9,
        backgroundColor: C.card,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 6,
        marginRight: 8
    },

    filterActive: {
        borderColor: C.cyan
    },

    timelineRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 14,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: C.border
    },

    timelineDot: {
        width: 13,
        height: 13,
        borderRadius: 7,
        backgroundColor: C.cyan,
        marginTop: 4
    },

    option: {
        padding: 17,
        borderWidth: 1,
        borderColor: C.border,
        marginBottom: 12,
        borderRadius: 7
    },

    optionActive: {
        borderColor: C.cyan,
        backgroundColor: '#00F5FF10'
    },

    stars: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginVertical: 20
    },

    star: {
        fontSize: 36
    },

    ratingText: {
        color: C.yellow,
        textAlign: 'center',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20
    },

    profileHero: {
        alignItems: 'center',
        backgroundColor: C.card,
        borderWidth: 1,
        borderColor: C.purple,
        borderRadius: 12,
        padding: 25,
        marginBottom: 20
    },

    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 2,
        borderColor: C.cyan,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#00F5FF15',
        marginBottom: 15
    },

    avatarText: {
        color: C.cyan,
        fontSize: 40,
        fontWeight: '900'
    },

    error: {
        color: '#FCA5A5',
        fontSize: 13,
        lineHeight: 21,
        marginVertical: 10
    },

    errorBox: {
        padding: 12,
        borderColor: C.red,
        borderWidth: 1,
        borderRadius: 8,
        backgroundColor: '#EF444415',
        marginBottom: 15
    },

    loading: {
        padding: 10
    },

    footer: {
        textAlign: 'center',
        color: C.muted,
        fontSize: 10,
        lineHeight: 19,
        letterSpacing: 1,
        marginTop: 25,
        marginBottom: 15
    },

    bottomNav: {
        flexDirection: 'row',
        backgroundColor: C.card,
        borderTopWidth: 1,
        borderTopColor: C.border,
        paddingTop: 8,
        paddingBottom: 6
    },

    navItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 6,
        position: 'relative',
        borderTopWidth: 2,
        borderTopColor: 'transparent'
    },

    navActive: {
        borderTopColor: C.cyan
    },

    navIcon: {
        fontSize: 23,
        fontWeight: 'bold'
    },

    navLabel: {
        fontSize: 10,
        marginTop: 5
    },

    cartBadge: {
        position: 'absolute',
        top: 0,
        right: 10,
        minWidth: 17,
        height: 17,
        borderRadius: 9,
        backgroundColor: C.yellow,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3
    },

    cartBadgeText: {
        color: C.bg,
        fontSize: 10,
        fontWeight: 'bold'
    }
});