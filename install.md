
```` bash
# Получить всех пользователей
curl http://localhost:3000/api/users

# Получить пользователя с id=2
curl http://localhost:3000/api/users/2

# Добавить нового пользователя
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","full_name":"Test User","user_type_id":2}'

# Обновить пользователя (полностью)
curl -X PUT http://localhost:3000/api/users/5 \
  -H "Content-Type: application/json" \
  -d '{"email":"updated@example.com","full_name":"Updated Name","user_type_id":1,"is_active":0}'

# Частично обновить (PATCH)
curl -X PATCH http://localhost:3000/api/users/5 \
  -H "Content-Type: application/json" \
  -d '{"full_name":"New Name"}'

# Удалить пользователя
curl -X DELETE http://localhost:3000/api/users/5
````