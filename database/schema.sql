-- =============================================================================
-- LOTUS SHOP (B2A2C) - Nen tang Thuong mai San pham Sen & Thien nhien
-- Business -> Ambassador -> Customer | Release v1.0 Beta (SQA/QC Edition)
-- Database Schema & Seed Data (MariaDB / MySQL Compatible)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS aura_store
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aura_store;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS gift_set_requests;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS ambassadors;
DROP TABLE IF EXISTS vouchers;
DROP TABLE IF EXISTS products;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. Products Table
-- [SQA-BUG-01] Intentionally NO CHECK (price > 0) constraint so Release v1.0 Beta
-- allows testing zero/negative price input via Admin Create Product.
-- -----------------------------------------------------------------------------
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(15, 2) NOT NULL,
    stock INT NOT NULL,
    image_url VARCHAR(1000) NOT NULL,
    description VARCHAR(1000) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. Vouchers Table
-- -----------------------------------------------------------------------------
CREATE TABLE vouchers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(15, 2) NOT NULL,
    max_discount DECIMAL(15, 2) NOT NULL,
    min_order_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    description VARCHAR(500) NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Ambassadors Table (B2A2C Partner Network: UEH Clubs, Students, Eco-KOCs)
-- -----------------------------------------------------------------------------
CREATE TABLE ambassadors (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    segment VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150) NOT NULL,
    bio VARCHAR(1000) NULL,
    avatar_url VARCHAR(1000) NULL,
    commission_rate DECIMAL(5, 2) NOT NULL,
    partner_discount_rate DECIMAL(5, 2) NOT NULL DEFAULT 5.00,
    curated_product_indexes VARCHAR(255) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. Orders Table (Includes B2A2C Ambassador Attribution & Commission)
