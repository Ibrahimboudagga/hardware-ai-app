-- Seed Data: Products and Categories

-- ============================================================
-- Categories
-- ============================================================
INSERT INTO categories (id, name_en, name_ar, name_fr, parent_id, sort_order) VALUES
('c0000000-0000-0000-0000-000000000001', 'Power Tools', 'أدوات كهربائية', 'Outils électriques', NULL, 1),
('c0000000-0000-0000-0000-000000000002', 'Hand Tools', 'أدوات يدوية', 'Outils à main', NULL, 2),
('c0000000-0000-0000-0000-000000000003', 'Plumbing', 'سباكة', 'Plomberie', NULL, 3),
('c0000000-0000-0000-0000-000000000004', 'Electrical', 'كهرباء', 'Électricité', NULL, 4),
('c0000000-0000-0000-0000-000000000005', 'Paint & Supplies', 'دهانات ومستلزمات', 'Peinture et fournitures', NULL, 5),
('c0000000-0000-0000-0000-000000000006', 'Lumber & Building', 'أخشاب وبناء', 'Bois et construction', NULL, 6),
('c0000000-0000-0000-0000-000000000007', 'Fasteners', 'مثبتات', 'Fixations', NULL, 7),
('c0000000-0000-0000-0000-000000000008', 'Safety & PPE', 'سلامة ومعدات حماية', 'Sécurité et EPI', NULL, 8),
-- Sub-categories
('c0000000-0000-0000-0000-000000000011', 'Drills', 'مثاقب', 'Perceuses', 'c0000000-0000-0000-0000-000000000001', 1),
('c0000000-0000-0000-0000-000000000012', 'Saws', 'مناشير', 'Scies', 'c0000000-0000-0000-0000-000000000001', 2),
('c0000000-0000-0000-0000-000000000013', 'Sanders', 'صنفرة', 'Ponceuses', 'c0000000-0000-0000-0000-000000000001', 3),
('c0000000-0000-0000-0000-000000000021', 'Hammers', 'مطارق', 'Marteaux', 'c0000000-0000-0000-0000-000000000002', 1),
('c0000000-0000-0000-0000-000000000022', 'Screwdrivers', 'مفكات', 'Tournevis', 'c0000000-0000-0000-0000-000000000002', 2),
('c0000000-0000-0000-0000-000000000023', 'Wrenches', 'مفاتيح ربط', 'Clés', 'c0000000-0000-0000-0000-000000000002', 3);

