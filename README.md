
# Property REST API

A REST API for managing real estate properties,
developed using Node.js, Express and PostgreSQL.

## Technologies
- JavaScript
- Node.js
- Express.js
- PostgreSQL
- Vitest
- Supertest
- Docker and Docker Compose

## Features
- Create properties
- Retrieve properties
- Update property prices
- Delete properties
- Input validation
- Automated API testing
- Containerized deployment

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/properties | Get all properties |
| GET | /api/properties/:id | Get one property |
| POST | /api/properties | Create property |
| PATCH | /api/properties/:id | Update price |
| DELETE | /api/properties/:id | Delete property |

## Run with Docker

Create a local `.env.docker` file with:

POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_local_password
POSTGRES_DB=real_estate_docker

Start the application:

docker compose --env-file .env.docker up --build -d

API: http://localhost:3001

## Automated Tests

Use a separate test PostgreSQL database.

Run:

npm test
