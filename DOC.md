# CYBER WASH 2077
## HỆ THỐNG QUẢN LÝ DỊCH VỤ GIẶT ỦI

## 1. Thông tin sinh viên

- Họ và tên: Võ Thanh Hoài
- MSSV: CDCNTT18A14
- Chủ đề 05: Laundry – Giặt ủi
- Tên dự án: CYBER WASH 2077
- Môn học: NodeJS và React Native
- Slogan: Công nghệ giặt sạch – Trải nghiệm tương lai

## 2. Mô tả bài toán

Các cửa hàng giặt ủi thường gặp khó khăn trong việc
quản lý đơn hàng, bảng giá, lịch nhận trả đồ, nhân viên
và doanh thu.

CYBER WASH 2077 được xây dựng nhằm số hóa toàn bộ
quy trình quản lý dịch vụ giặt ủi.

Hệ thống bao gồm website quản trị và ứng dụng Android,
sử dụng chung REST API và cơ sở dữ liệu MongoDB.

### Mục tiêu

- Quản lý dịch vụ và bảng giá.
- Quản lý đơn hàng giặt ủi.
- Đặt lịch nhận và trả đồ trực tuyến.
- Phân công nhân viên xử lý đơn.
- Theo dõi tiến độ giặt ủi.
- Quản lý thanh toán và đối soát.
- Thống kê doanh thu.
- Đồng bộ dữ liệu Website và Android.

## 3. Vai trò người dùng

### 3.1. Admin

- Quản lý tài khoản.
- Quản lý khách hàng.
- Quản lý nhân viên.
- Quản lý dịch vụ và bảng giá.
- Quản lý toàn bộ đơn hàng.
- Quản lý lịch nhận và trả đồ.
- Phân công nhân viên.
- Quản lý thanh toán.
- Đối soát doanh thu.
- Xem báo cáo thống kê.

### 3.2. Nhân viên

- Xem công việc được phân công.
- Xác nhận nhận đồ.
- Cập nhật tiến độ giặt ủi.
- Xác nhận giao trả đồ.
- Xem lịch làm việc.

### 3.3. Khách hàng

- Đăng ký và đăng nhập.
- Xem danh sách dịch vụ.
- Tìm kiếm dịch vụ.
- Đặt lịch giặt ủi.
- Chọn thời gian nhận đồ.
- Chỉnh sửa hoặc hủy đơn đang chờ.
- Theo dõi tiến độ đơn hàng.
- Xác nhận đã nhận đồ.
- Xem thông tin thanh toán.
- Đánh giá dịch vụ.
- Cập nhật hồ sơ cá nhân.

## 4. Luồng hoạt động hệ thống

1. Khách hàng đăng nhập ứng dụng Android.
2. Khách hàng lựa chọn dịch vụ.
3. Khách hàng nhập số lượng, địa chỉ và lịch nhận đồ.
4. Backend kiểm tra dữ liệu và tính tổng tiền.
5. Đơn hàng được lưu vào MongoDB.
6. Admin tiếp nhận đơn hàng trên Website.
7. Admin xác nhận và phân công nhân viên.
8. Nhân viên nhận đồ và cập nhật trạng thái.
9. Nhân viên thực hiện giặt, sấy, ủi và đóng gói.
10. Nhân viên giao trả đồ.
11. Khách hàng xác nhận đã nhận đồ.
12. Hệ thống ghi nhận thanh toán giả lập.
13. Admin thực hiện đối soát.
14. Khách hàng đánh giá dịch vụ.

### Trạng thái đơn hàng

- pending: Chờ xác nhận.
- confirmed: Đã xác nhận.
- picked_up: Đã nhận đồ.
- washing: Đang giặt.
- drying: Đang sấy.
- ironing: Đang ủi.
- ready: Đã đóng gói.
- delivering: Đang giao trả.
- delivered: Đã giao đồ.
- completed: Hoàn thành.
- cancelled: Đã hủy.

Các trạng thái phải được kiểm tra tại backend.
Khách hàng chỉ được sửa hoặc hủy đơn đang chờ.
Chỉ khách sở hữu đơn được xác nhận nhận đồ.

## 5. Chức năng Website

1. Đăng nhập.
2. Dashboard tổng quan.
3. Quản lý dịch vụ và bảng giá.
4. Quản lý đơn hàng.
5. Chi tiết đơn hàng.
6. Quản lý lịch nhận trả đồ.
7. Quản lý nhân viên.
8. Phân công công việc.
9. Quản lý khách hàng.
10. Thanh toán và đối soát.
11. Báo cáo doanh thu.
12. Hồ sơ cá nhân.

Website hỗ trợ responsive, tìm kiếm, lọc,
phân trang và biểu đồ thống kê.

## 6. Chức năng Android

1. Màn hình đăng nhập.
2. Màn hình đăng ký.
3. Màn hình trang chủ.
4. Màn hình danh sách dịch vụ.
5. Màn hình chi tiết dịch vụ.
6. Màn hình đặt lịch.
7. Màn hình đơn hàng của tôi.
8. Màn hình theo dõi đơn hàng.
9. Màn hình xác nhận và đánh giá.
10. Màn hình hồ sơ cá nhân.

### Tính năng thiết bị

- SecureStore lưu token đăng nhập.
- AsyncStorage lưu tùy chọn giao diện.
- Thông báo cục bộ nhắc lịch nhận trả đồ.

### Xử lý trạng thái

- Loading.
- Dữ liệu rỗng.
- Lỗi kết nối mạng.
- Thao tác thành công.
- Thao tác thất bại.
- Phiên đăng nhập hết hạn.