-- -----------------------------------------------------------------------------
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL,
    customer_address VARCHAR(500) NOT NULL,
    status VARCHAR(30) NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL,
    voucher_code VARCHAR(50) NULL,
    discount_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    final_total DECIMAL(15, 2) NOT NULL,
    ambassador_code VARCHAR(50) NULL,
    ambassador_name VARCHAR(255) NULL,
    commission_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_orders_phone (customer_phone),
    INDEX idx_orders_status (status),
    INDEX idx_orders_created_at (created_at),
    INDEX idx_orders_ambassador (ambassador_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. Order Items Table
-- -----------------------------------------------------------------------------
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_category VARCHAR(100) NOT NULL,
    product_image_url VARCHAR(1000) NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    quantity INT NOT NULL,
    line_total DECIMAL(15, 2) NOT NULL,
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. Custom Lotus Gift Set Service Requests (B2A2C Service Commercialization)
-- [SQA-BUG-06B] Intentionally NO CHECK (quantity >= 5 AND budget_per_set >= 150000)
-- -----------------------------------------------------------------------------
CREATE TABLE gift_set_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_code VARCHAR(50) NOT NULL UNIQUE,
    requester_name VARCHAR(255) NOT NULL,
    requester_phone VARCHAR(30) NOT NULL,
    organization_name VARCHAR(255) NULL,
    occasion VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    budget_per_set DECIMAL(15, 2) NOT NULL,
    estimated_total DECIMAL(15, 2) NOT NULL,
    custom_engraving VARCHAR(500) NULL,
    ambassador_code VARCHAR(50) NULL,
    estimated_commission DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    notes VARCHAR(1000) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SEED DATA
-- =============================================================================

INSERT INTO vouchers (code, discount_type, discount_value, max_discount, min_order_amount, description, active) VALUES
('UEH10', 'PERCENT', 10.00, 50000.00, 200000.00, 'Ưu đãi sinh viên & cộng đồng UEH: Giảm 10% tối đa 50.000đ cho đơn từ 200.000đ', 1),
('FREESHIP', 'FIXED', 30000.00, 30000.00, 0.00, 'Miễn phí vận chuyển xanh 30.000đ cho mọi đơn hàng Sen', 1);

INSERT INTO products (id, name, category, price, stock, image_url, description) VALUES
(1, 'Trà Búp Sen Tây Hồ Thượng Hạng (Hộp Sơn Mài)', 'Trà & Dưỡng sinh', 690000.00, 18, 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80', 'Trà xanh Tân Cương ướp gạo sen bách diệp tự nhiên 7 lần, hương thanh tao sâu lắng.'),
(2, 'Trà Tâm Sen An Thần Đồng Tháp Organic', 'Trà & Dưỡng sinh', 290000.00, 35, 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80', 'Tâm sen hồng Đồng Tháp Mười sao vàng hạ thổ theo phương pháp cổ truyền, hỗ trợ giấc ngủ tự nhiên.'),
(3, 'Hạt Sen Sấy Mộc & Mật Ong Hoa Rừng', 'Trà & Dưỡng sinh', 450000.00, 3, 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80', 'Hạt sen bở sấy lạnh giữ trọn dưỡng chất kết hợp mật ong rừng nguyên bản không đường tinh luyện.'),
(4, 'Tinh Dầu Liên Hoa Thiên Nhiên Nguyên Chất 30ml', 'Chăm sóc & Hương trị liệu', 580000.00, 14, 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80', 'Chiết xuất cánh sen hồng thu hoạch sớm tinh sương, thanh lọc không gian và thư giãn tinh thần.'),
(5, 'Nến Thơm Sáp Đậu Nành Bạch Liên & Gỗ Đàn Hương', 'Chăm sóc & Hương trị liệu', 750000.00, 1, 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=800&q=80', 'Sáp đậu nành 100% tự nhiên, bấc gỗ mộc tỏa hương sen trắng dịu nhẹ hòa quyện đàn hương ấm áp.'),
(6, 'Bộ Khuếch Tán Hương Sen & Đá Thạch Anh Tự Nhiên', 'Chăm sóc & Hương trị liệu', 1890000.00, 0, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80', 'Đá thạch anh hồng khuếch tán tinh dầu liên hoa tự nhiên không dùng điện, chế tác giới hạn.'),
(7, 'Set Quà Tặng Lụa Tơ Sen Thủ Công & Trà Liên Hoa VIP', 'Thiết kế & Quà tặng Sen', 2450000.00, 9, 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80', 'Khăn choàng dệt từ sợi tơ cuống sen thủ công kèm hộp trà búp sen, quà tặng ngoại giao & đối tác.'),
(8, 'Hộp Quà Sinh Thái Tre & Gốm Men Sen Đại Sứ UEH', 'Thiết kế & Quà tặng Sen', 890000.00, 12, 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80', 'Set ly gốm men ngọc họa tiết lá sen kèm trà dưỡng sinh trong hộp tre đan thân thiện môi trường.');

INSERT INTO ambassadors (code, name, segment, phone, email, bio, avatar_url, commission_rate, partner_discount_rate, curated_product_indexes, active) VALUES
('AMB-UEHGREEN', 'CLB Môi Trường Xanh UEH', 'Đại sứ CLB Sinh viên UEH', '0905556666', 'uehgreen.club@st.ueh.edu.vn', 'Lan tỏa lối sống xanh bền vững tại giảng đường UEH; trích quỹ hoa hồng tài trợ chiến dịch Trồng Sen & Giảm Nhựa.', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=400&q=80', 12.00, 5.00, '0,2,6,7', 1),
('AMB-LOTUSLIFE', 'KOC Thảo Liên – Sống Thuần Tự Nhiên', 'KOC Hương Trị Liệu & Thiền Trà', '0918889999', 'thaolien.lotus@gmail.com', 'Review & tuyển chọn các dòng trà dưỡng sinh, nến sáp đậu nành và tinh dầu liên hoa cho góc làm việc an tĩnh.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', 15.00, 5.00, '0,1,3,4', 1),
('AMB-SENVIET', 'Trần Minh Khoa – Đại Sứ Quà Tặng Doanh Nghiệp', 'Đại sứ Kết nối Đối tác & Cựu SV', '0934445555', 'minhkhoa.b2a@lotusshop.vn', 'Tư vấn giải pháp thương mại hóa set quà tặng Sen khắc logo riêng cho hội thảo khoa, sự kiện CLB và doanh nghiệp.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', 10.00, 5.00, '0,6,7', 1);

INSERT INTO orders (id, order_code, customer_name, customer_phone, customer_address, status, subtotal, voucher_code, discount_amount, final_total, ambassador_code, ambassador_name, commission_amount, created_at, updated_at) VALUES
(1, 'ORD-1001', 'Nguyễn Minh Anh', '0901234567', '279 Nguyễn Tri Phương, P.5, Q.10, TP.HCM', 'COMPLETED', 2740000.00, 'FREESHIP', 30000.00, 2710000.00, 'AMB-UEHGREEN', 'CLB Môi Trường Xanh UEH', 328800.00, DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 'ORD-1002', 'Trần Gia Huy', '0912345678', '59C Nguyễn Đình Chiểu, Q.3, TP.HCM', 'SHIPPING', 1270000.00, 'UEH10', 50000.00, 1220000.00, 'AMB-LOTUSLIFE', 'KOC Thảo Liên – Sống Thuần Tự Nhiên', 190500.00, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 'ORD-1003', 'Phạm Quốc Bảo', '0938112233', '208 Nguyễn Hữu Cảnh, Q. Bình Thạnh, TP.HCM', 'PENDING', 1790000.00, 'FREESHIP', 30000.00, 1760000.00, 'AMB-UEHGREEN', 'CLB Môi Trường Xanh UEH', 214800.00, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(4, 'ORD-1004', 'Lê Thảo Vy', '0987654321', '1A Hoàng Diệu, Q. Phú Nhuận, TP.HCM', 'CANCELLED', 290000.00, NULL, 0.00, 290000.00, 'AMB-UEHGREEN', 'CLB Môi Trường Xanh UEH', 34800.00, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT INTO order_items (order_id, product_id, product_name, product_category, product_image_url, unit_price, quantity, line_total) VALUES
(1, 7, 'Set Quà Tặng Lụa Tơ Sen Thủ Công & Trà Liên Hoa VIP', 'Thiết kế & Quà tặng Sen', 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80', 2450000.00, 1, 2450000.00),
(1, 2, 'Trà Tâm Sen An Thần Đồng Tháp Organic', 'Trà & Dưỡng sinh', 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80', 290000.00, 1, 290000.00),
(2, 1, 'Trà Búp Sen Tây Hồ Thượng Hạng (Hộp Sơn Mài)', 'Trà & Dưỡng sinh', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80', 690000.00, 1, 690000.00),
(2, 4, 'Tinh Dầu Liên Hoa Thiên Nhiên Nguyên Chất 30ml', 'Chăm sóc & Hương trị liệu', 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80', 580000.00, 1, 580000.00),
(3, 3, 'Hạt Sen Sấy Mộc & Mật Ong Hoa Rừng', 'Trà & Dưỡng sinh', 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80', 450000.00, 2, 900000.00),
(3, 8, 'Hộp Quà Sinh Thái Tre & Gốm Men Sen Đại Sứ UEH', 'Thiết kế & Quà tặng Sen', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80', 890000.00, 1, 890000.00),
(4, 2, 'Trà Tâm Sen An Thần Đồng Tháp Organic', 'Trà & Dưỡng sinh', 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80', 290000.00, 1, 290000.00);

INSERT INTO gift_set_requests (request_code, requester_name, requester_phone, organization_name, occasion, quantity, budget_per_set, estimated_total, custom_engraving, ambassador_code, estimated_commission, status, notes, created_at) VALUES
('GIFT-2001', 'Đoàn Khoa Công nghệ & Thiết kế UEH', '0903112233', 'Khoa Công nghệ & Thiết kế - UEH', 'Quà tri ân diễn giả Hội thảo Chuyển đổi Xanh & Công nghệ Số', 30, 650000.00, 19500000.00, 'Khắc laser logo UEH CTD & thiệp giấy hạt giống hoa sen', 'AMB-UEHGREEN', 1560000.00, 'QUOTED', 'Cần giao mẫu thử trước 5 ngày tại Cơ sở B Nguyễn Tri Phương.', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('GIFT-2002', 'Công ty TNHH Giải pháp Sinh thái Eco Mekong', '0919778899', 'Eco Mekong Solutions', 'Set Quà Đối Tác Cuối Năm - Bộ Trà & Khăn Lụa Tơ Sen', 50, 1200000.00, 60000000.00, 'In ép kim thương hiệu Eco Mekong lên hộp tre thủ công', 'AMB-SENVIET', 4800000.00, 'COMPLETED', 'Đã nghiệm thu đủ 50 set quà kèm chứng nhận nguồn gốc Đồng Tháp.', DATE_SUB(NOW(), INTERVAL 5 DAY));
