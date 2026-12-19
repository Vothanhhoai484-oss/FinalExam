
# CYBER WASH 2077

## HỆ THỐNG QUẢN LÝ DỊCH VỤ GIẶT ỦI

> Công nghệ giặt sạch – Trải nghiệm tương lai.

![NodeJS](https://img.shields.io/badge/NodeJS-Backend-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green)
![React Native](https://img.shields.io/badge/React_Native-Mobile-blue)
![Expo](https://img.shields.io/badge/Expo-Application-black)
![Version](https://img.shields.io/badge/Version-1.0.0-yellow)

## 1. Thông tin sinh viên

| Thông tin | Nội dung |
|---|---|
| Họ và tên | Võ Thanh Hoài |
| MSSV | CDCNTT18A14 |
| Lớp | CDCNTT18A |
| Chủ đề | 05 - Laundry |
| Tên dự án | CYBER WASH 2077 |
| Môn học | NodeJS và React Native |
| Phiên bản | 1.0.0 |

## 2. Giới thiệu dự án

CYBER WASH 2077 là hệ thống quản lý dịch vụ
giặt ủi trực tuyến, kết hợp Website quản trị
và ứng dụng Mobile React Native.

Hệ thống hướng đến việc số hóa quy trình quản lý
dịch vụ, đặt đơn, nhận trả đồ, phân công nhân viên,
thanh toán và thống kê doanh thu.

Website và Mobile sử dụng chung Backend REST API
và cơ sở dữ liệu MongoDB Atlas.

Giao diện được thiết kế theo phong cách Cyberpunk,
sử dụng nền tối kết hợp màu xanh neon, tím và vàng.

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Backend | NodeJS, Express |
| Kiến trúc | MVC |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Website | EJS, HTML, CSS, JavaScript |
| Mobile | React Native, Expo |
| Kết nối API | Fetch API |
| Xác thực | JWT |
| Lưu token Mobile | Expo SecureStore |
| Quản lý mã nguồn | Git, GitHub |
| Kiểm thử API | Postman |
| Hosting dự kiến | Render |
| Build Android dự kiến | EAS Build |

## 4. Vai trò người dùng

### 4.1. Quản trị viên

- Quản lý tài khoản người dùng.
- Quản lý khách hàng.
- Quản lý nhân viên.
- Quản lý dịch vụ và bảng giá.
- Quản lý đơn hàng.
- Quản lý lịch nhận trả đồ.
- Phân công nhân viên.
- Quản lý thanh toán.
- Đối soát doanh thu.
- Xem thống kê tổng quan.

### 4.2. Nhân viên

- Xem công việc được phân công.
- Xem lịch làm việc.
- Xác nhận nhận đồ.
- Cập nhật tiến độ xử lý đơn.
- Xác nhận giao trả đồ.

### 4.3. Khách hàng

- Đăng ký và đăng nhập.
- Xem danh sách dịch vụ.
- Tìm kiếm dịch vụ.
- Đặt đơn giặt ủi.
- Quản lý giỏ hàng.
- Đặt lịch nhận trả đồ.
- Theo dõi trạng thái đơn hàng.
- Chỉnh sửa hoặc hủy đơn theo quy định.
- Xem thông tin thanh toán.
- Đánh giá dịch vụ.
- Quản lý hồ sơ cá nhân.

Các chức năng trên mô tả phạm vi nghiệp vụ
của dự án. Kết quả nghiệm thu được ghi tại DOC.md.

## 5. Kiến trúc hệ thống

```mermaid
flowchart TD
    A[Website quan tri] --> C[NodeJS Express]
    B[React Native Mobile] --> C
    C --> D[Controllers]
    D --> E[Models Mongoose]
    E --> F[MongoDB Atlas]
```

Website và Mobile sử dụng chung Backend.
Mobile không kết nối trực tiếp với MongoDB.

## 6. Cơ sở dữ liệu

Tên Database: cyberwash2077

| Collection | Chức năng |
|---|---|
| users | Tài khoản người dùng |
| services | Dịch vụ giặt ủi |
| orders | Đơn hàng |
| schedules | Lịch nhận trả đồ |
| assignments | Phân công nhân viên |
| payments | Thanh toán |
| reviews | Đánh giá |

Tổng cộng 7 collection theo thiết kế,
bao gồm 6 collection nghiệp vụ.

## 7. Cấu trúc dự án

```text
FinalExam/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── views/
│   ├── public/
│   ├── seeds/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── mobile/
│   ├── services/
│   ├── assets/
│   ├── App.js
│   └── package.json
├── postman/
├── screenshots/
├── .gitignore
├── DOC.md
└── README.md
```

## 8. Hướng dẫn cài đặt Backend

### Bước 1: Mở thư mục Backend

```powershell
cd backend
```

### Bước 2: Cài đặt thư viện

```powershell
npm.cmd install
```

### Bước 3: Cấu hình biến môi trường

Sao chép file .env.example thành .env.

Cấu hình các biến theo yêu cầu của mã nguồn.

Ví dụ:

```env
PORT=3000
MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECURE_JWT_SECRET
```

Không công khai file .env hoặc thông tin
đăng nhập MongoDB Atlas.

### Bước 4: Khởi động Backend

```powershell
node server.js
```

### Bước 5: Truy cập Website

http://localhost:3000

### Bước 6: Kiểm tra REST API

http://localhost:3000/api/health

## 9. Hướng dẫn chạy Mobile

Mở Terminal mới và giữ Backend hoạt động.

```powershell
cd mobile
npm.cmd install
```

Mở file:

```text
mobile/services/api.js
```

Cấu hình API_URL theo địa chỉ Backend.

Ví dụ địa chỉ mạng nội bộ:

```javascript
export const API_URL =
    'http://192.168.31.132:3000/api';
```

Địa chỉ IP có thể thay đổi khi đổi mạng Wi-Fi.

Khởi động Expo:

```powershell
npx.cmd expo start --clear
```

- Cài đặt Expo Go trên điện thoại.
- Kết nối điện thoại và máy tính cùng Wi-Fi.
- Quét mã QR.
- Đăng nhập ứng dụng.
- Kiểm tra danh sách dịch vụ và đơn hàng.

Khi Backend được triển khai trên hosting,
sử dụng địa chỉ HTTPS thay cho IP nội bộ.

## 10. REST API

Các endpoint tiêu biểu theo thiết kế:

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/health | Kiểm tra hệ thống |
| POST | /api/auth/register | Đăng ký |
| POST | /api/auth/login | Đăng nhập |
| GET | /api/profile | Hồ sơ cá nhân |
| PUT | /api/profile | Cập nhật hồ sơ |
| GET | /api/services | Danh sách dịch vụ |
| GET | /api/services/:id | Chi tiết dịch vụ |
| POST | /api/services | Thêm dịch vụ |
| PUT | /api/services/:id | Sửa dịch vụ |
| DELETE | /api/services/:id | Xóa hoặc ngừng dịch vụ |
| GET | /api/orders | Danh sách đơn |
| GET | /api/orders/my | Đơn hàng cá nhân |
| POST | /api/orders | Tạo đơn hàng |
| PUT | /api/orders/:id | Cập nhật đơn |
| DELETE | /api/orders/:id | Hủy đơn |
| GET | /api/schedules | Danh sách lịch |
| GET | /api/assignments | Danh sách phân công |
| GET | /api/payments | Danh sách thanh toán |
| GET | /api/reviews | Danh sách đánh giá |
| GET | /api/dashboard | Thống kê tổng quan |

Danh sách API đầy đủ được trình bày trong DOC.md.
Các endpoint cần được đối chiếu với routes thực tế
khi kiểm thử bằng Postman.

## 11. Đồng bộ dữ liệu

### Website sang Mobile

Quản trị viên cập nhật dịch vụ trên Website.

Backend lưu dữ liệu vào MongoDB Atlas.

Mobile tải lại danh sách để nhận dữ liệu mới.

### Mobile sang Website

Khách hàng đặt đơn trên ứng dụng Mobile.

Backend tiếp nhận và lưu đơn hàng.

Website quản trị tải lại danh sách đơn hàng.

Hai nền tảng sử dụng chung nguồn dữ liệu.

## 12. Bảo mật

Các yêu cầu bảo mật của hệ thống:

- Xác thực bằng JWT.
- Phân quyền theo vai trò.
- Băm mật khẩu.
- Kiểm tra dữ liệu đầu vào.
- Kiểm tra quyền sở hữu đơn hàng.
- Lưu token bằng Expo SecureStore.
- Không công khai thông tin kết nối MongoDB.
- Không đưa file .env lên GitHub.
- Sử dụng HTTPS khi triển khai hosting.

## 13. Hình ảnh minh chứng

Hình ảnh quá trình xây dựng và kiểm thử
được lưu trong thư mục screenshots.

[Xem toàn bộ hình ảnh minh chứng](./screenshots/)

Nội dung minh chứng bao gồm các nhóm:

- Giao diện đăng nhập.
- Dashboard quản trị.
- Quản lý dịch vụ.
- Quản lý đơn hàng.
- Quản lý khách hàng.
- Quản lý nhân viên.
- Lịch nhận trả đồ.
- Thanh toán và thống kê.
- Giao diện Mobile.
- Kết nối Backend và MongoDB.

## 14. Kết quả kiểm thử

| Nội dung | Trạng thái |
|---|---|
| Khởi động Backend | PASS |
| Kết nối MongoDB Atlas | PASS |
| Website localhost | PASS |
| Dashboard quản trị | PASS |
| API Health | PASS |
| Khởi động Expo Go | PASS |
| Kết nối Mobile với Backend | PASS |
| Đăng nhập Mobile | PASS |
| Hiển thị danh sách dịch vụ | PASS |
| Hiển thị dữ liệu đơn hàng | PASS |
| Đồng bộ hai chiều | Cần xác nhận kết quả |
| Kiểm thử phân quyền | Cần kiểm thử |
| Kiểm thử Postman | Cần hoàn thiện |
| Hosting HTTPS | Chưa triển khai |
| APK Android | Chưa xác nhận |

Kết quả chi tiết được trình bày trong DOC.md.

## 15. Tài khoản trình diễn

Hệ thống thiết kế ba vai trò:

| Vai trò | Mục đích |
|---|---|
| Admin | Quản trị toàn bộ hệ thống |
| Staff | Xử lý công việc được phân công |
| Customer | Đặt và theo dõi đơn giặt |

Thông tin tài khoản demo sẽ được cung cấp
sau khi xác nhận tài khoản thực tế.

Không sử dụng mật khẩu cá nhân hoặc mật khẩu
MongoDB làm thông tin trình diễn công khai.

## 16. Liên kết sản phẩm

| Sản phẩm | Đường dẫn |
|---|---|
| GitHub FinalExam | Chưa tải lên |
| Website Render | Chưa triển khai |
| REST API HTTPS | Chưa triển khai |
| APK Android | Chưa xác nhận |
| Video Demo | Chưa xác nhận |
| Tài liệu dự án | [DOC.md](./DOC.md) |
| Hình ảnh | [Screenshots](./screenshots/) |
| Postman | [Postman](./postman/) |

## 17. Hướng phát triển

- Tích hợp thanh toán trực tuyến.
- Thông báo tiến độ đơn hàng.
- Tích hợp bản đồ giao nhận.
- Quản lý nhiều chi nhánh.
- Tích điểm khách hàng thân thiết.
- Thống kê doanh thu nâng cao.
- Tối ưu trải nghiệm người dùng.

## 18. Kết luận

CYBER WASH 2077 là dự án kết thúc môn
NodeJS và React Native, áp dụng kiến thức
xây dựng Backend MVC, REST API, MongoDB,
Website và ứng dụng Mobile.

Dự án hướng đến giải quyết bài toán quản lý
dịch vụ giặt ủi bằng một hệ thống tập trung,
hiện đại và thuận tiện cho người sử dụng.

---

# CYBER WASH 2077

**CÔNG NGHỆ GIẶT SẠCH – TRẢI NGHIỆM TƯƠNG LAI**

Developed by Võ Thanh Hoài

MSSV: CDCNTT18A14

Chủ đề 05 - Laundry

Final Exam 2026
