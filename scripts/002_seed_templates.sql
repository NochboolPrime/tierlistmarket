-- Insert movie template
insert into public.templates (id, name, description, is_public)
values 
  ('550e8400-e29b-41d4-a716-446655440001', 'Лучшие фильмы всех времен', 'Оцените классические фильмы по вашему мнению', true),
  ('550e8400-e29b-41d4-a716-446655440002', 'Видеоигры 2024', 'Ранжируйте лучшие игры этого года', true),
  ('550e8400-e29b-41d4-a716-446655440003', 'Любимая еда', 'Создайте свой рейтинг любимых блюд', true);

-- Insert movie template items
insert into public.template_items (template_id, image_url, name)
values 
  ('550e8400-e29b-41d4-a716-446655440001', '/item-1.jpg', 'Крестный отец'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-2.jpg', 'Побег из Шоушенка'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-3.jpg', 'Темный рыцарь'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-4.jpg', 'Криминальное чтиво'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-5.jpg', 'Форрест Гамп'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-6.jpg', 'Начало'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-7.jpg', 'Матрица'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-8.jpg', 'Бойцовский клуб'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-9.jpg', 'Интерстеллар'),
  ('550e8400-e29b-41d4-a716-446655440001', '/item-10.jpg', 'Список Шиндлера');

-- Insert video game template items
insert into public.template_items (template_id, image_url, name)
values 
  ('550e8400-e29b-41d4-a716-446655440002', '/game-1.jpg', 'Elden Ring'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-2.jpg', 'Baldurs Gate 3'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-3.jpg', 'Cyberpunk 2077'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-4.jpg', 'God of War'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-5.jpg', 'Zelda TOTK'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-6.jpg', 'Red Dead 2'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-7.jpg', 'The Witcher 3'),
  ('550e8400-e29b-41d4-a716-446655440002', '/game-8.jpg', 'Starfield');

-- Insert food template items
insert into public.template_items (template_id, image_url, name)
values 
  ('550e8400-e29b-41d4-a716-446655440003', '/food-1.jpg', 'Пицца'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-2.jpg', 'Суши'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-3.jpg', 'Бургер'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-4.jpg', 'Паста'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-5.jpg', 'Стейк'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-6.jpg', 'Рамен'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-7.jpg', 'Тако'),
  ('550e8400-e29b-41d4-a716-446655440003', '/food-8.jpg', 'Десерт');