-- ============================================================
-- Products
-- ============================================================
INSERT INTO products (id, sku, barcode, name_en, name_ar, name_fr, description_en, description_ar, description_fr, price, category_id, brand, specifications) VALUES
('d0000000-0000-0000-0000-000000000001', 'PWR-DRL-001', '4901234567890', 'DeWalt 20V Cordless Drill', 'مثقاب لاسلكي ديوالت 20 فولت', 'Perceuse sans fil DeWalt 20V', 'High-performance 20V MAX cordless drill/driver with brushless motor. Includes 2 batteries and charger.', 'مثقاب/مفك لاسلكي عالي الأداء 20 فولت ماكس بمحرك بدون فرش. يشمل بطاريتين وشاحن.', 'Perceuse/visseuse sans fil haute performance 20V MAX avec moteur sans balais. Comprend 2 batteries et chargeur.', 149.99, 'c0000000-0000-0000-0000-000000000011', 'DeWalt', '{"voltage":"20V","motor":"Brushless","speed":"0-2000 RPM","torque":"60 Nm","weight":"1.5 kg","chuck":"13mm"}'),
('d0000000-0000-0000-0000-000000000002', 'PWR-SAW-001', '4901234567891', 'Makita 7-1/4" Circular Saw', 'منشار دائري ماكيتا 7-1/4 بوصة', 'Scie circulaire Makita 7-1/4"', 'Powerful 15 AMP motor delivers 5,800 RPM for faster cutting. Lightweight design at only 10.6 lbs.', 'محرك قوي 15 أمبير يوفر 5800 دورة في الدقيقة لقطع أسرع. تصميم خفيف الوزن 4.8 كجم فقط.', 'Moteur puissant de 15 A offrant 5 800 tr/min pour une coupe plus rapide. Conception légère de seulement 4,8 kg.', 129.99, 'c0000000-0000-0000-0000-000000000012', 'Makita', '{"power":"15 AMP","speed":"5800 RPM","blade":"7-1/4 inch","weight":"4.8 kg","depth_cut":"2-7/16 inch"}'),
('d0000000-0000-0000-0000-000000000003', 'HND-HMR-001', '4901234567892', 'Stanley 16oz Claw Hammer', 'مطرقة ستانلي 16 أونصة', 'Marteau arrache-clou Stanley 16oz', 'Fiberglass handle with rubber grip for comfort and reduced vibration. Forged steel head.', 'مقبض من الألياف الزجاجية مع قبضة مطاطية للراحة وتقليل الاهتزاز. رأس من الفولاذ المطروق.', 'Manche en fibre de verre avec poignée en caoutchouc pour le confort et la réduction des vibrations. Tête en acier forgé.', 24.99, 'c0000000-0000-0000-0000-000000000021', 'Stanley', '{"weight":"16 oz","handle":"Fiberglass","head":"Forged Steel","length":"13 inch"}'),
('d0000000-0000-0000-0000-000000000004', 'PLB-PIP-001', '4901234567893', '1/2" Copper Pipe (10ft)', 'أنبوب نحاسي 1/2 بوصة (10 أقدام)', 'Tuyau en cuivre 1/2" (3m)', 'Type M copper pipe for residential water supply. 10-foot length. Meets ASTM B88 standards.', 'أنبوب نحاسي نوع M لإمدادات المياه السكنية. طول 10 أقدام. يلبي معايير ASTM B88.', 'Tuyau en cuivre de type M pour alimentation en eau résidentielle. Longueur de 3 m. Conforme aux normes ASTM B88.', 18.49, 'c0000000-0000-0000-0000-000000000003', 'Mueller', '{"diameter":"1/2 inch","length":"10 ft","type":"Type M","material":"Copper","standard":"ASTM B88"}'),
('d0000000-0000-0000-0000-000000000005', 'ELC-WIR-001', '4901234567894', '14/2 Romex Wire (250ft)', 'سلك روميكس 14/2 (250 قدم)', 'Câble Romex 14/2 (75m)', 'Non-metallic sheathed cable for residential wiring. 14 AWG, 2 conductors with ground. UL Listed.', 'كابل مغلف غير معدني للأسلاك السكنية. 14 AWG، موصلان مع أرضي. معتمد UL.', 'Câble gainé non métallique pour câblage résidentiel. 14 AWG, 2 conducteurs avec terre. Certifié UL.', 89.99, 'c0000000-0000-0000-0000-000000000004', 'Southwire', '{"gauge":"14 AWG","conductors":"2 + Ground","length":"250 ft","type":"NM-B","rating":"600V"}'),
('d0000000-0000-0000-0000-000000000006', 'PNT-INT-001', '4901234567895', 'Behr Premium Interior Paint (1 Gal)', 'دهان بيهر بريميوم داخلي (1 جالون)', 'Peinture intérieure Behr Premium (3,78L)', 'Ultra-premium interior paint and primer in one. Eggshell finish. Low VOC. Covers up to 400 sq ft per gallon.', 'دهان وبرايمر داخلي فائق الجودة في واحد. لمسة نهائية بيضاوية. منخفض المركبات العضوية المتطايرة. يغطي حتى 37 متر مربع لكل جالون.', 'Peinture et apprêt intérieur ultra-premium en un. Finition coquille d''œuf. Faible COV. Couvre jusqu''à 37 m² par gallon.', 38.99, 'c0000000-0000-0000-0000-000000000005', 'Behr', '{"finish":"Eggshell","coverage":"400 sq ft/gal","voc":"Low VOC","dry_time":"1 hour","recoat":"2 hours"}'),
('d0000000-0000-0000-0000-000000000007', 'LBR-PLY-001', '4901234567896', '3/4" Plywood Sheet (4x8)', 'لوح خشب رقائقي 3/4 بوصة (4×8)', 'Panneau de contreplaqué 3/4" (4x8)', 'Sanded pine plywood. Suitable for shelving, cabinets, and general construction. Grade A/C.', 'خشب رقائقي صنوبر مصقول. مناسب للأرفف والخزائن والبناء العام. درجة A/C.', 'Contreplaqué de pin poncé. Convient pour les étagères, armoires et construction générale. Grade A/C.', 52.99, 'c0000000-0000-0000-0000-000000000006', 'Georgia-Pacific', '{"thickness":"3/4 inch","dimensions":"4x8 ft","material":"Pine","grade":"A/C","weight":"60 lbs"}'),
('d0000000-0000-0000-0000-000000000008', 'FST-SCR-001', '4901234567897', '#8 x 2" Wood Screws (100pk)', 'براغي خشب #8 × 2 بوصة (100 قطعة)', 'Vis à bois #8 x 2" (100 pcs)', 'Phillips head wood screws. Yellow zinc coated for corrosion resistance. Star drive recess.', 'براغي خشب برأس فيليبس. مطلية بالزنك الأصفر لمقاومة التآكل. تجويف نجمي.', 'Vis à bois à tête Phillips. Revêtement zinc jaune pour résistance à la corrosion. Empreinte étoile.', 12.99, 'c0000000-0000-0000-0000-000000000007', 'GRK', '{"size":"#8 x 2 inch","quantity":"100","drive":"Star","material":"Steel","coating":"Yellow Zinc"}'),
('d0000000-0000-0000-0000-000000000009', 'SAF-GLV-001', '4901234567898', 'Mechanix Work Gloves (Large)', 'قفازات عمل ميكانيكس (كبير)', 'Gants de travail Mechanix (Large)', 'Synthetic leather palm with padded protection. Breathable TrekDry material. Machine washable.', 'كف من الجلد الصناعي مع حماية مبطنة. مادة TrekDry قابلة للتنفس. قابلة للغسل في الغسالة.', 'Paume en cuir synthétique avec protection rembourrée. Matériau TrekDry respirant. Lavable en machine.', 29.99, 'c0000000-0000-0000-0000-000000000008', 'Mechanix Wear', '{"size":"Large","material":"Synthetic Leather","features":"Padded Palm, TrekDry","washable":"Yes"}'),
('d0000000-0000-0000-0000-000000000010', 'PLB-FXT-001', '4901234567899', 'Moen Kitchen Faucet (Chrome)', 'صنبور مطبخ موين (كروم)', 'Robinet de cuisine Moen (Chrome)', 'Single-handle pull-down kitchen faucet with Power Boost spray technology. Spot Resist finish.', 'صنبور مطبخ بمقبض واحد قابل للسحب مع تقنية رش Power Boost. لمسة نهائية مقاومة للبقع.', 'Robinet de cuisine à poignée unique avec douchette extractible et technologie Power Boost. Finition Spot Resist.', 189.99, 'c0000000-0000-0000-0000-000000000003', 'Moen', '{"style":"Pull-Down","handles":"Single","finish":"Chrome","spray":"Power Boost","flow_rate":"1.5 GPM"}');

