/*
 * НАСТРОЙКА БЭКЕНДА (Supabase)
 * -----------------------------------------------------------
 * 1. Зайдите на https://supabase.com → New project (бесплатно).
 * 2. Project Settings → API → скопируйте:
 *      Project URL      -> SUPABASE_URL
 *      anon public key  -> SUPABASE_ANON_KEY
 * 3. Вставьте их ниже и запушьте (anon-ключ публичный — его можно
 *    хранить в коде, доступ ограничивается политиками RLS).
 * 4. Выполните SQL из файла supabase/schema.sql в Supabase → SQL Editor.
 * 5. Создайте публичный Storage bucket с именем "photos".
 *
 * Пока поля пустые — приложение работает в ДЕМО-режиме (данные
 * сохраняются локально в браузере, между людьми не видны).
 */
window.AVTOBOR_CONFIG = {
  SUPABASE_URL: "",        // напр. "https://abcdefgh.supabase.co"
  SUPABASE_ANON_KEY: "",   // напр. "eyJhbGciOi..."
  PHOTO_BUCKET: "photos"
};