## 7. Thiết kế cơ sở dữ liệu

Tên database: cyberwash2077

### 7.1. users

- _id: ObjectId
- fullname: String
- email: String, unique
- password: String, hashed
- phone: String
- address: String
- role: admin, staff, customer
- active: Boolean
- createdAt: Date
- updatedAt: Date

### 7.2. services

- _id: ObjectId
- name: String
- description: String
- category: String
- price: Number
- unit: String
- image: String
- active: Boolean
- createdAt: Date
- updatedAt: Date

### 7.3. orders

- _id: ObjectId
- orderCode: String, unique
- customerId: ObjectId, ref users
- items: Array
  - serviceId: ObjectId, ref services
  - serviceName: String
  - quantity: Number
  - price: Number
  - subtotal: Number
- totalAmount: Number
- address: String
- phone: String
- note: String
- status: String
- statusHistory: Array
  - status: String
  - updatedBy: ObjectId
  - updatedAt: Date
- createdAt: Date
- updatedAt: Date

### 7.4. schedules

- _id: ObjectId
- orderId: ObjectId, ref orders
- type: pickup, delivery
- scheduledAt: Date
- completedAt: Date
- status: pending, confirmed, completed, cancelled
- note: String
- createdAt: Date

### 7.5. assignments

- _id: ObjectId
- orderId: ObjectId, ref orders
- staffId: ObjectId, ref users
- assignedBy: ObjectId, ref users
- taskType: pickup, processing, delivery
- assignedAt: Date
- status: assigned, processing, completed, cancelled
- note: String

### 7.6. payments

- _id: ObjectId
- orderId: ObjectId, ref orders, unique
- customerId: ObjectId, ref users
- amount: Number
- method: cash, transfer_simulated
- status: unpaid, paid, refunded
- paidAt: Date
- reconciled: Boolean
- reconciledBy: ObjectId, ref users
- reconciledAt: Date

### 7.7. reviews

- _id: ObjectId
- orderId: ObjectId, ref orders, unique
- customerId: ObjectId, ref users
- rating: Number, min 1, max 5
- comment: String
- createdAt: Date
- updatedAt: Date

## 8. Quan hệ cơ sở dữ liệu

- users 1 - N orders.
- services 1 - N order items.
- orders 1 - N schedules.
- orders 1 - N assignments.
- users 1 - N assignments.
- orders 1 - 0..1 payments.
- orders 1 - 0..1 reviews.

Tổng cộng: 7 collection.
Trong đó có 6 collection nghiệp vụ,
không tính collection tài khoản.

## 9. Thiết kế REST API

### Authentication và Profile

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | /api/auth/register | Đăng ký |
| POST | /api/auth/login | Đăng nhập |
| GET | /api/profile | Xem hồ sơ |
| PUT | /api/profile | Cập nhật hồ sơ |
| PUT | /api/profile/password | Đổi mật khẩu |

### Services

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/services | Danh sách dịch vụ |
| GET | /api/services/:id | Chi tiết dịch vụ |
| POST | /api/services | Thêm dịch vụ |
| PUT | /api/services/:id | Sửa dịch vụ |
| DELETE | /api/services/:id | Ngừng cung cấp dịch vụ |

### Orders

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/orders | Danh sách đơn |
| GET | /api/orders/my | Đơn hàng cá nhân |
| GET | /api/orders/:id | Chi tiết đơn |
| POST | /api/orders | Tạo đơn hàng |
| PUT | /api/orders/:id | Cập nhật đơn |
| DELETE | /api/orders/:id | Hủy đơn |
| PUT | /api/orders/:id/status | Cập nhật tiến độ |
| PUT | /api/orders/:id/confirm | Xác nhận đơn |
| PUT | /api/orders/:id/received | Xác nhận nhận đồ |

### Schedules

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/schedules | Danh sách lịch |
| GET | /api/schedules/:id | Chi tiết lịch |
| POST | /api/schedules | Tạo lịch |
| PUT | /api/schedules/:id | Cập nhật lịch |
| DELETE | /api/schedules/:id | Hủy lịch |

### Assignments

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/assignments | Danh sách phân công |
| GET | /api/assignments/my | Công việc cá nhân |
| GET | /api/assignments/:id | Chi tiết công việc |
| POST | /api/assignments | Phân công |
| PUT | /api/assignments/:id | Cập nhật phân công |
| DELETE | /api/assignments/:id | Hủy phân công |

### Users

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/users | Danh sách tài khoản |
| GET | /api/users/:id | Chi tiết tài khoản |
| POST | /api/users | Tạo nhân viên |
| PUT | /api/users/:id | Cập nhật tài khoản |
| DELETE | /api/users/:id | Vô hiệu hóa tài khoản |

### Payments

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/payments | Danh sách thanh toán |
| GET | /api/payments/:id | Chi tiết thanh toán |
| POST | /api/payments | Ghi nhận thanh toán |
| PUT | /api/payments/:id/status | Cập nhật thanh toán |
| PUT | /api/payments/:id/reconcile | Đối soát |

### Reviews

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/reviews | Danh sách đánh giá |
| POST | /api/reviews | Thêm đánh giá |
| PUT | /api/reviews/:id | Sửa đánh giá |
| DELETE | /api/reviews/:id | Xóa đánh giá |

### Dashboard

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/dashboard | Thống kê tổng quan |
| GET | /api/dashboard/revenue | Thống kê doanh thu |
| GET | /api/dashboard/services | Thống kê dịch vụ |
| GET | /api/reports/export | Xuất báo cáo CSV |
| GET | /api/health | Kiểm tra server |

