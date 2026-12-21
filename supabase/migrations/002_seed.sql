
insert into public.categories (name, description) values
('Processors','Intel and AMD CPUs'),('RAM','Desktop and laptop memory'),('Storage Devices','SSD and HDD storage'),
('Motherboards','ATX, mATX and ITX boards'),('Graphics Cards','NVIDIA and AMD GPUs'),('Networking Devices','Routers, switches and adapters'),
('Keyboards','Mechanical and membrane keyboards'),('Power Supplies','80+ certified PSUs'),('Cooling Systems','Air and liquid coolers'),('Accessories','Cables and peripherals');

insert into public.suppliers (name,contact_person,email,phone,address,city) values
('TechSource Pakistan','Bilal Ahmed','sales@techsource.pk','0300-1234567','Shop 12, Techno City','Karachi'),
('Hardware Hub','Sana Malik','orders@hardwarehub.pk','0321-7654321','Hall Road','Lahore'),
('Digital Distribution','Usman Khan','info@digitaldist.pk','0333-1112233','Blue Area','Islamabad'),
('ChipMart','Ayesha Siddiqui','support@chipmart.pk','0345-9988776','University Road','Peshawar'),
('Prime Components','Hamza Ali','sales@primecomponents.pk','0311-4455667','Satellite Town','Quetta');

insert into public.warehouses (name,location,manager_name,contact_number,status) values
('Main Warehouse','Korangi Industrial Area, Karachi','Imran Sheikh','021-35001122','active'),
('North Hub','I-9 Industrial Area, Islamabad','Nadia Qureshi','051-4433221','active'),
('Retail Store','Saddar Electronics Market, Karachi','Faisal Raza','021-32778899','active');

insert into public.products (name,sku,category_id,description,unit_price,reorder_level,is_active) values
('Intel Core i5-13400F','CPU-I5-13400F',(select id from categories where name='Processors'),'10-core desktop processor',42500,5,true),
('Intel Core i7-13700K','CPU-I7-13700K',(select id from categories where name='Processors'),'16-core unlocked processor',89000,4,true),
('DDR4 8GB 3200MHz','RAM-DDR4-8',(select id from categories where name='RAM'),'Desktop memory module',5200,20,true),
('DDR4 16GB 3200MHz','RAM-DDR4-16',(select id from categories where name='RAM'),'Desktop memory module',9800,15,true),
('256GB SATA SSD','SSD-256-SATA',(select id from categories where name='Storage Devices'),'2.5 inch solid state drive',4800,12,true),
('1TB HDD 7200RPM','HDD-1TB-7200',(select id from categories where name='Storage Devices'),'3.5 inch hard disk drive',7200,10,true),
('ATX B760 Motherboard','MB-B760-ATX',(select id from categories where name='Motherboards'),'LGA1700 DDR4 motherboard',32500,5,true),
('RTX 4060 8GB','GPU-RTX4060-8',(select id from categories where name='Graphics Cards'),'Dual fan graphics card',98000,3,true),
('WiFi 6 Router','NET-WIFI6',(select id from categories where name='Networking Devices'),'Dual band gigabit router',11500,8,true),
('Mechanical Keyboard','KB-MECH-RGB',(select id from categories where name='Keyboards'),'RGB mechanical keyboard',6500,10,true),
('650W 80+ Bronze PSU','PSU-650-BR',(select id from categories where name='Power Supplies'),'Non-modular power supply',12500,8,true),
('CPU Air Cooler','COOL-AIR-4',(select id from categories where name='Cooling Systems'),'4 heat pipe tower cooler',4500,10,true),
('HDMI 2.1 Cable 2m','ACC-HDMI-2M',(select id from categories where name='Accessories'),'8K certified HDMI cable',1200,25,true),
('24-inch IPS Monitor','MON-24-IPS',(select id from categories where name='Accessories'),'1080p 75Hz IPS monitor',28500,6,true),
('USB Optical Mouse','ACC-MOUSE-USB',(select id from categories where name='Accessories'),'Wired optical mouse',950,20,true);

insert into public.warehouse_stock (warehouse_id, product_id, quantity)
select w.id,p.id,case when p.sku like 'CPU%' then 8 when p.sku like 'RAM%' then 35 else 20 end
from warehouses w cross join products p;

insert into public.purchases (supplier_id,warehouse_id,purchase_date,status)
select id,(select id from warehouses where name='Main Warehouse'),current_date-20,'confirmed' from suppliers where name='TechSource Pakistan';
insert into public.purchase_items (purchase_id,product_id,quantity,unit_price)
select (select id from purchases limit 1),id,5,unit_price*0.85 from products where sku in ('CPU-I5-13400F','RAM-DDR4-8','SSD-256-SATA');

insert into public.sales (customer_name,customer_contact,warehouse_id,sale_date,discount,payment_status,status)
values ('Walk-in Customer','0300-0000000',(select id from warehouses where name='Retail Store'),current_date-3,500,'paid','confirmed');
insert into public.sale_items (sale_id,product_id,quantity,unit_price)
select (select id from sales limit 1),id,2,unit_price from products where sku in ('KB-MECH-RGB','ACC-MOUSE-USB');

insert into public.stock_movements(product_id,warehouse_id,movement_type,quantity,reference_type,reason)
select p.id,w.id,'in',10,'seed','Opening stock' from products p cross join warehouses w where w.name='Main Warehouse' limit 10;
