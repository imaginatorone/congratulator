# Поздравлятор 🎉

Тестовое приложение для ведения списка дней рождения в формате **SPA** (клиент в браузере) + **REST API**.

- **Frontend:** React + Vite + TypeScript
- **Backend:** Java 21 + Spring Boot (Web, Data JPA, Validation)
- **DB:** PostgreSQL

---

## Возможности
- Просмотр **всех** дней рождения
- Просмотр **сегодняшних** и **ближайших** ДР (главная страница)
- **Добавление / редактирование / удаление** записей
- **Фото именинников**: загрузка / обновление / удаление + отображение
- Хранение данных в **PostgreSQL**

---

## Требования
- Java **21**
- PostgreSQL **15+**
- Node.js **18+**

---

## Подготовка PostgreSQL

Пример SQL для создания пользователя и базы:

```sql
CREATE USER congratulator_user WITH PASSWORD 'YOUR_PASSWORD';
CREATE DATABASE congratulator OWNER congratulator_user;
GRANT ALL PRIVILEGES ON DATABASE congratulator TO congratulator_user;
```

---

## Настройка Бэкенда

1. Скопируйте пример конфига: пример конфига:
`src/main/resources/application.example.yml → src/main/resources/application.yml`
2. В `application.yml` укажите свои параметры PostgreSQL:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/congratulator
    username: congratulator_user
    password: ПАРОЛЬ
  jpa:
    hibernate:
      ddl-auto: update
    open-in-view: false

app:
  upload-dir: upload-dir

# безопасность/ресурсы для загрузки фото
spring:
  servlet:
    multipart:
      max-file-size: 5MB
      max-request-size: 6MB
      file-size-threshold: 0
```

---

## Запуск Бэкенда (Windows)
В корне проекта:
```powershell
.\mvnw.cmd -DskipTests package
.\mvnw.cmd spring-boot:run
```
Ссылка по умолчанию: `http://localhost:5173`
## Запуск Фронтенда (Windows)
```powershell
cd frontend
npm i
npm run dev
```
Ссылка по умолчанию: `http://localhost:5173`

---

## API (кратко)
```
GET /api/people — все записи

GET /api/people/upcoming?days=30 — ближайшие (включая сегодня)

POST /api/people — добавить

PUT /api/people/{id} — редактировать

DELETE /api/people/{id} — удалить

POST /api/people/{id}/photo — загрузить/обновить фото

DELETE /api/people/{id}/photo — удалить фото```