Tổng số API dự kiến: 49 (danh mục thiết kế, chưa đối chiếu toàn bộ routes).

## 10. API Contract

### Request đăng nhập

POST /api/auth/login

JSON:

{
  "email": "customer@example.com",
  "password": "Demo123456"
}

### Response thành công

{
  "success": true,
  "message": "Đăng nhập thành công",
  "token": "JWT_TOKEN",
  "user": {
    "fullname": "Khách hàng Demo",
    "role": "customer"
  }
}

### Request tạo đơn

POST /api/orders

Authorization: Bearer JWT_TOKEN

{
  "items": [
    {
      "serviceId": "SERVICE_ID",
      "quantity": 3
    }
  ],
  "address": "Địa chỉ giả lập",
  "phone": "0900000000",
  "pickupAt": "2026-12-20T08:00:00+07:00",
  "note": "Giặt riêng quần áo màu"
}

Backend tự lấy đơn giá từ database
và tính tổng tiền, không tin giá từ client.

### HTTP Status Code

- 200: Thành công.
- 201: Tạo dữ liệu thành công.
- 400: Dữ liệu không hợp lệ.
- 401: Chưa xác thực.
- 403: Không có quyền truy cập.
- 404: Không tìm thấy dữ liệu.
- 409: Dữ liệu hoặc trạng thái bị xung đột.
- 500: Lỗi máy chủ.

### Tìm kiếm và lọc

GET /api/services?search=giat
GET /api/orders?status=pending
GET /api/orders?search=CW2077
GET /api/orders?page=1&limit=10

### Phân quyền API

- Register, Login, Health: Public.
- Đọc dịch vụ: Người dùng đã đăng nhập.
- Quản lý dịch vụ và tài khoản: Admin.
- Quản lý phân công: Admin.
- Cập nhật công việc: Nhân viên được phân công.
- Tạo đơn: Customer.
- Sửa, hủy đơn: Chủ sở hữu hoặc Admin,
  theo trạng thái nghiệp vụ.
- Xác nhận nhận đồ: Chủ sở hữu đơn.
- Đối soát và thống kê: Admin.
- Đánh giá: Khách đã hoàn thành đơn tương ứng.

API Contract chi tiết sẽ được cập nhật theo
các endpoint thực tế trong quá trình lập trình.

## 11. Kiến trúc hệ thống

Website (HTML, CSS, JavaScript, EJS)
                  |
                  v
          REST API Express
                  ^
                  |
Android (React Native, Expo)
                  |
                  v
             Backend MVC
                  |
                  v
               MongoDB

Website và Android sử dụng chung backend.
Android không kết nối trực tiếp MongoDB.

### Backend

- NodeJS.
- Express.
- Mongoose.
- MongoDB Atlas.
- JWT.
- bcrypt.
- EJS.
- dotenv.
- CORS.
- Helmet.

### Mobile

- React Native.
- Expo.
- React Navigation.
- Axios.
- Expo SecureStore.
- AsyncStorage.
- Expo Notifications.

## 12. Thiết kế giao diện

Phong cách: CYBERPUNK 2077.

### Bảng màu

- Background: #090E1A
- Surface: #111827
- Cyan Neon: #00F5FF
- Electric Purple: #A855F7
- Cyber Yellow: #FCEE09
- Success: #22C55E
- Error: #EF4444
- Text: #F8FAFC

### Website

- Sidebar quản trị.
- Header thông tin tài khoản.
- Dashboard dạng card.
- Biểu đồ doanh thu.
- Bảng quản lý dữ liệu.
- Thanh tìm kiếm.
- Bộ lọc trạng thái.
- Hiệu ứng neon.
- Responsive trên nhiều kích thước màn hình.

### Android

- Bottom Tab Navigation.
- Stack Navigation.
- ServiceCard.
- OrderCard.
- StatusBadge.
- ProgressTimeline.
- LoadingView.
- EmptyState.
- ErrorView.
- Giao diện nền tối và hiệu ứng neon.

## 13. Bảo mật hệ thống

- Băm mật khẩu bằng bcrypt.
- Xác thực bằng JWT.
- Phân quyền bằng middleware.
- Kiểm tra chủ sở hữu dữ liệu.
- Validate dữ liệu đầu vào.
- Kiểm tra ObjectId.
- Không trả mật khẩu trong API response.
- Giới hạn số lần đăng nhập.
- Kiểm tra trạng thái nghiệp vụ.
- Không ghi nhận thanh toán trùng.
- Không đưa file .env lên GitHub.
- Triển khai backend qua HTTPS.

## 14. Kiểm thử tích hợp

| STT | Kịch bản | Kết quả mong đợi |
|---|---|---|
| 1 | Đăng nhập Web và Android | Cùng tài khoản |
| 2 | Thêm dữ liệu trên Web | Android nhận dữ liệu mới |
| 3 | Sửa đơn trên Android | Web nhận dữ liệu mới |
| 4 | Hủy đơn trên Android | Web cập nhật trạng thái |
| 5 | Gửi dữ liệu sai | API trả lỗi phù hợp |
| 6 | Truy cập đơn người khác | Backend từ chối |
| 7 | Ngắt mạng Android | Hiển thị lỗi mạng |
| 8 | Phân công nhân viên | Nhân viên nhận công việc |
| 9 | Cập nhật tiến độ | Khách theo dõi được |
| 10 | Xác nhận nhận đồ | Đơn được hoàn thành |
| 11 | Thanh toán trùng | Backend từ chối |
| 12 | Đối soát thanh toán | Doanh thu được cập nhật |

