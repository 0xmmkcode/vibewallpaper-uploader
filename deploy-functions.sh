#!/bin/bash

# Firebase Cloud Functions Deployment Script
# This script deploys the color assignment functions to Firebase

echo "🚀 Deploying Firebase Cloud Functions for Category Colors"
echo "=================================================="

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI is not installed. Please install it first:"
    echo "   npm install -g firebase-tools"
    exit 1
fi

# Check if user is logged in
if ! firebase projects:list &> /dev/null; then
    echo "❌ Not logged in to Firebase. Please login first:"
    echo "   firebase login"
    exit 1
fi

# Navigate to firebase-functions directory
cd firebase-functions

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Deploy functions
echo "🚀 Deploying functions..."
firebase deploy --only functions

# Check deployment status
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Functions deployed successfully!"
    echo ""
    echo "🎨 Available functions:"
    echo "   - assignColorToNewCategory (Firestore trigger)"
    echo "   - ensureCategoryHasColor (Firestore trigger)"
    echo "   - assignColorsToExistingCategories (HTTP function)"
    echo "   - getColorStatistics (HTTP function)"
    echo ""
    echo "📱 Your Flutter app will now automatically receive colors for new categories!"
    echo ""
    echo "🔧 To test the functions:"
    echo "   1. Create a new category in your app"
    echo "   2. Check Firebase Console → Functions for logs"
    echo "   3. Use the HTTP functions to manage existing categories"
else
    echo "❌ Deployment failed. Please check the error messages above."
    exit 1
fi
