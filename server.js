// Подключаем модули
const express = require("express");       // фреймворк для веб-сервера
const fs = require("fs");                 // работа с файловой системой (для логов)
const path = require("path");             // формирование безопасных путей к файлам

const server = express();                 // создаём экземпляр приложения Express
const PORT = process.env.PORT || 3000;    // порт берем из переменной окружения или 3000 по умолчанию

// ----- 1. Логирование всех запросов (middleware) -----
server.use((req, res, next) => {
    // Получаем текущее время
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
    // Формируем строку лога: время, метод, URL, user-agent
    const log = `${time} ${req.method} ${req.url} ${req.get("user-agent")}`;
    console.log(log);   // выводим в консоль

    // Добавляем эту же строку в файл server.log (асинхронно, с обработкой ошибки)
    fs.appendFile("server.log", log + "\n", err => err && console.error(err));
    next();   // передаём управление следующему middleware
});

// ----- 2. Парсер данных из HTML-форм (application/x-www-form-urlencoded) -----
server.use(express.urlencoded({ extended: false }));
// extended: false – использует встроенную библиотеку querystring,
// достаточно для простых форм без вложенных объектов

// ----- 3. Явный маршрут для GET "/" (главная страница) -----
// Этот маршрут срабатывает, когда браузер запрашивает корень сайта.
server.get("/", (req, res) => {
    // Формируем полный путь к файлу index.html, который лежит в папке public
    const filePath = path.join(__dirname, "public", "index.html");

    // Отправляем файл клиенту. Второй аргумент – колбэк, который вызывается при ошибке
    res.sendFile(filePath, (err) => {
        if (err) {
            // Если файл не найден или другая ошибка – логируем и отправляем 404
            console.error("Ошибка при отправке index.html:", err);
            res.status(404).send("index.html not found");
        }
    });
});

// ----- 4. Раздача статических файлов из папки public -----
// Все файлы, которые лежат в папке public (например, about.html, style.css, script.js),
// будут автоматически отдаваться по запросу.
// Этот middleware срабатывает только если запрос не был обработан предыдущими маршрутами.
server.use(express.static(path.join(__dirname, "public")));
// Пример: запрос /about.html → сервер ищет public/about.html и отдаёт его.

// ----- 5. Обработка POST-запроса на "/" (отправка формы) -----
// Этот маршрут срабатывает, когда клиент отправляет POST-запрос на корень сайта.
// Например, при отправке формы с index.html.
server.post("/", (req, res) => {
    // Если в запросе нет тела (body) – отвечаем ошибкой 400 (Bad Request)
    if (!req.body) return res.sendStatus(400);

    // Логируем полученные данные формы в консоль
    console.log(req.body);
    // Отправляем ответ клиенту: "Имя - Возраст"
    res.send(`${req.body.userName} - ${req.body.userAge}`);
});

// ----- 6. Обработчик 404 (если ни один маршрут не подошёл) -----
// Этот middleware выполняется, если запрос не был обработан ни статикой, ни явными маршрутами.
server.use((req, res) => {
    res.status(404).send("Not Found");
});

// ----- 7. Запуск сервера -----
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));