Đây là danh sách kịch bản dự kiến; kết quả thực tế được ghi tại mục 18 và 24.

## 15. Chức năng nâng cao

- Biểu đồ doanh thu.
- Xuất báo cáo CSV.
- Tìm kiếm và phân trang.
- Thông báo nhắc lịch.
- Nhật ký trạng thái đơn hàng.
- Đánh giá dịch vụ.
- Thống kê dịch vụ phổ biến.
- Thanh toán giả lập.
- Chế độ sáng và tối.

## 16. Kế hoạch thực hiện

1. Phân tích yêu cầu.
2. Thiết kế hệ thống.
3. Khởi tạo Backend.
4. Kết nối MongoDB Atlas.
5. Xây dựng Models.
6. Xây dựng Authentication.
7. Xây dựng REST API.
8. Kiểm thử Postman.
9. Xây dựng Website.
10. Xây dựng Android.
11. Tích hợp REST API.
12. Kiểm thử bảo mật.
13. Deploy Render.
14. Build APK bằng EAS.
15. Kiểm thử trên Android.
16. Hoàn thiện README.md và DOC.md.
17. Đưa mã nguồn lên GitHub.
18. Quay video demo và bảo vệ dự án.

## 17. Sản phẩm nộp bài

- Repository GitHub: FinalExam.
- Thư mục backend.
- Thư mục mobile.
- README.md.
- DOC.md.
- Postman Collection.
- Hình ảnh minh chứng.
- Link Website HTTPS.
- Link REST API.
- File APK hoặc link tải APK.
- Tài khoản trình diễn.
- Video demo.

Các đường dẫn và kết quả kiểm thử sẽ được
bổ sung sau khi triển khai thực tế.


## 18. Nhật ký điều chỉnh và kiểm thử hệ thống

### 18.1. Các vấn đề đã khắc phục

| STT | Vấn đề | Giải pháp | Kết quả |
|---|---|---|---|
| 1 | PowerShell chặn npm.ps1 | Sử dụng npm.cmd hoặc node server.js | PASS |
| 2 | MongoDB Atlas từ chối kết nối | Cấp quyền cho địa chỉ IP hiện tại | PASS |
| 3 | Expo CLI chưa đăng nhập | Đăng nhập cùng tài khoản Expo Go | PASS |
| 4 | Mobile sử dụng địa chỉ API cũ | Cập nhật địa chỉ IPv4 hiện tại | PASS |
| 5 | Backend hiển thị IP cố định | Đối chiếu IPv4 hiện tại bằng ipconfig | Đã xác nhận kết nối từ iPhone |

### 18.2. Kết quả kiểm thử thực tế

| Mã test | Nội dung | Kết quả |
|---|---|---|
| TC01 | Khởi động Backend NodeJS | PASS |
| TC02 | Kết nối MongoDB Atlas | PASS |
| TC03 | Truy cập Website quản trị | PASS |
| TC04 | Hiển thị Dashboard | PASS |
| TC05 | Truy cập /api trên iPhone | PASS |
| TC06 | Khởi động ứng dụng Expo Go | PASS |
| TC07 | Truy cập trang chủ khách hàng | PASS |
| TC08 | Trang chủ hiển thị 12 dịch vụ | PASS |
| TC09 | Đặt đơn từ Mobile và kiểm tra trên Web | Cần ghi nhận kết quả |
| TC10 | Kiểm thử phân quyền | Cần kiểm thử |
| TC11 | Kiểm thử dữ liệu không hợp lệ | Cần kiểm thử |
| TC12 | Kiểm thử khi mất mạng | Cần kiểm thử |
| TC13 | Kiểm thử Backend HTTPS | Chưa triển khai |
| TC14 | Cài đặt APK trên Android | Chưa xác nhận |

### 18.3. Môi trường kiểm thử

- Máy tính: Windows.
- Công cụ phát triển: Visual Studio Code.
- Backend: NodeJS và Express.
- Cơ sở dữ liệu: MongoDB Atlas.
- Mobile: React Native và Expo.
- Thiết bị kiểm thử hiện tại: iPhone.
- Cổng Backend: 3000.
- Phiên bản ứng dụng: 1.0.0.

### 18.4. Kết quả đạt được

Website và ứng dụng Mobile đã kết nối với Backend.
Ứng dụng Mobile hiển thị thông tin khách hàng,
12 dịch vụ giặt ủi và dữ liệu đơn hàng.

Hệ thống sử dụng chung cơ sở dữ liệu MongoDB Atlas.

Các kết quả kiểm thử HTTPS, APK Android và bảo mật
sẽ được cập nhật sau khi nghiệm thu thực tế.


## 19. Thiết kế luồng nghiệp vụ chi tiết

### 19.1. Luồng đăng nhập

1. Người dùng nhập email và mật khẩu.
2. Website hoặc Mobile gửi yêu cầu đến REST API.
3. Backend kiểm tra thông tin tài khoản trong MongoDB.
4. Kiểm tra mật khẩu đã được mã hóa.
5. Nếu thông tin hợp lệ, hệ thống xác thực người dùng.
6. Xác định vai trò Admin, Nhân viên hoặc Khách hàng.
7. Hiển thị giao diện tương ứng với quyền truy cập.
8. Nếu thông tin không hợp lệ, hiển thị thông báo lỗi.

### 19.2. Luồng đặt dịch vụ giặt ủi

