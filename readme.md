# Tasks Management API
It provides user registration and cookie-based JWT authentication, profile management, and per-user task management (CRUD, filtering by status, and sorting by due date). Every task is scoped to its owner, so users can only read or modify their own tasks.

## Key Features

### User Management API
- **Register:** Register a new user.
- **Login:** Authenticate a user and receive a JWT in an httpOnly cookie that expires with the token.
- **Logout:** Clear the login cookie.
- **Get Profile:** Retrieve the current user's profile.
- **Update Profile:** Update the current user's username and/or email.
- **Change Password:** Change the current user's password.

### Task Management API
- **Create Task:** Create a new task.
- **Get All Tasks:** Retrieve all tasks owned by the current user.
- **Get Task By ID:** Retrieve a task by its ID.
- **Update Task:** Update a task's details.
- **Delete Task:** Delete a task by its ID.
- **Filter Tasks:** Filter tasks by status ("TODO", "PROGRESS", "COMPLETED").
- **Sort Tasks:** Sort tasks by due date ("asc" or "desc").
- **Assign Task:** Retrieve the most overdue task that is not completed yet.

The full request and response contracts are in the OpenAPI specs: [`docs/user-management.json`](docs/user-management.json) and [`docs/task-management.json`](docs/task-management.json).

## How to Run

### With Docker

```bash
# Requires Docker with Docker Compose v2.

# Clone the repository
git clone https://github.com/ZeniErynt/task-management-rest-api.git
cd task-management-rest-api

# Create the environment file from the template
cp .env.example .env

# Generate a secret key, then paste it as TOKEN_SECRET_KEY in .env
openssl rand -hex 32

# Start MySQL, run the database migrations, and start the API on http://localhost:3000
# DATABASE_URL is set by docker-compose.yml, no need to change it in .env
docker compose up -d --build

# Follow the API logs
docker compose logs -f app

# Stop all services (add -v to also delete the database volume)
docker compose down
```

### Without Docker

```bash
# Requires Node.js 26 and a running MySQL 8 instance.

# Clone the repository
git clone https://github.com/ZeniErynt/task-management-rest-api.git
cd task-management-rest-api

# Create the environment file from the template
cp .env.example .env

# Generate a secret key, then paste it as TOKEN_SECRET_KEY in .env
openssl rand -hex 32

# Point DATABASE_URL in .env to your MySQL database, for example:
# DATABASE_URL="mysql://<user>:<password>@localhost:3306/task_management"

# Install the dependencies
npm install

# Apply the database migrations and generate the Prisma client
npx prisma migrate deploy
npx prisma generate

# Compile the project and start the server on http://localhost:3000
npm run build
npm run start
```

## How to Test

Unit tests replace the database with fakes, so they need no MySQL. Integration tests call the real API through a real MySQL database, and they create and delete test users (`example`, `newusername`) and tasks (`Task 1`), so always point them to a separate test database.

### Unit Tests

```bash
# Requires Node.js 26. No database or .env needed.

# Install the dependencies and generate the Prisma client
npm install
npx prisma generate

# Run the unit tests
npm run test:unit
```

### Integration Tests With Docker

```bash
# Requires Node.js 26 and Docker with Docker Compose v2. MySQL runs in Docker, the tests run on your machine.

# Install the dependencies and generate the Prisma client
npm install
npx prisma generate

# Create the environment file, the tests read TOKEN_SECRET_KEY and EXPIRES_IN from it
cp .env.example .env

# Start only the MySQL service (published on localhost:3307)
docker compose up -d --wait db

# Create a separate test database and apply the migrations to it
docker compose exec db mysql -uroot -proot -e "CREATE DATABASE IF NOT EXISTS task_management_test"
DATABASE_URL="mysql://root:root@localhost:3307/task_management_test" npx prisma migrate deploy

# Run the integration tests against the test database
DATABASE_URL="mysql://root:root@localhost:3307/task_management_test" npm run test:integration

# Stop MySQL when you are done
docker compose stop db
```

### Integration Tests Without Docker

```bash
# Requires Node.js 26 and a running MySQL 8 instance.

# Install the dependencies and generate the Prisma client
npm install
npx prisma generate

# Create the environment file, the tests read TOKEN_SECRET_KEY and EXPIRES_IN from it
cp .env.example .env

# Create a separate test database
mysql -u <user> -p -e "CREATE DATABASE IF NOT EXISTS task_management_test"

# Apply the migrations to the test database
DATABASE_URL="mysql://<user>:<password>@localhost:3306/task_management_test" npx prisma migrate deploy

# Run the integration tests against the test database
DATABASE_URL="mysql://<user>:<password>@localhost:3306/task_management_test" npm run test:integration
```

### All Tests With Coverage

```bash
# Set up the test database first, with or without Docker as shown above.

# Run the unit and integration tests together and print the coverage report
# The run fails if coverage drops below 100%, the HTML report is written to coverage/lcov-report/index.html
DATABASE_URL="mysql://root:root@localhost:3307/task_management_test" npm run test:coverage

# Or run both suites without coverage
DATABASE_URL="mysql://root:root@localhost:3307/task_management_test" npm test
```

### Type Check

```bash
# Jest only strips the types, so type errors in src/ and test/ are checked separately
npm run typecheck
```
