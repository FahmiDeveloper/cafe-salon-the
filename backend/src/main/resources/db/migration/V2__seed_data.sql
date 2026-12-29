-- ============================================================================
-- Café & Salon de Thé - Données de démonstration (V2)
-- Mot de passe des comptes : Admin123! / Serveur123! / Client123!
-- ============================================================================

INSERT INTO cafe_settings (name, tagline, logo_url, hero_image, about_text, phone, whatsapp_number,
    address, city, maps_url, instagram_url, facebook_url, opening_hours, currency,
    loyalty_enabled, loyalty_threshold, delivery_enabled, online_payment_enabled, qr_base_url)
VALUES (
    'Le Jasmin — Café & Salon de Thé',
    'L''art du café, le calme du salon de thé',
    'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=300&q=80',
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1600&q=85',
    'Installé au cœur de La Marsa, Le Jasmin est un lieu chaleureux où l''on prend le temps de savourer un café de spécialité, une infusion choisie avec soin ou une pâtisserie faite maison. Notre terrasse ombragée et notre salon calme accueillent aussi bien les rendez-vous d''affaires que les pauses entre amis. Commandez directement depuis votre table par QR Code, à emporter avant de passer, ou faites-vous livrer dans votre quartier.',
    '+216 71 234 567', '21671234567',
    '12 Rue des Jasmins, La Marsa, 2070 Tunis, Tunisie', 'La Marsa, Tunis',
    'https://www.google.com/maps/search/?api=1&query=La+Marsa+Tunisie',
    'https://instagram.com', 'https://facebook.com',
    '[{"day":"Lundi – Jeudi","hours":"07h30 – 22h00"},{"day":"Vendredi – Samedi","hours":"08h00 – 23h00"},{"day":"Dimanche","hours":"09h00 – 21h00"}]',
    'DT', TRUE, 9, TRUE, FALSE, 'http://localhost:4200'
);

INSERT INTO gallery_images (image_url, caption, sort_order) VALUES
('https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=900&q=80', 'La salle & le comptoir', 1),
('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80', 'Terrasse ombragée', 2),
('https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=900&q=80', 'Espace calme', 3),
('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=80', 'Cafés de spécialité', 4);

INSERT INTO categories (name, slug, icon, description, sort_order) VALUES
('Cafés chauds & glacés', 'cafes-chauds-glaces', '☕', 'Expresso, cappuccino, latte et créations glacées', 1),
('Thés & Infusions', 'thes-infusions', '🍵', 'Thés verts, noirs, blancs et infusions maison', 2),
('Jus & Boissons fraîches', 'jus-boissons-fraiches', '🧃', 'Jus pressés, limonades et smoothies', 3),
('Pâtisseries & Viennoiseries', 'patisseries-viennoiseries', '🥐', 'Fait maison chaque matin', 4),
('Formules Petit-Déjeuner / Brunch', 'formules-petit-dejeuner', '🍳', 'Nos formules complètes pour bien commencer la journée', 5);

