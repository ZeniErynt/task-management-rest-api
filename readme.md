# Tasks Management API
It provides user registration and cookie-based JWT authentication, profile management, and per-user task management (CRUD, filtering by status, and sorting by due date). Every task is scoped to its owner, so users can only read or modify their own tasks. (note: dont deploy to prod real traffic)

## Key Features

### User Management API
- **Register:** Register a new user.
- **Login:** Authenticate a user and receive a JWT in an httpOnly cookie.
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
- **Assign Task:** Retrieve a past-due task that is not completed yet.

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
