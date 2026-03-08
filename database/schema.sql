-- Silver Jewelry Shop Database Schema
-- Run this file to initialize the database with tables and seed data

CREATE DATABASE IF NOT EXISTS silver_jewelry_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE silver_jewelry_db;

-- =====================
-- TABLES
-- =====================

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  image_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INT DEFAULT 0,
  weight_grams DECIMAL(6,2),
  purity VARCHAR(20),
  image_url VARCHAR(255),
  is_featured BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  image_url VARCHAR(255) NOT NULL,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  product_id INT,
  quantity INT DEFAULT 1,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
  shipping_name VARCHAR(150),
  shipping_email VARCHAR(150),
  shipping_address TEXT,
  shipping_city VARCHAR(100),
  shipping_zip VARCHAR(20),
  shipping_country VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT,
  product_id INT,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  user_id INT,
  rating TINYINT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================
-- SEED DATA
-- =====================

-- Categories
INSERT INTO categories (name, slug, description, image_url) VALUES
('Rings', 'rings', 'Handcrafted sterling silver rings for every occasion. From minimalist bands to ornate statement pieces.', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format'),
('Necklaces', 'necklaces', 'Elegant silver necklaces and pendants that add a touch of luxury to any outfit.', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format'),
('Bracelets', 'bracelets', 'Beautiful silver bracelets and bangles, handcrafted with precision and care.', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&auto=format'),
('Earrings', 'earrings', 'Stunning silver earrings from delicate studs to bold statement drops.', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format');

-- Products (3 per category)

-- Rings (category_id = 1)
INSERT INTO products (category_id, name, slug, description, price, stock_quantity, weight_grams, purity, image_url, is_featured) VALUES
(1, 'Celestial Band Ring', 'celestial-band-ring',
 'A delicate sterling silver band adorned with hand-engraved celestial motifs. Perfect for everyday wear or layering with other rings. Each piece is individually crafted to ensure no two are exactly alike.',
 49.99, 25, 3.50, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format', TRUE),
(1, 'Moonstone Solitaire Ring', 'moonstone-solitaire-ring',
 'A stunning oval moonstone set in a sleek sterling silver prong setting. The natural moonstone exhibits a beautiful adularescence, giving it an ethereal, glowing quality.',
 129.99, 12, 5.20, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1573408301185-9519f94b4dce?w=600&auto=format', TRUE),
(1, 'Twisted Infinity Band', 'twisted-infinity-band',
 'Two intertwined sterling silver bands representing infinity and eternal connection. A meaningful gift for someone special, or a beautiful addition to your own collection.',
 74.99, 18, 4.80, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&auto=format', FALSE);

-- Necklaces (category_id = 2)
INSERT INTO products (category_id, name, slug, description, price, stock_quantity, weight_grams, purity, image_url, is_featured) VALUES
(2, 'Crescent Moon Pendant', 'crescent-moon-pendant',
 'A delicate crescent moon pendant crafted from polished sterling silver, suspended on a fine 18-inch chain. Lightweight and versatile, it pairs beautifully with casual and formal looks alike.',
 59.99, 30, 2.80, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format', TRUE),
(2, 'Layered Chain Necklace Set', 'layered-chain-necklace-set',
 'A curated set of three sterling silver chains in varying lengths (16", 18", 20") designed to be worn together for a perfectly layered look. Includes a fine cable chain, a bead chain, and a snake chain.',
 149.99, 15, 12.50, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=600&auto=format', FALSE),
(2, 'Heart Locket Necklace', 'heart-locket-necklace',
 'A classic sterling silver heart locket that opens to hold two small photos. Hung on a delicate 18-inch rope chain. A timeless keepsake piece that makes a perfect personalized gift.',
 89.99, 20, 6.40, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1611107683227-e9060eccd846?w=600&auto=format', FALSE);

-- Bracelets (category_id = 3)
INSERT INTO products (category_id, name, slug, description, price, stock_quantity, weight_grams, purity, image_url, is_featured) VALUES
(3, 'Serpentine Chain Bracelet', 'serpentine-chain-bracelet',
 'A fluid, serpentine-link sterling silver bracelet that drapes elegantly around the wrist. The interlocking S-shaped links catch the light beautifully with every movement. Adjustable 7-8 inch length.',
 79.99, 22, 8.30, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&auto=format', TRUE),
(3, 'Hammered Cuff Bracelet', 'hammered-cuff-bracelet',
 'A bold, open-cuff bracelet with a hand-hammered texture that gives it an organic, artisanal quality. The wide band makes a confident statement while remaining elegant and wearable.',
 109.99, 10, 15.60, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1573408301185-9519f94b4dce?w=600&auto=format', FALSE),
(3, 'Charm Bracelet - Botanical', 'charm-bracelet-botanical',
 'A delicate sterling silver chain bracelet featuring five hand-crafted botanical charms: a leaf, a flower, a feather, a branch, and a teardrop. Each charm is individually detailed and attached to a fine cable chain.',
 99.99, 16, 7.90, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600&auto=format', FALSE);

-- Earrings (category_id = 4)
INSERT INTO products (category_id, name, slug, description, price, stock_quantity, weight_grams, purity, image_url, is_featured) VALUES
(4, 'Geometric Drop Earrings', 'geometric-drop-earrings',
 'Modern, architectural drop earrings featuring interlocking geometric shapes crafted from polished sterling silver. These statement earrings are lightweight despite their bold appearance, making them comfortable for all-day wear.',
 64.99, 28, 4.20, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format', TRUE),
(4, 'Pearl Stud Earrings', 'pearl-stud-earrings',
 'Classic freshwater pearl studs set in sterling silver. Each pearl is hand-selected for its lustrous quality and round shape. A timeless choice that elevates any ensemble from everyday to formal.',
 54.99, 35, 2.10, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&auto=format', FALSE),
(4, 'Hoop Earrings - Twisted', 'hoop-earrings-twisted',
 'Medium-sized hoop earrings with a distinctive twisted rope texture that adds visual interest and catches the light. The click-closure makes them secure yet easy to put on and remove.',
 44.99, 40, 5.50, '925 Sterling Silver',
 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=600&auto=format', FALSE);

-- Users
-- Admin: admin@silvershop.com / Admin123!
-- Password hashes generated with bcrypt saltRounds=10
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User', 'admin@silvershop.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Sarah Johnson', 'sarah@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer'),
('Michael Chen', 'michael@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer');

-- Sample reviews
INSERT INTO reviews (product_id, user_id, rating, comment) VALUES
(1, 2, 5, 'Absolutely beautiful ring! The engraving is so delicate and the silver quality is excellent. I wear it every day.'),
(1, 3, 4, 'Great quality and fast shipping. Looks exactly like the photos.'),
(2, 2, 5, 'The moonstone is gorgeous, catches the light perfectly. Received many compliments!'),
(4, 3, 5, 'Love this necklace. It is the perfect length and the moon pendant is dainty and elegant.'),
(7, 2, 4, 'Beautiful bracelet, very well made. The serpentine links are smooth and elegant.'),
(10, 3, 5, 'These earrings are stunning! Lightweight and make a real statement.');
