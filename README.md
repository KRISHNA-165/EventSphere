# Event Registration System

A modern, full-stack event registration application built with React, TypeScript, and Supabase.

## Features

- **User Authentication**: Secure sign-up and sign-in with email/password
- **Event Management**: Browse and register for events
- **Dashboard**: Personalized dashboard with upcoming events
- **Registration Tracking**: View and manage your event registrations
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Real-time Updates**: Live data synchronization with Supabase

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account (optional - app works in demo mode)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd event-registration-app
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables (optional)
Create a `.env.local` file in the root directory:
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

4. Run the development server
```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Demo Mode

The app includes a demo mode that works without a Supabase instance. Simply run `npm run dev` and the app will use mock data for development and testing.

## Project Structure

```
src/
├── components/          # React components
│   ├── AuthForm.tsx    # Authentication forms
│   ├── Dashboard.tsx   # Main dashboard
│   ├── EventCard.tsx   # Event display component
│   ├── EventsList.tsx  # Events listing
│   └── ...
├── hooks/              # Custom React hooks
│   ├── useAuth.ts      # Authentication logic
│   └── useEvents.ts    # Event management
├── lib/                # Utilities and configurations
│   └── supabase.ts     # Supabase client setup
└── main.tsx           # App entry point
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details
