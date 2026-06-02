# RoomKhata

RoomKhata is a Triple Sharing Room Expense Management System for three students living in a shared room. It tracks shared expenses, compares contributions and generates fair settlement suggestions automatically.

## Features

- Add, view, update and delete up to three roommate profiles.
- Store student mobile numbers and room numbers.
- Create, view, update and delete categorized expenses.
- Search expenses by short description.
- Filter expenses by student, category and month.
- Compare total room spending and equal per-student share.
- Show who should receive money and who needs to pay.
- Generate final debtor-to-creditor settlement suggestions.
- Review monthly totals, student-wise contributions and monthly settlements.
- View category-wise totals and recent expenses.
- Use responsive Bootstrap UI, flash messages, loading states and delete confirmations.
- Monitor deployment availability with `GET /health`.

## Tech Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- EJS and ejsMate
- Bootstrap 5 and Bootstrap Icons
- method-override
- express-session
- connect-mongo
- connect-flash
- dotenv

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file based on `.env.example`.
3. Add your MongoDB connection string and a strong session secret.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the local URL printed by the server.

## Environment Variables

```env
MONGO_URI=<your-mongodb-connection-string>
SESSION_SECRET=<your-strong-random-session-secret>
NODE_ENV=development
```

`PORT` is optional locally. Render supplies it automatically. The app reads MongoDB and session credentials only from environment variables. Never commit the `.env` file.

## Render Deployment

1. Push the project code to GitHub.
2. In Render, create a **New Web Service**.
3. Connect the GitHub repository.
4. Select the **Node** environment.
5. Use the following commands:
   ```text
   Build Command: npm install
   Start Command: npm start
   ```
6. Add these environment variables:
   ```env
   MONGO_URI=<your-production-mongodb-uri>
   SESSION_SECRET=<your-production-session-secret>
   NODE_ENV=production
   ```
7. Deploy the service.
8. Verify the deployment using the `/health` endpoint. It should return:
   ```json
   { "status": "ok" }
   ```

## Production Notes

- The server listens on `process.env.PORT || 3000`.
- MongoDB credentials are read from `process.env.MONGO_URI`.
- Session credentials are read from `process.env.SESSION_SECRET`.
- Production cookies use secure transport behind Render's proxy.
- `node_modules` and `.env` are excluded through `.gitignore`.
