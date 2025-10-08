# VibeWallpaper Web Admin

A React TypeScript web application for managing the VibeWallpaper API and wallpaper collection.

## 🚀 Features

- **Authentication**: Firebase Authentication with Google Sign-In
- **Dashboard**: Overview of wallpaper collection statistics
- **Download Manager**: Download new wallpapers from Pexels and Pixabay
- **Dynamic Wallpapers**: Time-based wallpaper management
- **Categories**: Category management and statistics
- **Real-time Updates**: Live data with React Query
- **Responsive Design**: Material-UI components

## 🛠️ Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the environment example file:

```bash
cp env.example .env
```

Update `.env` with your Firebase configuration:

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id

# API Configuration
REACT_APP_API_URL=http://localhost:3000/api/v1
```

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Authentication** → **Sign-in method**
4. Enable **Google** provider
5. Add your domain to authorized domains
6. Go to **Project Settings** → **General**
7. Copy the Firebase configuration values to your `.env` file

### 4. Start Development Server

```bash
npm start
```

The app will be available at `http://localhost:3000`

## 📱 Usage

### Authentication

1. Click "Sign in with Google"
2. Complete Google authentication
3. You'll be redirected to the dashboard

### Dashboard

- View total wallpapers, categories, and download statistics
- Monitor dynamic wallpaper distribution by time period
- Check system status

### Download Manager

#### Regular Wallpapers
1. Enter a category (e.g., "nature", "city")
2. Enter a keyword (e.g., "mountain landscape")
3. Set maximum images (1-50)
4. Choose source (Pexels, Pixabay, or Both)
5. Click "Download Wallpapers"

#### Dynamic Wallpapers
1. Select time period:
   - **Morning (6:00-12:00)**: Sunrise, morning light themes
   - **Afternoon (12:00-18:00)**: Bright, energetic themes
   - **Evening (18:00-22:00)**: Sunset, golden hour themes
   - **Night (22:00-6:00)**: Dark, night sky themes
2. Set maximum images
3. Choose source
4. Click "Download Dynamic Wallpapers"

## 🔧 API Integration

The app communicates with the VibeWallpaper API using:

- **Authentication**: Firebase ID tokens sent as Bearer tokens
- **Real-time Data**: React Query for caching and synchronization
- **Error Handling**: Comprehensive error states and user feedback

### API Endpoints Used

- `GET /api/v1/wallpapers` - Fetch wallpapers
- `POST /api/v1/wallpapers/download` - Download new wallpapers
- `GET /api/v1/dynamic-wallpapers/{timePeriod}` - Fetch dynamic wallpapers
- `POST /api/v1/dynamic-wallpapers/{timePeriod}/download` - Download dynamic wallpapers
- `GET /api/v1/categories` - Fetch categories
- `GET /api/v1/categories/stats` - Fetch statistics

## 🎨 UI Components

Built with Material-UI (MUI) components:

- **Layout**: Responsive sidebar navigation
- **Cards**: Statistics and content display
- **Forms**: Download configuration forms
- **Alerts**: Success/error notifications
- **Loading States**: Progress indicators

## 🔐 Security

- **Firebase Authentication**: Secure Google OAuth
- **JWT Tokens**: API authentication with Firebase ID tokens
- **Protected Routes**: Authentication required for admin functions
- **CORS**: Configured for secure cross-origin requests

## 📦 Build for Production

```bash
npm run build
```

This creates a `build` folder with optimized production files.

## 🚀 Deployment

### Vercel (Recommended)

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Configure environment variables in Vercel dashboard

### Netlify

1. Build the project: `npm run build`
2. Deploy the `build` folder to Netlify
3. Configure environment variables in Netlify dashboard

### Firebase Hosting

1. Install Firebase CLI: `npm i -g firebase-tools`
2. Run: `firebase init hosting`
3. Build: `npm run build`
4. Deploy: `firebase deploy`

## 🔧 Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main app layout
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── hooks/              # Custom React hooks
│   └── useApi.ts       # API integration hooks
├── pages/              # Page components
│   ├── Dashboard.tsx
│   ├── DownloadManager.tsx
│   └── Login.tsx
├── services/           # API services
│   └── apiService.ts   # API client
├── firebase.ts         # Firebase configuration
└── App.tsx            # Main app component
```

## 🐛 Troubleshooting

### Common Issues

1. **Firebase Authentication Error**
   - Check Firebase configuration in `.env`
   - Ensure Google provider is enabled
   - Verify authorized domains

2. **API Connection Error**
   - Check `REACT_APP_API_URL` in `.env`
   - Ensure API server is running
   - Check CORS configuration

3. **Build Errors**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check TypeScript errors
   - Verify all environment variables are set

## 📄 License

This project is part of the VibeWallpaper ecosystem.