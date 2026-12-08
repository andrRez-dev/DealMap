# DealMap

**DealMap** is a web application designed to help users discover, explore, and manage offers and deals based on their location and product preferences.

\<!-- Add project logo or screenshot here -->

---

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Requirements](#requirements)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

---

## About the Project

DealMap is a web-based platform that allows users to discover offers and deals through an interactive, location-oriented approach.

The project aims to simplify the process of finding relevant offers by combining product information, categories, and geographical data.

### Project Goals

- Provide a convenient way to discover available offers.
- Organize offers by categories and products.
- Utilize geographical data to support location-based functionality.
- Provide an intuitive and responsive user interface.
- Maintain a scalable and maintainable application architecture.

## Features

\<!-- Update this section according to implemented functionality -->

- [ ] User registration and authentication.
- [ ] User profile management.
- [ ] Browse offers and products.
- [ ] Search and filter offers.
- [ ] Browse offers by category.
- [ ] Location-based offer discovery.
- [ ] Create and manage offers.
- [ ] Interactive map integration.
- [ ] Responsive user interface.

## Technology Stack

| Component               | Technology     |
| ----------------------- | -------------- |
| Frontend                | React          |
| Programming Language    | TypeScript     |
| Frontend Build Tool     | Vite           |
| Backend                 | Laravel (PHP)  |
| Database                | PostgreSQL     |
| Geospatial Extension    | PostGIS        |
| Web Server              | Nginx          |
| Containerization        | Docker         |
| Container Orchestration | Docker Compose |

## Architecture

DealMap follows a client-server architecture.

**Frontend**

- Provides the user interface.
- Handles user interactions and application state.
- Communicates with the backend through HTTP API requests.

**Backend**

- Handles business logic and data processing.
- Provides REST API endpoints.
- Manages authentication and authorization.
- Performs database operations.

**Database**

- Stores users, products, offers, and related information.
- Uses PostgreSQL with PostGIS for geographical operations.

**Infrastructure**

- Docker Compose manages application services.
- Nginx acts as the web server and reverse proxy.

## Requirements

Before running the project, make sure the following software is installed:

- Docker Engine or Docker Desktop.
- Docker Compose v2.
- Git.

For local development without Docker, you may also need:

- PHP (compatible with the Laravel version used).
- Composer.
- Node.js and npm.
- PostgreSQL with PostGIS.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/andrRez-dev/DealMap.git
cd DealMap
```

### 2. Configure environment variables

Create the required environment files based on the provided examples:

```bash
cp .env.example .env
```

Repeat this process for frontend or other services if separate environment files are required.

Configure the database connection, application settings, and other required variables.

### 3. Build Docker containers

```bash
docker compose build
```

### 4. Start the application

```bash
docker compose up -d
```

### 5. Initialize the backend

Run the required Laravel initialization commands:

```bash
docker compose exec backend composer install
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate
```

If the project uses database seeders:

```bash
docker compose exec backend php artisan db:seed
```

> Note: Run initialization commands only when required by the current project setup. Some steps may already be handled by Docker entrypoint scripts.

## Environment Configuration

The following table describes typical configuration variables.

| Variable        | Description             |
| --------------- | ----------------------- |
| `APP_NAME`      | Application name        |
| `APP_ENV`       | Application environment |
| `APP_KEY`       | Laravel application key |
| `APP_DEBUG`     | Debug mode              |
| `APP_URL`       | Backend application URL |
| `DB_CONNECTION` | Database driver         |
| `DB_HOST`       | Database hostname       |
| `DB_PORT`       | Database port           |
| `DB_DATABASE`   | Database name           |
| `DB_USERNAME`   | Database username       |
| `DB_PASSWORD`   | Database password       |

Additional frontend and service-specific variables may be required.

**Important:** Never commit `.env` files, API keys, passwords, or other sensitive credentials to the repository.

## Running the Application

To start all services:

```bash
docker compose up -d
```

To stop all services:

```bash
docker compose down
```

To rebuild containers:

```bash
docker compose up -d --build
```

To view running containers:

```bash
docker compose ps
```

To view application logs:

```bash
docker compose logs -f
```

To view logs for a specific service:

```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f webserver
docker compose logs -f database
```

> Database service names may differ depending on the Docker Compose configuration.

## Project Structure

```text
DealMap/
│
├── backend/              # Laravel application
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   ├── routes/
│   └── ...
│
├── frontend/             # React + TypeScript application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── ...
│   └── ...
│
├── docker/               # Docker-related configuration
├── docker-compose.yml    # Docker Compose configuration
├── .env.example          # Example environment configuration
└── README.md
```

*The structure above is illustrative. Adjust it to match the actual repository layout.*

## API Documentation

The backend exposes HTTP API endpoints used by the frontend.

API responsibilities include:

- Authentication and user management.
- Product and category management.
- Offer creation and retrieval.
- Offer filtering and searching.
- Geographical queries.

The documentation for API is provided by link:
[http://localhost:8000/docs/api#/](http://localhost:8000/docs/api#/) in case of launcing project with Docker

## Testing

Run backend tests:

```bash
docker compose exec backend php artisan test
```

Frontend tests (if configured):

```bash
cd frontend
npm install
npm run test
```

Additional integration and end-to-end tests can be added depending on the project requirements.

## Development

### Backend

```bash
docker compose exec backend php artisan
```

### Frontend

Install dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Build the production frontend:

```bash
npm run build
```

## Authors

**DealMap Development Team**

- Andrii Riezvyi
- Raul Nik-Zade
- Bohdan Tailakov
- Oleksandr Korshakov


GitHub Repository: [https://github.com/andrRez-dev/DealMap](https://github.com/andrRez-dev/DealMap)