1. Khách hàng đăng nhập ứng dụng Mobile.
2. Xem danh sách dịch vụ giặt ủi.
3. Lựa chọn dịch vụ phù hợp.
4. Thêm dịch vụ vào giỏ hàng.
5. Điều chỉnh số lượng dịch vụ.
6. Kiểm tra tổng chi phí.
7. Nhập địa chỉ và thời gian nhận đồ.
8. Xác nhận đặt đơn.
9. Backend kiểm tra dữ liệu đầu vào.
10. Lưu đơn hàng vào MongoDB.
11. Website quản trị hiển thị đơn hàng mới.
12. Khách hàng theo dõi trạng thái đơn hàng.

### 19.3. Luồng xử lý đơn hàng

Khách hàng đặt đơn
        |
        v
Chờ xác nhận
        |
        v
Quản trị viên xác nhận
        |
        v
Phân công nhân viên
        |
        v
Nhận đồ từ khách hàng
        |
        v
Tiến hành giặt ủi
        |
        v
Hoàn thành dịch vụ
        |
        v
Giao trả đồ
        |
        v
Thanh toán và đánh giá

Đây là luồng nghiệp vụ thiết kế. Các trạng thái cụ thể
được đối chiếu với mã nguồn và kết quả kiểm thử thực tế.

### 19.4. Luồng quản lý dịch vụ

| Thành phần | Nội dung |
|---|---|
| Người thực hiện | Quản trị viên |
| Dữ liệu đầu vào | Tên dịch vụ, giá, mô tả, danh mục |
| Xử lý | Kiểm tra dữ liệu, thêm, sửa, xóa, tìm kiếm |
| Lưu trữ | MongoDB Atlas |
| Kết quả | Danh sách dịch vụ được cập nhật |
| Đồng bộ | Website và Mobile sử dụng chung dữ liệu |

### 19.5. Luồng quản lý nhân viên

- Quản trị viên quản lý thông tin nhân viên.
- Kiểm tra tính hợp lệ của dữ liệu.
- Phân công nhân viên phụ trách đơn hàng.
- Nhân viên tiếp nhận công việc.
- Cập nhật tiến độ xử lý.
- Quản trị viên theo dõi kết quả công việc.

### 19.6. Luồng thanh toán và đối soát

- Hệ thống xác định tổng chi phí đơn hàng.
- Ghi nhận thông tin và trạng thái thanh toán.
- Quản trị viên kiểm tra các khoản thanh toán.
- Tổng hợp doanh thu theo dữ liệu đơn hàng.
- Hiển thị kết quả thống kê trên Website.

Phạm vi dự án sử dụng nghiệp vụ thanh toán giả lập,
không yêu cầu giao dịch ngân hàng thực tế.

### 19.7. Luồng đồng bộ dữ liệu hai chiều

WEBSITE QUẢN TRỊ
        |
        | HTTP / REST API
        v
NODEJS + EXPRESS
        |
        v
MONGODB ATLAS
        ^
        |
NODEJS + EXPRESS
        ^
        | HTTP / REST API
        |
REACT NATIVE MOBILE

Trường hợp 1: Website cập nhật dữ liệu

- Quản trị viên thêm hoặc sửa dịch vụ.
- Backend lưu thông tin vào MongoDB.
- Mobile tải lại danh sách dịch vụ.
- Khách hàng nhận được dữ liệu mới.

Trường hợp 2: Mobile cập nhật dữ liệu

- Khách hàng tạo đơn giặt ủi trên Mobile.
- Backend tiếp nhận và kiểm tra yêu cầu.
- Đơn hàng được lưu vào MongoDB.
- Website quản trị tải và hiển thị đơn hàng mới.

### 19.8. Quy tắc nghiệp vụ

- Email tài khoản không được trùng lặp.
- Giá dịch vụ phải lớn hơn 0.
- Số lượng dịch vụ phải hợp lệ.
- Không cho phép đặt đơn với giỏ hàng trống.
- Khách hàng chỉ được truy cập dữ liệu thuộc quyền của mình.
- Nhân viên chỉ thực hiện chức năng được cấp quyền.
- Quản trị viên chịu trách nhiệm quản lý hệ thống.
- Backend phải kiểm tra dữ liệu trước khi lưu.
- Không lưu mật khẩu dưới dạng văn bản thuần.
- Không công khai JWT_SECRET hoặc MONGODB_URI.
- Không đưa file .env lên GitHub.

### 19.9. Kết luận

CYBER WASH 2077 được thiết kế nhằm số hóa quy trình
quản lý dịch vụ giặt ủi, từ tiếp nhận đơn hàng,
phân công nhân viên đến giao trả đồ và thanh toán.

Website và Mobile sử dụng chung Backend REST API
và cơ sở dữ liệu MongoDB Atlas.


## 20. Thiết kế cơ sở dữ liệu chi tiết

### 20.1. Thông tin cơ sở dữ liệu

- Tên hệ thống: CYBER WASH 2077.
- Tên Database: cyberwash2077.
- Hệ quản trị cơ sở dữ liệu: MongoDB Atlas.
- Thư viện kết nối: Mongoose.
- Kiến trúc: NoSQL Document Database.
- Sinh viên thực hiện: Võ Thanh Hoài.
- MSSV: CDCNTT18A14.
- Chủ đề 05: Laundry - Quản lý giặt ủi.

### 20.2. Danh sách các Model

| STT | Model | Chức năng |
|---|---|---|
| 1 | User.js | Quản lý tài khoản người dùng |
| 2 | Service.js | Quản lý dịch vụ giặt ủi |
| 3 | Order.js | Quản lý đơn giặt |
| 4 | Schedule.js | Quản lý lịch nhận và trả đồ |
| 5 | Assignment.js | Quản lý phân công nhân viên |
| 6 | Payment.js | Quản lý thanh toán |
| 7 | Review.js | Quản lý đánh giá dịch vụ |

