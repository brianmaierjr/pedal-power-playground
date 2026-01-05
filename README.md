# Pedal Power Playground

A simple web app that allows users to configure a power supply with their pedals to determine if the power supply will be sufficient for their project.

## Features

- Google authentication
- Save configurations to Firestore database
- Built with React, TypeScript, and CSS modules
- Continuous integration with GitHub Actions

## Getting Started

### Prerequisites

- Node.js 18+
- Firebase project with Google Auth and Firestore enabled

### Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up Firebase:
   - Create a Firebase project at https://console.firebase.google.com/
   - Enable Google Authentication and Firestore
   - Copy your Firebase config to `src/lib/firebase.ts`
4. Run the development server: `npm run dev`

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Deployment

Deploy to Vercel or Netlify for free hosting.

### Vercel

1. Connect your GitHub repo to Vercel
2. Set environment variables for Firebase config
3. Deploy

### Netlify

1. Connect your GitHub repo to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `.next`
4. Set environment variables for Firebase config
5. Deploy

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
