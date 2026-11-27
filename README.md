# ClosetCycle — Complete Full Stack Project

A clothing marketplace for buying, renting and donating pre-loved clothes.

## Technology
- Frontend: React + Vite + React Router
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- Styling: CSS

## Requirements
Install Node.js (LTS) and MongoDB Community Server, or use a MongoDB Atlas connection string.

## 1. Configure the backend
Open a terminal in the `server` folder and run:
```bash
npm install
```
Create a file named `.env` inside `server` (same level as `server.js`) and paste:
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/closetcycle
JWT_SECRET=change_this_to_a_long_random_secret
CLIENT_URL=http://localhost:5173
```
If you use MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

Start the backend:
```bash
npm run dev
```
Expected message: `ClosetCycle API running on port 5001` and `MongoDB connected`.

## 2. Configure the frontend
Open a second terminal in the `client` folder and run:
```bash
npm install
```
Create `client/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```
Start the frontend:
```bash
npm run dev
```
Open the URL shown by Vite (normally http://localhost:5173).

## 3. Create an admin account
1. Register normally in the app.
2. Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017`.
3. Open database `closetcycle`, collection `users`.
4. Find your account document and change/add:
   `"role": "admin"`
5. Save the document, then log out and log in again.
6. The Admin link will appear in the navigation.

Do not make every user an admin. Only promote the account that should manage the platform.

## Main features
- Signup and login
- Marketplace showing approved listings
- Search and category/type filters
- Buy, Rent and Donate request actions
- My Listings: create, edit and delete your own listings
- Admin Dashboard: view users and all listings, approve/reject/delete listings
- Requests: view requests made by you and requests received for your listings
- Responsive layout

## Notes
- New listings are submitted as `pending` and appear in the public marketplace after admin approval.
- For a classroom/demo project, Buy/Rent/Donate actions create requests; this project does not process real payments or shipping.
- Images use an image URL. Use a publicly accessible image URL.
- If port 5001 is already in use, stop the old server process or change `PORT` in `server/.env` and update `VITE_API_URL` in `client/.env` to match.