### 20.3. Từ điển dữ liệu thống nhất

Sử dụng danh sách trường thiết kế tại mục 7 làm quy ước chung.

| Collection | Khóa và trường nghiệp vụ chính | Ràng buộc dự kiến |
|---|---|---|
| users | fullname, email, password, role, active | Email duy nhất |
| services | name, category, price, unit, active | Giá hợp lệ |
| orders | orderCode, customerId, items, totalAmount, statusHistory | Mã đơn duy nhất, số lượng dương |
| schedules | orderId, type, scheduledAt, status | Lịch thuộc đơn hợp lệ |
| assignments | orderId, staffId, assignedBy, taskType, status | Nhân viên hợp lệ |
| payments | orderId, customerId, amount, method, status, reconciled | Một bản ghi thanh toán cho mỗi đơn |
| reviews | orderId, customerId, rating, comment | Một đánh giá mỗi đơn, điểm 1–5 |

Tên trường là thiết kế dự kiến, cần đối chiếu Schema thực tế.

### 20.10. Sơ đồ quan hệ dữ liệu ERD

```mermaid
erDiagram
    USER ||--o{ ORDER : "Dat don"
    USER ||--o{ ASSIGNMENT : "Phu trach"
    USER ||--o{ REVIEW : "Danh gia"
    ORDER }o--o{ SERVICE : "Su dung"
    ORDER ||--o{ SCHEDULE : "Co lich"
    ORDER ||--o{ ASSIGNMENT : "Phan cong"
    ORDER ||--o| PAYMENT : "Thanh toan"
    ORDER ||--o| REVIEW : "Nhan danh gia"
```

### 20.11. Giải thích quan hệ dữ liệu

- Một khách hàng có thể tạo nhiều đơn hàng.
- Một đơn hàng có thể chứa nhiều dịch vụ.
- Một dịch vụ có thể xuất hiện trong nhiều đơn hàng.
- Một đơn hàng có thể có lịch nhận và trả đồ.
- Một nhân viên có thể phụ trách nhiều công việc.
- Một đơn hàng có thể có thông tin thanh toán.
- Khách hàng có thể đánh giá dịch vụ đã sử dụng.

MongoDB sử dụng ObjectId để tham chiếu dữ liệu
giữa các document khi cần thiết.

### 20.12. Quy tắc toàn vẹn dữ liệu

- Email người dùng phải duy nhất.
- Các trường bắt buộc không được bỏ trống.
- Đơn giá dịch vụ phải hợp lệ.
- Số lượng dịch vụ phải lớn hơn 0.
- Tổng tiền không được âm.
- Điểm đánh giá nằm trong khoảng từ 1 đến 5.
- Đơn hàng phải thuộc về khách hàng hợp lệ.
- Dữ liệu tham chiếu phải được kiểm tra.
- Không cho phép truy cập trái quyền.
- Không lưu mật khẩu dưới dạng văn bản thuần.

### 20.13. Khởi tạo dữ liệu mẫu

Các tập tin khởi tạo dữ liệu theo thiết kế (cần xác nhận tên thực tế):

- backend/seeds/seedUsers.js
- backend/seeds/seedServices.js

Mục đích:

- Tạo tài khoản phục vụ kiểm thử.
- Tạo danh sách dịch vụ mẫu.
- Hỗ trợ kiểm thử Website và Mobile.
- Hỗ trợ giảng viên trải nghiệm hệ thống.

### 20.14. Bảo mật cơ sở dữ liệu

- Sử dụng MongoDB Atlas.
- Cấu hình IP Access List.
- Sử dụng biến môi trường để kết nối.
- Không công khai chuỗi kết nối MongoDB.
- Không đưa file .env lên GitHub.
- Sử dụng tài khoản cơ sở dữ liệu có quyền phù hợp.
- Kiểm tra dữ liệu tại Backend trước khi lưu.
- Không trả về mật khẩu trong dữ liệu API.

### 20.15. Kết quả kết nối thực tế

Backend đã kết nối thành công với MongoDB Atlas.

Thông tin ghi nhận:

- Database: cyberwash2077.
- Backend: CYBER WASH 2077 ONLINE.
- API kiểm tra tại /api: success = true.
- Database status: Connected.
- Website quản trị hoạt động tại localhost.
- Mobile đã truy cập được dữ liệu từ Backend.
- Mobile hiển thị 12 dịch vụ và 1 đơn hàng
  tại thời điểm kiểm thử.

### 20.16. Ghi chú đối chiếu mã nguồn

Các bảng trường dữ liệu và sơ đồ ERD ở trên
mô tả thiết kế nghiệp vụ của hệ thống.

Tên trường, kiểu dữ liệu, giá trị trạng thái
và quan hệ thực tế cần được đối chiếu với
các Mongoose Schema trong thư mục backend/models
trước khi nghiệm thu chính thức.

### 20.17. Kết luận

Cơ sở dữ liệu CYBER WASH 2077 được tổ chức
theo các nhóm nghiệp vụ quản lý giặt ủi.

Việc sử dụng chung MongoDB Atlas giúp Website
và ứng dụng Mobile khai thác dữ liệu tập trung,
hỗ trợ quản lý dịch vụ, đơn hàng, nhân viên,
lịch nhận trả, thanh toán và đánh giá.


## 21. API Contract chi tiết

### 21.1. Quy ước kết nối

