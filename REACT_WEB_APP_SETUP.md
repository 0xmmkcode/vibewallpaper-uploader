# VibeWallpaper React Web App Setup Guide

This guide will help you set up the React web application for managing your VibeWallpaper API.

## 🎯 **What You're Getting**

A complete React TypeScript web application with:
- ✅ **Firebase Authentication** (Google Sign-In)
- ✅ **JWT Token Authentication** for API calls
- ✅ **Dashboard** with statistics
- ✅ **Download Manager** for wallpapers
- ✅ **Dynamic Wallpaper Management**
- ✅ **Real-time Data** with React Query
- ✅ **Material-UI** responsive design

## 🚀 **Quick Setup**

### 1. **Install Dependencies**

```bash
cd vibewallpaper-web
npm install
```

### 2. **Firebase Configuration**

#### A. Get Firebase Config
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your existing project (same as your API)
3. Go to **Project Settings** → **General**
4. Scroll down to "Your apps" section
5. Click **Add app** → **Web** (</>) 
6. Register app with name: `vibewallpaper-web`
7. Copy the config values

#### B. Enable Google Authentication
1. Go to **Authentication** → **Sign-in method**
2. Click **Google** → **Enable**
3. Add your domain to **Authorized domains**:
   - `localhost` (for development)
   - Your production domain (for deployment)

#### C. Create Environment File
```bash
cd vibewallpaper-web
cp env.example .env
```

Update `.env` with your Firebase config:
```env
REACT_APP_FIREBASE_API_KEY=AIzaSyC...
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef
REACT_APP_API_URL=http://localhost:3000/api/v1
```

### 3. **Start the Application**

```bash
npm start
```

Visit: `http://localhost:3000`

## 🔐 **Authentication Flow**

### **How It Works:**
1. **User clicks "Sign in with Google"**
2. **Firebase handles Google OAuth**
3. **Firebase returns ID token**
4. **App stores token and sends to API**
5. **API verifies token with Firebase**
6. **User gets access to admin features**

### **Security Features:**
- ✅ **Firebase ID Tokens** (JWT)
- ✅ **Token expiration handling**
- ✅ **Protected routes**
- ✅ **Automatic token refresh**

## 📱 **App Features**

### **Dashboard**
- 📊 **Statistics**: Total wallpapers, categories, downloads
- 🕐 **Time Period Stats**: Dynamic wallpaper distribution
- 🟢 **System Status**: API health indicators

### **Download Manager**
- 🖼️ **Regular Wallpapers**: Download by category/keyword
- ⏰ **Dynamic Wallpapers**: Time-based downloads
- 🎯 **Source Selection**: Pexels, Pixabay, or Both
- 📈 **Real-time Progress**: Download status updates

### **Navigation**
- 🏠 **Dashboard**: Overview and statistics
- 📥 **Download Manager**: Download new wallpapers
- 🔄 **Auto-refresh**: Real-time data updates

## 🔧 **API Integration**

### **Authentication Headers**
```javascript
Authorization: Bearer <firebase_id_token>
```

### **API Endpoints Used**
- `GET /api/v1/wallpapers` - Fetch wallpapers
- `POST /api/v1/wallpapers/download` - Download wallpapers
- `POST /api/v1/dynamic-wallpapers/{timePeriod}/download` - Download dynamic wallpapers
- `GET /api/v1/categories/stats` - Get statistics

### **Error Handling**
- ✅ **Network errors**
- ✅ **Authentication errors**
- ✅ **Validation errors**
- ✅ **User-friendly messages**

## 🎨 **UI Components**

### **Material-UI Components**
- **AppBar**: Top navigation with user menu
- **Drawer**: Sidebar navigation
- **Cards**: Content display
- **Forms**: Download configuration
- **Alerts**: Success/error notifications
- **Loading**: Progress indicators

### **Responsive Design**
- 📱 **Mobile**: Collapsible sidebar
- 💻 **Desktop**: Full sidebar navigation
- 🎯 **Touch-friendly**: Large buttons and inputs

## 🚀 **Deployment Options**

### **Option 1: Vercel (Recommended)**
```bash
npm install -g vercel
vercel
# Follow prompts, add environment variables
```

### **Option 2: Netlify**
```bash
npm run build
# Upload build folder to Netlify
# Add environment variables in dashboard
```

### **Option 3: Firebase Hosting**
```bash
npm install -g firebase-tools
firebase init hosting
npm run build
firebase deploy
```

## 🔧 **Development**

### **Available Scripts**
```bash
npm start          # Development server
npm run build      # Production build
npm test           # Run tests
npm run eject      # Eject from CRA
```

### **Project Structure**
```
vibewallpaper-web/
├── public/                 # Static files
├── src/
│   ├── components/         # Reusable components
│   │   ├── Layout.tsx     # Main layout
│   │   └── ProtectedRoute.tsx
│   ├── contexts/          # React contexts
│   │   └── AuthContext.tsx
│   ├── hooks/             # Custom hooks
│   │   └── useApi.ts      # API integration
│   ├── pages/             # Page components
│   │   ├── Dashboard.tsx
│   │   ├── DownloadManager.tsx
│   │   └── Login.tsx
│   ├── services/          # API services
│   │   └── apiService.ts
│   ├── firebase.ts        # Firebase config
│   └── App.tsx           # Main app
├── package.json
└── README.md
```

## 🐛 **Troubleshooting**

### **Common Issues**

#### **1. Firebase Authentication Error**
```
Error: Firebase: Error (auth/unauthorized-domain)
```
**Solution**: Add your domain to Firebase authorized domains

#### **2. API Connection Error**
```
Error: Network Error
```
**Solution**: 
- Check `REACT_APP_API_URL` in `.env`
- Ensure API server is running
- Check CORS configuration

#### **3. Build Errors**
```
Error: Module not found
```
**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

#### **4. TypeScript Errors**
```
Error: Property 'xyz' does not exist
```
**Solution**: Check type definitions and imports

### **Debug Mode**
Add to `.env`:
```env
REACT_APP_DEBUG=true
```

## 📊 **Usage Examples**

### **Download Regular Wallpapers**
1. Go to **Download Manager**
2. Enter category: `nature`
3. Enter keyword: `mountain landscape`
4. Set max images: `20`
5. Select source: `Both`
6. Click **Download Wallpapers**

### **Download Dynamic Wallpapers**
1. Go to **Download Manager**
2. Select time period: **Morning (6:00-12:00)**
3. Set max images: `15`
4. Select source: `Pexels`
5. Click **Download Dynamic Wallpapers**

### **View Statistics**
1. Go to **Dashboard**
2. View total wallpapers, categories
3. Check time period distribution
4. Monitor system status

## 🔄 **Integration with Flutter App**

Your Flutter app can now:
1. **Call the same API endpoints** as the web app
2. **Use the same authentication** (Firebase)
3. **Get real-time updates** when new wallpapers are downloaded
4. **Access the same data** through the API

## 🎯 **Next Steps**

1. **Test the web app** with your API
2. **Deploy to production** (Vercel/Netlify)
3. **Integrate with Flutter app** using the same API
4. **Add more features** as needed

## 📞 **Support**

If you encounter issues:
1. Check the console for errors
2. Verify Firebase configuration
3. Ensure API server is running
4. Check environment variables

The web app provides a complete admin interface for your VibeWallpaper API! 🚀
