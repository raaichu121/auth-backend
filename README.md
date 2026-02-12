# 🛡️ Full-Stack Authentication System (Node.js & MongoDB)

A production-ready backend authentication system featuring email verification, password hashing, and secure session management.

## 🚀 Features & Line-by-Line Logic

### 1. Data Modeling (`models/User.js`)
* **Strict Schema:** Defines the "Blueprint" for user data, ensuring every account has a valid email and password.
* **Security Hook (Bcrypt):** Uses a `.pre('save')` function to hash passwords before they enter the database. This ensures even database administrators cannot see plain-text passwords.

### 2. Authentication Controller (`controllers/authController.js`)
* **Register:** Unpacks user data, generates a unique `verificationToken`, and saves the user in a "locked" state.
* **Email Verification:** Compares the token from the email link with the one stored in MongoDB to "unlock" the account.
* **Login & JWT:** Validates credentials and issues a **JSON Web Token (JWT)**. This token acts as a "Digital ID Card" for secure session handling.
* **Password Reset:** Implements a time-sensitive (10-minute) token system for secure account recovery.



### 3. Automated Mailing (`utils/sendEmail.js`)
* **Nodemailer Integration:** Acts as the "Postman" of the application, connecting to an SMTP server to deliver verification and reset links to real-world inboxes.

### 4. Traffic Control (`routes/authRoutes.js`)
* **MVC Mapping:** Maps clean API endpoints (like `/api/auth/register`) to their respective controller functions to keep the code organized and scalable.

## 🛠️ Tech Stack
* **Backend:** Node.js, Express.js
* **Database:** MongoDB Atlas (Cloud)
* **Security:** Bcrypt.js (Hashing), JSON Web Tokens (Authentication)
* **Email:** Nodemailer

## ⚙️ Environment Variables (.env)
To keep the app secure, the following are stored in a hidden `.env` file:
* `MONGO_URI`: Cloud database credentials.
* `JWT_SECRET`: The private key used to sign session tokens.
* `EMAIL_USER` / `EMAIL_PASS`: Credentials for the automated mailing system.



---

## 🧪 How to Test
1. **Register:** Use Thunder Client to POST to `/api/auth/register`.
2. **Verify:** Check your email and click the verification link (or manually hit the endpoint with the token).
3. **Login:** POST credentials to `/api/auth/login` to receive your JWT access token.
