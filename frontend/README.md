# Release Checklist Tool - Frontend

A modern, responsive React SPA for managing release checklists.

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Server runs on `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## Environment

Create `.env` file:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

## Tech Stack

- **React 18**: Modern UI framework
- **TypeScript**: Type safety
- **Vite**: Lightning-fast build tool
- **Axios**: HTTP client
- **CSS3**: Responsive styling

## Project Structure

```
src/
├── api/              # API client
├── components/       # Reusable React components
├── hooks/           # Custom React hooks
├── pages/           # Page components
├── types/           # TypeScript types
├── App.tsx          # Main app component
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## Features

- ✅ Create, read, update, delete releases
- ✅ Mark steps as complete
- ✅ Auto-calculated release status
- ✅ Search and filter releases
- ✅ Responsive design
- ✅ Real-time progress tracking
- ✅ Error handling with user feedback
