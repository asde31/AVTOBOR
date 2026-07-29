// Мок-данные объявлений. Фото — генеративные заглушки (picsum), работают онлайн.
window.CARS = [
  {
    id: 1,
    price: "35 000 ₽",
    name: "Lada (ВАЗ) 2105",
    sub: "1997, 100 000 км",
    isNew: false,
    img: "https://picsum.photos/seed/lada2105/600/440"
  },
  {
    id: 2,
    price: "от 2 649 000 ₽",
    name: "Suzuki Ciaz I Рестайлинг",
    sub: "2025",
    isNew: true,
    img: "https://picsum.photos/seed/suzuki/600/440"
  },
  {
    id: 3,
    price: "350 000 ₽",
    name: "Toyota Yaris II Рестайлинг",
    sub: "2010, 180 000 км",
    isNew: false,
    img: "https://picsum.photos/seed/yaris/600/440"
  },
  {
    id: 4,
    price: "990 000 ₽",
    name: "BMW X5 3.5d II (E70) Рест.",
    sub: "2012, 210 000 км",
    isNew: false,
    img: "https://picsum.photos/seed/bmwx5/600/440"
  },
  {
    id: 5,
    price: "1 250 000 ₽",
    name: "Kia Rio IV",
    sub: "2019, 62 000 км",
    isNew: false,
    img: "https://picsum.photos/seed/kiario/600/440"
  },
  {
    id: 6,
    price: "от 3 190 000 ₽",
    name: "Haval Jolion",
    sub: "2025",
    isNew: true,
    img: "https://picsum.photos/seed/haval/600/440"
  },
  {
    id: 7,
    price: "540 000 ₽",
    name: "Hyundai Solaris I",
    sub: "2014, 140 000 км",
    isNew: false,
    img: "https://picsum.photos/seed/solaris/600/440"
  },
  {
    id: 8,
    price: "2 100 000 ₽",
    name: "Volkswagen Tiguan II",
    sub: "2020, 55 000 км",
    isNew: false,
    img: "https://picsum.photos/seed/tiguan/600/440"
  }
];

// Промо-карточки на главной
window.PROMO = [
  { type: "fuel", title: "Заправки на карте", text: "Где есть топливо", emoji: "⛽" },
  { type: "reports", title: "Отчёты", text: "История авто", emoji: "✅" },
  { type: "journal", title: "Бортжурнал", text: "Обсуждения", emoji: "📗" },
  { type: "ai", title: "Авто.ру AI", text: "Поможет выбрать машину", emoji: "✨" }
];

// Сервисы
window.SERVICES = [
  { key: "bortjournal", type: "big", title: "Бортжурнал", sub: "Отзывы и обсуждения", art: "📗" },
  { key: "ocenka", type: "tile", label: "Оценка", ic: "🧮" },
  { key: "zapravki", type: "tile", label: "Заправки", ic: "⛽" },
  { key: "otchety", type: "tile", label: "Отчёты", ic: "✅" },
  { key: "podbor", type: "tile", label: "Подбор", ic: "🔑" },
  { key: "catalog", type: "pill", label: "Каталог", ic: "📂" },
  { key: "credit", type: "tile", label: "Кредиты", ic: "％" },
  { key: "insurance", type: "tile", label: "Страховки", ic: "🛡️" },
  { key: "electro", type: "tile", label: "Электро", ic: "⚡" },
  { key: "china", type: "tile", label: "Китайские", ic: "🐉" },
  { key: "wallet", type: "pill", label: "Кошелёк", ic: "₽" },
  { key: "ai", type: "tile", label: "Авто.ру AI", ic: "✨" },
  { key: "magazine", type: "tile", label: "Журнал", ic: "Ж" },
  { key: "garage", type: "big", title: "Гараж", sub: "Обслуживание и скидки", art: "🚗" },
  { key: "pdd", type: "tile", label: "Экзамен ПДД", ic: "🐶" }
];

window.SETTINGS = [
  { key: "notif", label: "Настройка уведомлений", ic: "bell" },
  { key: "theme", label: "Тема оформления", ic: "spark" },
  { key: "faq", label: "Частые вопросы", ic: "help" },
  { key: "about", label: "О приложении", ic: "phone" },
  { key: "license", label: "Лицензионное соглашение", ic: null },
  { key: "privacy", label: "Политика конфиденциальности", ic: null },
  { key: "rules", label: "Правила рекомендаций", ic: null }
];
