# School/College Attendance Management System

A web-based application for managing students, recording attendance, and monitoring attendance records.

## 1. Technology Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js and Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Token (JWT)
- **Password Security:** bcryptjs

## 2. Requirements

- Node.js (LTS version)
- MongoDB (local installation or MongoDB Atlas)
- Visual Studio Code
- Web browser

## 3. Installation and Setup

1. Open the project folder in Visual Studio Code.
2. Open the terminal.
3. Install the required dependencies:

```bash
npm install
```

4. Create a `.env` file in the root project folder.
5. Add the following configuration:

```env
MONGO_URI=mongodb://127.0.0.1:27017/attendanceDB
JWT_SECRET=replace_with_a_long_random_secret
ADMIN_PASSWORD=YourStrongPassword123
PORT=5001
```

For MongoDB Atlas, replace the `MONGO_URI` with your Atlas connection string.

6. Create the initial administrator account:

```bash
npm run create-admin
```

7. Start the development server:

```bash
npm run dev
```

8. Open the application in your browser:

**http://localhost:5001**

## 4. Administrator Login Details

- **Admin Email:** admin@gmail.com
- **Admin Password:** The password configured in the `ADMIN_PASSWORD` variable in the `.env` file.

**Note:** The admin account must be created using `npm run create-admin` before logging in. Your `createAdmin.js` script must also use `admin@gmail.com` as the administrator email.

## 5. MongoDB Database

The application uses MongoDB to store attendance-related information.

**Database Name:** `attendanceDB`

The database contains the following collections:

- **users:** Stores user account information, email, password hash, and role.
- **students:** Stores student information.
- **attendances:** Stores student attendance records.

Collections are created automatically when documents are first inserted.

You can view the database using MongoDB Compass or MongoDB Atlas.

## 6. API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a teacher or student |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/admin-create-user` | Admin creates a user account |

### Student Management

| Method | Endpoint | Description