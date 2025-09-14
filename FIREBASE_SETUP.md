# Firebase Setup Guide

This guide will walk you through setting up Firebase for the image downloader/uploader project.

## Step 1: Create a Firebase Project

1. **Go to Firebase Console**
   - Visit [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Sign in with your Google account

2. **Create a New Project**
   - Click "Create a project" or "Add project"
   - Enter a project name (e.g., "image-downloader")
   - Click "Continue"

3. **Configure Google Analytics (Optional)**
   - You can enable or disable Google Analytics
   - For this project, it's not required, so you can disable it
   - Click "Create project"

4. **Wait for Project Creation**
   - Firebase will create your project (takes a few minutes)
   - Click "Continue" when ready

## Step 2: Enable Firebase Storage

1. **Navigate to Storage**
   - In your Firebase project dashboard
   - Click on "Storage" in the left sidebar
   - If you don't see it, click "Build" to expand the menu

2. **Get Started with Storage**
   - Click "Get started"
   - Choose "Start in test mode" (for development)
   - Select a location for your storage bucket (choose closest to your location)
   - Click "Next"

3. **Configure Storage Rules (Optional)**
   - For development, you can keep the default rules
   - Click "Next" and then "Done"

## Step 3: Create a Service Account

1. **Go to Project Settings**
   - Click the gear icon (⚙️) next to "Project Overview"
   - Select "Project settings"

2. **Navigate to Service Accounts**
   - Click on the "Service accounts" tab
   - You should see "Firebase Admin SDK" section

3. **Generate New Private Key**
   - Click "Generate new private key"
   - A dialog will appear warning you about the key
   - Click "Generate key"
   - A JSON file will be downloaded to your computer

## Step 4: Extract Credentials from JSON

The downloaded JSON file will look like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id-12345",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-abc123@your-project-id-12345.iam.gserviceaccount.com",
  "client_id": "123456789012345678901",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-abc123%40your-project-id-12345.iam.gserviceaccount.com"
}
```

**Extract these values:**
- `project_id` → `FIREBASE_PROJECT_ID`
- `private_key` → `FIREBASE_PRIVATE_KEY`
- `client_email` → `FIREBASE_CLIENT_EMAIL`

## Step 5: Get Storage Bucket Name

1. **Find Storage Bucket Name**
   - Go to Storage in your Firebase console
   - Click on "Files" tab
   - Look at the URL or the bucket name shown
   - It will be something like: `your-project-id-12345.appspot.com`

2. **Alternative Method**
   - In Project Settings → General tab
   - Look for "Storage bucket" in the "Your project" section

## Step 6: Configure Your .env File

1. **Copy the example file**
   ```bash
   cp env.example .env
   ```

2. **Edit .env with your Firebase credentials**
   ```env
   # Firebase Configuration
   FIREBASE_PROJECT_ID=your-project-id-12345
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-abc123@your-project-id-12345.iam.gserviceaccount.com
   FIREBASE_STORAGE_BUCKET=your-project-id-12345.appspot.com
   ```

## Step 7: Test Your Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Test with a simple keyword**
   ```bash
   node index.js "test"
   ```

3. **Check Firebase Storage**
   - Go to Firebase Console → Storage → Files
   - You should see a new `images/` folder with your downloaded images

## Troubleshooting

### Common Issues

1. **"Firebase project not found"**
   - Double-check your `FIREBASE_PROJECT_ID`
   - Make sure there are no extra spaces or quotes

2. **"Invalid private key"**
   - Ensure the private key includes `\n` characters for line breaks
   - The key should be wrapped in quotes in your .env file

3. **"Permission denied"**
   - Make sure the service account has Storage Admin permissions
   - Check that Storage is enabled in your Firebase project

4. **"Storage bucket not found"**
   - Verify your `FIREBASE_STORAGE_BUCKET` name
   - Make sure Storage is properly initialized

### Security Best Practices

1. **Never commit your .env file**
   - Add `.env` to your `.gitignore`
   - Keep your service account JSON file secure

2. **Use environment-specific service accounts**
   - Create separate service accounts for development/production
   - Rotate keys regularly

3. **Restrict service account permissions**
   - Only grant necessary permissions (Storage Admin for this project)
   - Don't use overly broad permissions

## Storage Rules (Optional)

If you want to make your images publicly accessible, you can update your Storage rules:

1. Go to Storage → Rules
2. Replace the default rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;  // Public read access
      allow write: if request.auth != null;  // Only authenticated users can write
    }
  }
}
```

3. Click "Publish"

## Next Steps

Once Firebase is set up:

1. Get your Pexels API key from [pexels.com/api](https://www.pexels.com/api/)
2. Get your Unsplash access key from [unsplash.com/developers](https://unsplash.com/developers)
3. Add these to your `.env` file
4. Run the image downloader!

## Need Help?

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Storage Guide](https://firebase.google.com/docs/storage)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