INSERT INTO products (category_id, name, slug, description, price, image_url, allergens, is_formula, is_featured, is_customizable, is_available, is_visible, sort_order) VALUES
(1, 'Espresso', 'espresso', 'Un café intense et équilibré, issu de grains torréfiés en Tunisie.', 3.50, 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=700&q=80', NULL, FALSE, TRUE, TRUE, TRUE, TRUE, 1),
(1, 'Cappuccino', 'cappuccino', 'Espresso, lait velouté et mousse onctueuse saupoudrée de cacao.', 5.50, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=700&q=80', 'Lait', FALSE, TRUE, TRUE, TRUE, TRUE, 2),
(1, 'Café Latte', 'cafe-latte', 'Espresso allongé d''un lait chaud crémeux, servi en grande tasse.', 6.00, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80', 'Lait', FALSE, FALSE, TRUE, TRUE, TRUE, 3),
(1, 'Flat White', 'flat-white', 'Double espresso et micro-mousse de lait pour une texture soyeuse.', 6.50, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=700&q=80', 'Lait', FALSE, FALSE, TRUE, TRUE, TRUE, 4),
(1, 'Café Glacé', 'cafe-glace', 'Espresso frais sur glaçons, servi avec ou sans lait.', 6.50, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80', 'Lait (optionnel)', FALSE, TRUE, TRUE, TRUE, TRUE, 5),
(1, 'Cold Brew', 'cold-brew', 'Infusion lente à froid pendant 18 heures, douce et aromatique.', 7.50, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700&q=80', NULL, FALSE, FALSE, TRUE, TRUE, TRUE, 6),
(1, 'Mocha', 'mocha', 'Espresso, chocolat chaud de qualité et chantilly maison.', 7.00, 'https://images.unsplash.com/photo-1578991624414-276ef23e5432?w=700&q=80', 'Lait, Chocolat', FALSE, FALSE, TRUE, TRUE, TRUE, 7),

(2, 'Thé Vert Jasmin', 'the-vert-jasmin', 'Thé vert chinois parfumé aux fleurs de jasmin, léger et floral.', 5.00, 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700&q=80', NULL, FALSE, TRUE, TRUE, TRUE, TRUE, 1),
(2, 'Thé Noir Earl Grey', 'the-noir-earl-grey', 'Thé noir de Ceylan à la bergamote, classique et raffiné.', 5.00, 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?w=700&q=80', NULL, FALSE, FALSE, TRUE, TRUE, TRUE, 2),
(2, 'Rooibos Vanille', 'rooibos-vanille', 'Infusion rouge sans caféine aux notes douces de vanille.', 5.50, 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700&q=80', NULL, FALSE, FALSE, TRUE, TRUE, TRUE, 3),
(2, 'Infusion Menthe & Citronnelle', 'infusion-menthe-citronnelle', 'Plantes fraîches du jardin, idéale après le repas.', 5.00, 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=700&q=80', NULL, FALSE, FALSE, TRUE, TRUE, TRUE, 4),
(2, 'Thé Glacé Pêche', 'the-glace-peche', 'Thé noir infusé à froid, pêche fraîche et glaçons.', 6.50, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700&q=80', NULL, FALSE, TRUE, TRUE, TRUE, TRUE, 5),

(3, 'Jus d''Orange Pressé', 'jus-orange-presse', 'Oranges fraîches pressées à la commande, sans sucre ajouté.', 7.00, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700&q=80', NULL, FALSE, TRUE, FALSE, TRUE, TRUE, 1),
(3, 'Limonade Maison', 'limonade-maison', 'Citron frais, menthe et eau pétillante.', 6.00, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&q=80', NULL, FALSE, FALSE, FALSE, TRUE, TRUE, 2),
(3, 'Smoothie Fruits Rouges', 'smoothie-fruits-rouges', 'Fraises, framboises, banane et yaourt.', 8.50, 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=700&q=80', 'Lait', FALSE, FALSE, FALSE, TRUE, TRUE, 3),
(3, 'Eau Minérale', 'eau-minerale', 'Bouteille 0,5 L fraîche.', 2.50, 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=700&q=80', NULL, FALSE, FALSE, FALSE, TRUE, TRUE, 4),

(4, 'Croissant au Beurre', 'croissant-beurre', 'Croissant feuilleté fait maison chaque matin.', 3.80, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700&q=80', 'Gluten, Lait, Œufs', FALSE, TRUE, FALSE, TRUE, TRUE, 1),
(4, 'Pain au Chocolat', 'pain-chocolat', 'Viennoiserie pur beurre garnie de chocolat noir.', 4.20, 'https://images.unsplash.com/photo-1623334044303-241021148842?w=700&q=80', 'Gluten, Lait, Chocolat', FALSE, FALSE, FALSE, TRUE, TRUE, 2),
(4, 'Tarte au Citron Meringuée', 'tarte-citron-meringuee', 'Tartelette croustillante, crème citronnée et meringue légère.', 7.50, 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=700&q=80', 'Gluten, Lait, Œufs', FALSE, TRUE, FALSE, TRUE, TRUE, 3),
(4, 'Cheesecake Fruits Rouges', 'cheesecake-fruits-rouges', 'Cheesecake crémeux et coulis de fruits rouges.', 8.00, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700&q=80', 'Gluten, Lait, Œufs', FALSE, FALSE, FALSE, TRUE, TRUE, 4),
(4, 'Brownie Chocolat', 'brownie-chocolat', 'Brownie fondant aux noix et chocolat noir 70%.', 6.50, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80', 'Gluten, Œufs, Fruits à coque', FALSE, FALSE, FALSE, TRUE, TRUE, 5),
(4, 'Madeleines Maison', 'madeleines-maison', 'Douceur moelleuse au beurre et zeste de citron (2 pièces).', 4.50, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700&q=80', 'Gluten, Lait, Œufs', FALSE, FALSE, FALSE, TRUE, TRUE, 6),

(5, 'Formule Petit-Déjeuner', 'formule-petit-dejeuner', 'Café ou thé au choix + croissant + jus d''orange pressé.', 14.50, 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&q=80', 'Gluten, Lait, Œufs', TRUE, TRUE, TRUE, TRUE, TRUE, 1),
(5, 'Formule Brunch', 'formule-brunch', 'Café ou thé + œufs brouillés + pain grillé + viennoiserie + jus.', 22.00, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=700&q=80', 'Gluten, Lait, Œufs', TRUE, TRUE, TRUE, TRUE, TRUE, 2),
(5, 'Formule Goûter', 'formule-gouter', 'Boisson chaude au choix + pâtisserie au choix.', 11.00, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&q=80', 'Gluten, Lait', TRUE, FALSE, TRUE, TRUE, TRUE, 3);

-- Options de personnalisation (taille, lait, sucre) pour les produits personnalisables des boissons
INSERT INTO product_options (product_id, group_code, group_label, option_value, price_delta, is_default, sort_order)
SELECT p.id, v.group_code, v.group_label, v.option_value, v.price_delta::numeric, v.is_default, v.sort_order
FROM products p
CROSS JOIN (VALUES
    ('SIZE', 'Taille', 'S', 0.00, TRUE, 1),
    ('SIZE', 'Taille', 'M', 1.00, FALSE, 2),
    ('SIZE', 'Taille', 'L', 2.00, FALSE, 3),
    ('MILK', 'Type de lait', 'Entier', 0.00, TRUE, 4),
    ('MILK', 'Type de lait', 'Sans lactose', 0.50, FALSE, 5),
    ('MILK', 'Type de lait', 'Avoine', 1.00, FALSE, 6),
    ('MILK', 'Type de lait', 'Amande', 1.00, FALSE, 7),
    ('SUGAR', 'Niveau de sucre', 'Sans sucre', 0.00, TRUE, 8),
    ('SUGAR', 'Niveau de sucre', 'Peu sucré', 0.00, FALSE, 9),
    ('SUGAR', 'Niveau de sucre', 'Normal', 0.00, FALSE, 10),
    ('SUGAR', 'Niveau de sucre', 'Bien sucré', 0.00, FALSE, 11)
) AS v(group_code, group_label, option_value, price_delta, is_default, sort_order)
WHERE p.is_customizable = TRUE AND p.category_id IN (
    SELECT id FROM categories WHERE slug IN ('cafes-chauds-glaces','thes-infusions','formules-petit-dejeuner')
);

INSERT INTO supplements (name, price, is_available, sort_order) VALUES
('Chantilly', 1.50, TRUE, 1),
('Sirop (vanille / noisette)', 1.50, TRUE, 2),
('Caramel', 1.50, TRUE, 3),
('Extra shot espresso', 2.00, TRUE, 4);

INSERT INTO cafe_tables (number, label, seats, active) VALUES
(1, 'Table 1 — Terrasse', 2, TRUE), (2, 'Table 2 — Terrasse', 2, TRUE),
(3, 'Table 3 — Terrasse', 4, TRUE), (4, 'Table 4 — Terrasse', 4, TRUE),
(5, 'Table 5 — Salon', 2, TRUE), (6, 'Table 6 — Salon', 2, TRUE),
(7, 'Table 7 — Salon', 4, TRUE), (8, 'Table 8 — Salon', 4, TRUE),
(9, 'Table 9 — Salon', 6, TRUE), (10, 'Table 10 — Comptoir', 2, TRUE),
(11, 'Table 11 — Comptoir', 2, TRUE), (12, 'Table 12 — Coin calme', 2, TRUE);

INSERT INTO delivery_zones (name, fee, estimated_minutes, active) VALUES
('La Marsa centre', 3.00, 20, TRUE),
('Carthage / Gammarth', 5.00, 30, TRUE),
('Sidi Bou Saïd', 7.00, 35, TRUE);

-- Comptes de démonstration (BCrypt)
INSERT INTO users (role, first_name, last_name, email, phone, password_hash, loyalty_points) VALUES
('GERANT',  'Sami',   'Ben Ali', 'gerant@lejasmin.tn',  '+216 71 234 567', '$2b$10$EpFfgaUqpnUfVk7f9Op16eGP8/tPztkWu/wsZLABJnp.56jwcg5uO', 0),
('SERVEUR', 'Nour',   'Trabelsi','serveur@lejasmin.tn', '+216 71 234 568', '$2b$10$S1QxDgt7w93zb6jbPOfl8O910D/SXTm0KIJMXnKNHDnMXWibzQDo2', 0),
('CLIENT',  'Amira',  'Mansouri','client@example.com',  '+216 55 123 456', '$2b$10$0F02mEtIf6B6X0G1yN6NT.av/c0fiUURC4QPVaIAePR0sxT.4HvHG', 7);

-- Quelques commandes de démonstration pour le tableau de bord
INSERT INTO orders (order_number, mode, status, payment_method, payment_status, table_id, customer_name,
    customer_phone, subtotal, delivery_fee, total, loyalty_points_earned, created_at, updated_at)
VALUES
('CMD-2026-0001', 'SUR_PLACE',  'LIVREE_PAYEE', 'CAISSE', 'PAYE', 3, 'Table 3', '+216 55 111 111', 13.00, 0, 13.00, 0, NOW() - INTERVAL '3 hours', NOW() - INTERVAL '2 hours'),
('CMD-2026-0002', 'A_EMPORTER', 'LIVREE_PAYEE', 'CAISSE', 'PAYE', NULL, 'Karim', '+216 55 222 222', 18.00, 0, 18.00, 0, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour'),
('CMD-2026-0003', 'SUR_PLACE',  'PRETE',       'CAISSE', 'EN_ATTENTE', 7, 'Table 7', NULL, 12.00, 0, 12.00, 0, NOW() - INTERVAL '15 minutes', NOW() - INTERVAL '5 minutes'),
('CMD-2026-0004', 'LIVRAISON',  'NOUVELLE',    'LIVRAISON', 'EN_ATTENTE', NULL, 'Sofia', '+216 55 333 333', 20.50, 3.00, 23.50, 0, NOW() - INTERVAL '3 minutes', NOW() - INTERVAL '3 minutes');

INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, options_json, supplements_json, line_total) VALUES
(1, 2, 'Cappuccino', 6.50, 2, '[{"group":"Taille","value":"M"},{"group":"Type de lait","value":"Avoine"}]'::jsonb, '[]'::jsonb, 13.00),
(2, 24, 'Formule Petit-Déjeuner', 14.50, 1, '[]'::jsonb, '[]'::jsonb, 14.50),
(2, 16, 'Jus d''Orange Pressé', 7.00, 1, '[]'::jsonb, '[]'::jsonb, 7.00),
(3, 1, 'Espresso', 3.50, 1, '[]'::jsonb, '[]'::jsonb, 3.50),
(3, 18, 'Croissant au Beurre', 3.80, 1, '[]'::jsonb, '[]'::jsonb, 3.80),
(3, 8, 'Thé Vert Jasmin', 4.70, 1, '[{"group":"Taille","value":"M"}]'::jsonb, '[]'::jsonb, 4.70),
(4, 5, 'Café Glacé', 7.50, 1, '[{"group":"Taille","value":"L"}]'::jsonb, '[{"name":"Caramel","price":1.50}]'::jsonb, 9.00),
(4, 20, 'Tarte au Citron Meringuée', 7.50, 1, '[]'::jsonb, '[]'::jsonb, 7.50),
(4, 11, 'Thé Glacé Pêche', 4.00, 1, '[]'::jsonb, '[]'::jsonb, 4.00);
