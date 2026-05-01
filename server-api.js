// Подключаем необходимые модули
const express = require("express");   // веб-фреймворк
const crypto = require("crypto");     // для генерации уникальных идентификаторов (UUID)

// ----- Инициализация приложения -----
const app = express();

// Middleware для парсинга JSON в теле запроса (для POST, PUT, PATCH)
app.use(express.json());

// Раздача статических файлов из папки "public" (CSS, JS, HTML)
app.use(express.static("public"));

// ----- База данных в памяти (массив пользователей) -----
// Здесь хранятся пользователи. В реальном проекте это была бы настоящая БД.
const users = [
    {
        id: 1,
        email: "admin@proxeris.com",
        full_name: "Admin User",
        user_type_id: 1,
        is_active: 1,
        last_login_at: "2026-04-29 18:00:00",
        created_at: "2026-04-29 17:36:48",
        metadata: { role: "superadmin", department: "IT" }
    },
    {
        id: 2,
        email: "manager@proxeris.com",
        full_name: "Manager User",
        user_type_id: 2,
        is_active: 1,
        last_login_at: null,
        created_at: "2026-04-29 17:36:48",
        metadata: null
    },
    {
        id: 3,
        email: "user1@samtech.uz",
        full_name: "Ali Valiyev",
        user_type_id: 2,
        is_active: 1,
        last_login_at: null,
        created_at: "2026-04-29 17:36:48",
        metadata: null
    },
    {
        id: 4,
        email: "user2@samtech.uz",
        full_name: "John Smith",
        user_type_id: 2,
        is_active: 1,
        last_login_at: null,
        created_at: "2026-04-29 17:36:48",
        metadata: null
    }
];

// ----- Вспомогательная функция для поиска индекса пользователя по id -----
// Принимает id (число или строку) и возвращает индекс в массиве, либо -1
const findUserIndex = (id) => users.findIndex(u => u.id == id);

// ----- 1. GET /api/users - получить всех пользователей -----
// Используется для отображения списка (например, в админке)
app.get("/api/users", (req, res) => {
    res.json(users);
});

// ----- 2. GET /api/users/:id - получить одного пользователя по ID -----
// Например, GET /api/users/2 вернёт менеджера
app.get("/api/users/:id", (req, res) => {
    const id = req.params.id;                 // извлекаем ID из URL
    const user = users.find(u => u.id == id); // ищем пользователя
    if (user) {
        res.json(user);
    } else {
        // если не найден - статус 404
        res.status(404).json({ error: "User not found" });
    }
});

// ----- 3. POST /api/users - добавить нового пользователя -----
// Тело запроса должно содержать поля: email, full_name, user_type_id
// Пример: { "email": "new@example.com", "full_name": "New User", "user_type_id": 2 }
app.post("/api/users", (req, res) => {
    const { email, full_name, user_type_id } = req.body;

    // Валидация: обязательные поля
    if (!email || !full_name || !user_type_id) {
        return res.status(400).json({
            error: "Missing required fields: email, full_name, user_type_id"
        });
    }

    // Проверяем, не занят ли email (опционально)
    const existing = users.find(u => u.email === email);
    if (existing) {
        return res.status(409).json({ error: "Email already exists" });
    }

    // Создаём нового пользователя с автоматически генерируемым ID и датами
    const newUser = {
        id: users.length + 1,                     // простой автоинкремент (можно crypto.randomUUID())
        email,
        full_name,
        user_type_id,
        is_active: 1,                             // по умолчанию активен
        last_login_at: null,
        created_at: new Date().toISOString().slice(0, 19).replace('T', ' '), // текущая дата в формате SQL
        metadata: null
    };

    users.push(newUser);
    // 201 Created - стандартный код для успешного создания ресурса
    res.status(201).json(newUser);
});

// ----- 4. DELETE /api/users/:id - удалить пользователя -----
app.delete("/api/users/:id", (req, res) => {
    const id = req.params.id;
    const index = findUserIndex(id);

    if (index !== -1) {
        const deleted = users.splice(index, 1)[0];
        // Возвращаем удалённого пользователя (можно также вернуть 204 No Content)
        res.json(deleted);
    } else {
        res.status(404).json({ error: "User not found" });
    }
});

// ----- 5. PUT /api/users/:id - полное обновление пользователя -----
// Заменяет все поля, кроме id и created_at. Требует наличия всех обязательных полей.
app.put("/api/users/:id", (req, res) => {
    const id = req.params.id;
    const index = findUserIndex(id);

    if (index === -1) {
        return res.status(404).json({ error: "User not found" });
    }

    const { email, full_name, user_type_id, is_active, metadata } = req.body;
    // Проверяем наличие обязательных полей
    if (!email || !full_name || !user_type_id) {
        return res.status(400).json({
            error: "Missing required fields: email, full_name, user_type_id"
        });
    }

    // Обновляем пользователя, сохраняя старые id и created_at
    const updatedUser = {
        ...users[index],               // старые данные (id, created_at)
        email,
        full_name,
        user_type_id,
        is_active: is_active !== undefined ? is_active : users[index].is_active,
        metadata: metadata !== undefined ? metadata : users[index].metadata,
        // last_login_at обычно не обновляется через PUT, оставляем как есть
        last_login_at: users[index].last_login_at
    };

    users[index] = updatedUser;
    res.json(updatedUser);
});

// ----- 6. (Опционально) PATCH /api/users/:id - частичное обновление -----
// Обновляет только переданные поля. Более гибкий, чем PUT.
app.patch("/api/users/:id", (req, res) => {
    const id = req.params.id;
    const index = findUserIndex(id);

    if (index === -1) {
        return res.status(404).json({ error: "User not found" });
    }

    const allowedUpdates = ['email', 'full_name', 'user_type_id', 'is_active', 'metadata'];
    const updates = req.body;

    // Применяем только те поля, которые разрешены и присутствуют в запросе
    for (const key of allowedUpdates) {
        if (updates[key] !== undefined) {
            users[index][key] = updates[key];
        }
    }

    res.json(users[index]);
});

// ----- Запуск сервера -----
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Сервер запущен на http://localhost:${PORT}`);
    console.log(`📋 Доступные эндпоинты:`);
    console.log(`   GET    /api/users           - список всех пользователей`);
    console.log(`   GET    /api/users/:id       - получить пользователя по ID`);
    console.log(`   POST   /api/users           - добавить пользователя`);
    console.log(`   PUT    /api/users/:id       - полностью обновить пользователя`);
    console.log(`   PATCH  /api/users/:id       - частично обновить пользователя`);
    console.log(`   DELETE /api/users/:id       - удалить пользователя`);
});