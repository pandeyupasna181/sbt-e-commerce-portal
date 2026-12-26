ALTER TABLE users ADD COLUMN phone varchar(32) NULL, ADD COLUMN passwordHash varchar(255) NULL, ADD COLUMN isActive boolean NOT NULL DEFAULT true;
ALTER TABLE users MODIFY COLUMN openId varchar(128) NOT NULL, MODIFY COLUMN email varchar(320) NULL;

CREATE TABLE IF NOT EXISTS organizations (
  id int AUTO_INCREMENT PRIMARY KEY, ownerId int NOT NULL, name varchar(180) NOT NULL, description text NULL,
  status enum('DRAFT','PENDING_REVIEW','ACTIVE','REJECTED','SUSPENDED') NOT NULL DEFAULT 'DRAFT',
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_org_owner (ownerId), CONSTRAINT fk_org_owner FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS stores (
  id int AUTO_INCREMENT PRIMARY KEY, organizationId int NOT NULL, name varchar(180) NOT NULL, description text NULL,
  status enum('DRAFT','PENDING_REVIEW','ACTIVE','REJECTED','SUSPENDED') NOT NULL DEFAULT 'DRAFT',
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_store_org (organizationId), CONSTRAINT fk_store_org FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS categories (
  id int AUTO_INCREMENT PRIMARY KEY, name varchar(180) NOT NULL UNIQUE, parentId int NULL, isActive boolean NOT NULL DEFAULT true,
  INDEX idx_category_parent (parentId)
);
CREATE TABLE IF NOT EXISTS products (
  id int AUTO_INCREMENT PRIMARY KEY, organizationId int NOT NULL, storeId int NOT NULL, categoryId int NULL,
  name varchar(255) NOT NULL, sku varchar(120) NOT NULL UNIQUE, description text NULL, price decimal(12,2) NOT NULL,
  inventory int NOT NULL DEFAULT 0, status enum('DRAFT','PENDING_REVIEW','ACTIVE','REJECTED','SUSPENDED') NOT NULL DEFAULT 'DRAFT',
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product_store (storeId), INDEX idx_product_status (status),
  CONSTRAINT fk_product_org FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_product_store FOREIGN KEY (storeId) REFERENCES stores(id) ON DELETE CASCADE,
  CONSTRAINT fk_product_category FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS addresses (
  id int AUTO_INCREMENT PRIMARY KEY, userId int NOT NULL, label varchar(80) NOT NULL, recipientName varchar(160) NOT NULL,
  phone varchar(32) NOT NULL, line1 varchar(255) NOT NULL, line2 varchar(255) NULL, city varchar(120) NOT NULL,
  state varchar(120) NOT NULL, postalCode varchar(20) NOT NULL, country varchar(80) NOT NULL DEFAULT 'India', isDefault boolean NOT NULL DEFAULT false,
  INDEX idx_address_user (userId), CONSTRAINT fk_address_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS cartItems (
  id int AUTO_INCREMENT PRIMARY KEY, userId int NOT NULL, productId int NOT NULL, quantity int NOT NULL DEFAULT 1,
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cart_user_product (userId, productId), CONSTRAINT fk_cart_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS wishlists (
  id int AUTO_INCREMENT PRIMARY KEY, userId int NOT NULL, productId int NOT NULL, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wishlist_user_product (userId, productId), CONSTRAINT fk_wishlist_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS orders (
  id int AUTO_INCREMENT PRIMARY KEY, userId int NOT NULL, addressId int NOT NULL, total decimal(12,2) NOT NULL,
  status enum('PENDING','CONFIRMED','PACKED','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  paymentStatus enum('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order_user (userId), CONSTRAINT fk_order_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_address FOREIGN KEY (addressId) REFERENCES addresses(id)
);
CREATE TABLE IF NOT EXISTS orderItems (
  id int AUTO_INCREMENT PRIMARY KEY, orderId int NOT NULL, productId int NOT NULL, quantity int NOT NULL, unitPrice decimal(12,2) NOT NULL,
  CONSTRAINT fk_order_item_order FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_item_product FOREIGN KEY (productId) REFERENCES products(id)
);
CREATE TABLE IF NOT EXISTS notifications (
  id int AUTO_INCREMENT PRIMARY KEY, userId int NOT NULL, title varchar(180) NOT NULL, message text NOT NULL,
  isRead boolean NOT NULL DEFAULT false, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notification_user (userId), CONSTRAINT fk_notification_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS supportTickets (
  id int AUTO_INCREMENT PRIMARY KEY, userId int NOT NULL, subject varchar(180) NOT NULL, message text NOT NULL,
  status enum('OPEN','IN_PROGRESS','RESOLVED','CLOSED') NOT NULL DEFAULT 'OPEN', createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_ticket_user (userId), CONSTRAINT fk_ticket_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS auditEvents (
  id int AUTO_INCREMENT PRIMARY KEY, actorId int NULL, action varchar(120) NOT NULL, resourceType varchar(80) NOT NULL,
  resourceId int NULL, metadata text NULL, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_audit_created (createdAt),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actorId) REFERENCES users(id) ON DELETE SET NULL
);
