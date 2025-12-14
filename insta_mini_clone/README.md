##Instagram Mini Clone

A simple Instagram-like social media app built with React and Node.js.

 Features

- User authentication (signup/login)
- Create posts with images and captions
- Like/unlike posts
- Comment on posts
- View feed with all posts
- Clean, Instagram-inspired UI

## Tech Stack

*Frontend:*
- React
- React Router
- Axios
- CSS

*Backend:*
- Node.js
- Express
- MongoDB (Mongoose)
- JWT for authentication
- bcrypt for password hashing

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:

cd backend


2. Install dependencies:

npm install


3. Create a `.env` file in the backend directory:
```env
MONGO_URL=mongodb://localhost:27017
JWT_SECRET=your_secret_key_here
PORT=5000
```

4. Make sure MongoDB is running on your system


npm start
# or for development with auto-reload:
npm run dev


The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:

cd frontend


2. Install dependencies:

npm install


3. Start the development server:

npm start


The frontend will run on `http://localhost:3000`

## Usage

1. Start both the backend and frontend servers
2. Open your browser and go to `http://localhost:3000`
3. Sign up for a new account or log in
4. Create posts, like, and comment!

## Notes

- Make sure MongoDB is installed and running before starting the backend
- The app uses JWT tokens stored in localStorage for authentication
- Image URLs should be publicly accessible (or use a service like Cloudinary for uploads)