- Local: `http://localhost:3000/api`.
- Mobile trong lần kiểm thử: `http://192.168.31.132:3000/api`.
- Khi đổi mạng, kiểm tra IPv4 bằng `ipconfig` và cập nhật API_URL trong `mobile/services/api.js`.
- Khi triển khai, sử dụng URL HTTPS của backend thay cho IP nội bộ.
- Content-Type: application/json.
- Authorization: Bearer <token> đối với API yêu cầu xác thực.
- Mobile sử dụng fetch, SecureStore và thời gian chờ 15 giây theo mã api.js đã cung cấp.

### 21.2. API đã quan sát thực tế

| Method | Endpoint | Kết quả |
|---|---|---|
| GET | /api | success=true, database=Connected |
| POST | /api/auth/login | Mobile đã vào trang chủ sau khi sửa kết nối; chưa lưu response HTTP riêng |

### 21.3. Hợp đồng nghiệp vụ dự kiến

Danh mục endpoint tại mục 9 là thiết kế. Bảng dưới đây mô tả dữ liệu cần kiểm tra khi đối chiếu với routes và controllers.

| Nghiệp vụ | Dữ liệu gửi dự kiến | Điều kiện | Kết quả mong đợi |
|---|---|---|---|
| Đăng ký | fullname, email, password | Email hợp lệ, không trùng | Tạo khách hàng |
| Đăng nhập | email, password | Tài khoản hợp lệ | Token và thông tin người dùng |
| Thêm dịch vụ | name, price, category, unit | Admin, giá dương | Dịch vụ mới |
| Sửa dịch vụ | id, trường cần sửa | Admin | Dữ liệu cập nhật |
| Tạo đơn | items, address, phone, pickupAt | Khách hàng, giỏ không rỗng | Đơn mới, tổng tiền do server tính |
| Sửa hoặc hủy đơn | id, dữ liệu thay đổi | Chủ đơn, trạng thái cho phép | Đơn cập nhật |
| Phân công | orderId, staffId, taskType | Admin | Công việc mới |
| Cập nhật tiến độ | id, status | Có quyền, chuyển trạng thái hợp lệ | Lịch sử trạng thái |
| Thanh toán | orderId, method | Đơn hợp lệ | Ghi nhận thanh toán giả lập |
| Đối soát | id | Admin | Ghi nhận đối soát |
| Đánh giá | orderId, rating, comment | Chủ đơn đã hoàn thành | Đánh giá hợp lệ |

### 21.4. Ví dụ phản hồi lỗi dự kiến

```json
{
  "success": false,
  "message": "Dữ liệu không hợp lệ"
}
```

Các mã HTTP và cấu trúc phản hồi cần kiểm tra bằng Postman; không coi ví dụ thiết kế là kết quả chạy thật.

## 22. Wireframe và điều hướng

### 22.1. Website quản trị

```mermaid
flowchart TD
    A[Đăng nhập] --> B[Dashboard]
    B --> C[Quản lý dịch vụ]
    B --> D[Quản lý đơn giặt]
    B --> E[Lịch nhận trả đồ]
    B --> F[Nhân viên và khách hàng]
    B --> G[Phân công công việc]
    B --> H[Thanh toán và đối soát]
    B --> I[Đánh giá và thống kê]
```

Bố cục: sidebar bên trái, header và nội dung chính bên phải. Dashboard sử dụng thẻ thống kê, nền tối, màu cyan, tím và vàng neon.

### 22.2. Mobile khách hàng

```mermaid
flowchart TD
    A[Đăng nhập hoặc đăng ký] --> B[Trang chủ]
    B --> C[Dịch vụ]
    C --> D[Chi tiết dịch vụ]
    D --> E[Giỏ hàng]
    E --> F[Đặt lịch và xác nhận]
    F --> G[Đơn giặt]
    G --> H[Theo dõi và đánh giá]
    B --> I[Hồ sơ]
```

Thanh điều hướng đã quan sát gồm Trang chủ, Dịch vụ, Giỏ hàng, Đơn giặt và Hồ sơ. Các màn hình con trong sơ đồ là thiết kế nghiệp vụ.

### 22.3. Trạng thái giao diện

- Đang tải: thông báo hoặc chỉ báo tiến trình.
- Dữ liệu rỗng: hướng dẫn thao tác tiếp theo.
- Lỗi mạng: thông báo và cho phép thử lại.
- Thành công: cập nhật danh sách và thông báo kết quả.
- Hết phiên: yêu cầu đăng nhập lại.

## 23. Bảo mật và phân quyền chi tiết

### 23.1. Ma trận quyền thiết kế

| Chức năng | Admin | Nhân viên | Khách hàng |
|---|---|---|---|
| Quản lý dịch vụ | Có | Xem | Xem |
| Quản lý tài khoản | Có | Hồ sơ cá nhân | Hồ sơ cá nhân |
| Xem đơn | Tất cả | Đơn được giao | Đơn của mình |
| Tạo đơn | Theo nghiệp vụ | Không | Có |
| Sửa/hủy đơn | Theo trạng thái | Không | Đơn của mình đang chờ |
| Phân công | Có | Không | Không |
| Cập nhật tiến độ | Có | Công việc được giao | Xác nhận nhận đồ của mình |
| Đối soát, báo cáo | Có | Không | Không |
| Đánh giá | Quản lý | Không | Đơn đủ điều kiện |

### 23.2. Yêu cầu bảo mật

- Kiểm tra token, vai trò và chủ sở hữu tại backend, không chỉ ẩn nút trên giao diện.
- Băm mật khẩu; không trả mật khẩu trong response.
- Kiểm tra ObjectId, kiểu dữ liệu, giá và số lượng.
- Không tin tổng tiền do client gửi.
- Ngăn cập nhật trạng thái sai thứ tự và thanh toán trùng.
- Lưu token bằng SecureStore trên mobile.
- Không commit .env, token, mật khẩu hoặc chuỗi kết nối MongoDB.
- Giới hạn IP truy cập Atlas theo môi trường triển khai.
- Sử dụng HTTPS khi đưa ứng dụng lên hosting.

