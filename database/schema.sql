-- ============================================================================
-- Café & Salon de Thé - Schéma PostgreSQL (V1)
-- Stack : Spring Boot + JPA + PostgreSQL / Flyway
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('GERANT','SERVEUR','CLIENT')),
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(180) NOT NULL UNIQUE,
    phone           VARCHAR(40),
    password_hash   VARCHAR(255) NOT NULL,
    loyalty_points  INT NOT NULL DEFAULT 0,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cafe_settings (
    id                      BIGSERIAL PRIMARY KEY,
    name                    VARCHAR(160) NOT NULL,
    tagline                 VARCHAR(220),
    logo_url                TEXT,
    hero_image              TEXT,
    about_text              TEXT,
    phone                   VARCHAR(40),
    whatsapp_number         VARCHAR(40),
    address                 TEXT,
    city                    VARCHAR(100),
    maps_url                TEXT,
    instagram_url           TEXT,
    facebook_url            TEXT,
    opening_hours           TEXT, -- JSON : [{"day":"...","hours":"..."}]
    currency                VARCHAR(10) NOT NULL DEFAULT 'DT',
    loyalty_enabled         BOOLEAN NOT NULL DEFAULT TRUE,
    loyalty_threshold       INT NOT NULL DEFAULT 9,
    delivery_enabled        BOOLEAN NOT NULL DEFAULT TRUE,
    online_payment_enabled  BOOLEAN NOT NULL DEFAULT FALSE,
    qr_base_url             TEXT,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_images (
    id          BIGSERIAL PRIMARY KEY,
    image_url   TEXT NOT NULL,
    caption     VARCHAR(200),
    sort_order  INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS categories (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    slug        VARCHAR(140) NOT NULL UNIQUE,
    icon        VARCHAR(40),
    description TEXT,
    sort_order  INT NOT NULL DEFAULT 0,
    active      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS products (
    id              BIGSERIAL PRIMARY KEY,
    category_id     BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name            VARCHAR(160) NOT NULL,
    slug            VARCHAR(180) NOT NULL UNIQUE,
    description     TEXT,
    price           NUMERIC(10,2) NOT NULL DEFAULT 0,
    image_url       TEXT,
    allergens       VARCHAR(255),
    is_formula      BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
    is_customizable BOOLEAN NOT NULL DEFAULT FALSE,
    is_available    BOOLEAN NOT NULL DEFAULT TRUE,
    is_visible      BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order      INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);

CREATE TABLE IF NOT EXISTS product_options (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    group_code  VARCHAR(30) NOT NULL,  -- SIZE, MILK, SUGAR
    group_label VARCHAR(80) NOT NULL,
    option_value VARCHAR(80) NOT NULL,
    price_delta NUMERIC(10,2) NOT NULL DEFAULT 0,
    is_default  BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order  INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_product_options_product ON product_options(product_id);

CREATE TABLE IF NOT EXISTS supplements (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    price       NUMERIC(10,2) NOT NULL DEFAULT 0,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order  INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cafe_tables (
    id      BIGSERIAL PRIMARY KEY,
    number  INT NOT NULL UNIQUE,
    label   VARCHAR(80),
    seats   INT NOT NULL DEFAULT 2,
    active  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS delivery_zones (
    id                BIGSERIAL PRIMARY KEY,
    name              VARCHAR(120) NOT NULL,
    fee               NUMERIC(10,2) NOT NULL DEFAULT 0,
    estimated_minutes INT NOT NULL DEFAULT 25,
    active            BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS favorites (
    id          BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (customer_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
    id                     BIGSERIAL PRIMARY KEY,
    order_number           VARCHAR(30) NOT NULL UNIQUE,
    mode                   VARCHAR(20) NOT NULL CHECK (mode IN ('SUR_PLACE','A_EMPORTER','LIVRAISON')),
    status                 VARCHAR(25) NOT NULL DEFAULT 'NOUVELLE'
        CHECK (status IN ('NOUVELLE','EN_PREPARATION','PRETE','LIVREE_PAYEE','ANNULEE')),
    payment_method         VARCHAR(20) NOT NULL DEFAULT 'CAISSE'
        CHECK (payment_method IN ('CAISSE','LIVRAISON','EN_LIGNE')),
    payment_status         VARCHAR(20) NOT NULL DEFAULT 'EN_ATTENTE'
        CHECK (payment_status IN ('EN_ATTENTE','PAYE')),
    table_id               BIGINT REFERENCES cafe_tables(id),
    customer_id            BIGINT REFERENCES users(id),
    customer_name          VARCHAR(120),
    customer_phone         VARCHAR(40),
    customer_email         VARCHAR(180),
    pickup_time            VARCHAR(30),
    delivery_zone_id       BIGINT REFERENCES delivery_zones(id),
    delivery_address       TEXT,
    subtotal               NUMERIC(10,2) NOT NULL DEFAULT 0,
    delivery_fee           NUMERIC(10,2) NOT NULL DEFAULT 0,
    total                  NUMERIC(10,2) NOT NULL DEFAULT 0,
    loyalty_points_earned  INT NOT NULL DEFAULT 0,
    loyalty_points_redeemed INT NOT NULL DEFAULT 0,
    notes                  TEXT,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
    id                BIGSERIAL PRIMARY KEY,
    order_id          BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id        BIGINT REFERENCES products(id) ON DELETE SET NULL,
    product_name      VARCHAR(160) NOT NULL,
    unit_price        NUMERIC(10,2) NOT NULL,
    quantity          INT NOT NULL DEFAULT 1,
    options_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    supplements_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
    line_total        NUMERIC(10,2) NOT NULL,
    notes             TEXT
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS loyalty_events (
    id           BIGSERIAL PRIMARY KEY,
    customer_id  BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id     BIGINT REFERENCES orders(id) ON DELETE SET NULL,
    points_delta INT NOT NULL,
    description  VARCHAR(200),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_loyalty_customer ON loyalty_events(customer_id);
