# Amma Food Java Backend

This folder contains a Spring Boot backend that connects to MySQL and exposes basic authentication/profile APIs.

## Setup

1. Install Java 17 and Maven.
2. Create a MySQL database:
   ```sql
   CREATE DATABASE ammafood;
   CREATE USER 'ammauser'@'localhost' IDENTIFIED BY 'password';
   GRANT ALL PRIVILEGES ON ammafood.* TO 'ammauser'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Update `src/main/resources/application.properties` with your MySQL username/password and database URL.

## Run

From the `backend` folder:

```bash
mvn spring-boot:run
```

## API Endpoints

- `POST /api/auth/register` — register a new user profile
- `POST /api/auth/login` — login with `email` and `password`
- `GET /api/profile/{id}` — fetch profile by user id
- `GET /api/profile?email={email}` — fetch profile by email
- `PUT /api/profile/{id}` — update profile fields

## Notes

- Passwords are stored hashed with BCrypt.
- The app uses `spring.jpa.hibernate.ddl-auto=update` to create the schema automatically.
- Use the front-end to call these endpoints once the backend is running.