### 23.3. Kiểm thử bảo mật cần thực hiện

| Mã | Thao tác | Mong đợi | Trạng thái |
|---|---|---|---|
| S01 | Gọi API riêng tư không token | 401 | Chưa xác nhận |
| S02 | Khách gọi API quản trị | 403 | Chưa xác nhận |
| S03 | Khách truy cập đơn người khác | 403 hoặc 404 | Chưa xác nhận |
| S04 | Nhập số lượng âm | 400 | Chưa xác nhận |
| S05 | Đăng ký email trùng | Từ chối | Chưa xác nhận |
| S06 | Thanh toán trùng | Từ chối | Chưa xác nhận |

## 24. Nghiệm thu, triển khai và bàn giao

### 24.1. Hướng dẫn chạy local

Mở terminal thứ nhất trong thư mục FinalExam:

```powershell
cd backend
npm.cmd install
node server.js
```

Giữ backend hoạt động. Cấu hình .env riêng theo .env.example nếu có; sử dụng thông tin MongoDB Atlas của dự án và cấp quyền IP phù hợp.

Mở terminal thứ hai tại FinalExam:

```powershell
cd mobile
npm.cmd install
npx.cmd expo start -c
```

Máy tính và điện thoại dùng cùng mạng Wi-Fi. Kiểm tra API_URL trong mobile/services/api.js. Đăng nhập Expo CLI cùng tài khoản Expo Go nếu ứng dụng yêu cầu. Quét QR để mở ứng dụng.

### 24.2. Triển khai dự kiến

- Đưa mã nguồn lên GitHub, loại trừ .env và node_modules.
- Tạo Web Service trên Render, chọn thư mục backend.
- Build command dự kiến: `npm ci` (nếu có package-lock.json).
- Start command: `node server.js`.
- Cấu hình biến môi trường theo backend thực tế.
- Kiểm tra URL HTTPS và cập nhật API_URL trên mobile.
- Cấu hình EAS với profile Android APK, sau đó build và cài thử trên thiết bị Android.

### 24.3. Kết quả nghiệm thu hiện có

| Hạng mục | Trạng thái |
|---|---|
| Backend khởi động | Đã xác nhận |
| MongoDB Atlas kết nối | Đã xác nhận |
| Website Dashboard localhost | Đã xác nhận |
| API /api truy cập từ iPhone | Đã xác nhận |
| Expo Go mở trang chủ sau đăng nhập | Đã xác nhận |
| Trang chủ hiển thị 12 dịch vụ và 1 đơn | Đã xác nhận tại thời điểm chụp |
| Đặt đơn mới và đối chiếu Web | Người dùng báo đã thử; chưa có kết quả chi tiết |
| Toàn bộ CRUD và phân quyền | Chưa xác nhận đầy đủ |
| Postman Collection | Chưa đối chiếu nội dung |
| Hosting HTTPS | Chưa xác nhận |
| APK Android | Chưa xác nhận |
| Video demo | Chưa xác nhận |

### 24.4. Minh chứng và tài khoản trình diễn

Hình ảnh được lưu trong thư mục `screenshots/`. Khi nộp bài, sử dụng ảnh thật và tên file thực tế trong repository. Không sử dụng ảnh giả lập làm bằng chứng kiểm thử.

Tài khoản trình diễn cần cung cấp cho giảng viên theo ba vai trò Admin, Staff và Customer. Chỉ cung cấp tài khoản demo đã kiểm tra, không công khai mật khẩu cá nhân hoặc thông tin quản trị MongoDB.

### 24.5. Danh mục bàn giao

| Sản phẩm | Ghi chú |
|---|---|
| Mã nguồn backend và mobile | Repository FinalExam |
| README.md | Hướng dẫn cài đặt và chạy |
| DOC.md | Tài liệu phân tích, thiết kế và nghiệm thu này |
| Postman Collection | Đối chiếu với API thực tế |
| Hình ảnh minh chứng | Thư mục screenshots |
| URL website và REST API HTTPS | Cung cấp sau khi xác nhận triển khai |
| APK Android | Cung cấp sau khi build và kiểm thử |
| Video demo | Cung cấp sau khi quay thực tế |

### 24.6. Kịch bản bảo vệ dự án

1. Giới thiệu bài toán và ba vai trò người dùng.
2. Trình bày kiến trúc MVC, REST API và MongoDB Atlas.
3. Mở website quản trị và giới thiệu Dashboard.
4. Mở Mobile, đăng nhập và xem dịch vụ.
5. Đặt đơn thử, tải lại Website để kiểm tra đồng bộ.
6. Xác nhận, phân công và cập nhật tiến độ nếu chức năng đã triển khai.
7. Trình bày kiểm thử bảo mật, kết quả thực tế và giới hạn còn lại.

### 24.7. Kết luận

CYBER WASH 2077 hướng đến quản lý tập trung dịch vụ giặt ủi trên Website và Mobile. Kết quả đã quan sát xác nhận backend, MongoDB Atlas, Dashboard và kết nối Mobile hoạt động trong môi trường local. Các chức năng chưa có minh chứng cần tiếp tục nghiệm thu trước khi khẳng định hoàn thành toàn bộ yêu cầu.

---

**CYBER WASH 2077 – Võ Thanh Hoài – CDCNTT18A14**