-- ============================================================
-- Product Aisle Locations
-- ============================================================
INSERT INTO product_aisle_locations (product_id, store_id, aisle, shelf) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'A3', 'Top'),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'A3', 'Middle'),
('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 'A5', 'Bottom'),
('d0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'B2', 'Middle'),
('d0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'B4', 'Top'),
('d0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'C1', 'Middle'),
('d0000000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 'D2', 'Bottom'),
('d0000000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 'A7', 'Bottom'),
('d0000000-0000-0000-0000-000000000009', 'b0000000-0000-0000-0000-000000000001', 'C5', 'Top'),
('d0000000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000001', 'B2', 'Top'),
-- Westside store locations
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'A1', 'Top'),
('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000002', 'A2', 'Middle'),
('d0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000002', 'B1', 'Top');

-- ============================================================
-- Stock Levels
-- ============================================================
INSERT INTO stock_levels (product_id, store_id, quantity, reserved, threshold, storage_location) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 25, 2, 5, 'Aisle A3, Shelf Top'),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 12, 0, 3, 'Aisle A3, Shelf Middle'),
('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', 50, 0, 10, 'Aisle A5, Shelf Bottom'),
('d0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 100, 5, 20, 'Aisle B2, Shelf Middle'),
('d0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 8, 0, 5, 'Aisle B4, Shelf Top'),
('d0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 35, 0, 10, 'Aisle C1, Shelf Middle'),
('d0000000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000001', 20, 0, 5, 'Aisle D2, Shelf Bottom'),
('d0000000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000001', 200, 0, 50, 'Aisle A7, Shelf Bottom'),
('d0000000-0000-0000-0000-000000000009', 'b0000000-0000-0000-0000-000000000001', 40, 0, 10, 'Aisle C5, Shelf Top'),
('d0000000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000001', 15, 1, 3, 'Aisle B2, Shelf Top'),
-- Westside store
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 18, 0, 5, 'Aisle A1, Shelf Top'),
('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000002', 30, 0, 10, 'Aisle A2, Shelf Middle'),
('d0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000002', 22, 0, 10, 'Aisle B1, Shelf Top');
