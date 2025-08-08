# VondAI - UX Research Interviews

## Overview

VondAI is an AI-powered UX research platform that conducts automated user interviews about design prototypes and generates comprehensive insights reports. The application allows users to upload design files or provide Figma links, participate in AI-guided interviews about their designs, and receive detailed analysis including pain points, suggestions, and key insights to improve their product design decisions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom design tokens and a warm, professional color palette

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: In-memory storage implementation with interface for future database integration
- **File Handling**: Multer for multipart file uploads
- **API Structure**: RESTful endpoints for sessions, messages, and insights

### Core Features
- **Three-Phase Workflow**: Upload → Interview → Results
- **File Upload**: Support for design file uploads and Figma link integration
- **AI Interview**: Real-time conversation interface powered by OpenAI's GPT-4o
- **Insights Generation**: Automated analysis producing structured reports with quotes, pain points, and recommendations

### Data Models
- **Sessions**: Track user research sessions with design files, status, and metadata
- **Messages**: Store conversation history between users and AI interviewer
- **Insights**: Comprehensive analysis results including key quotes, pain points, suggestions, and session statistics

### Authentication & Security
- Currently uses session-based approach with credential inclusion for API requests
- Database connection secured via environment variables
- File uploads handled with temporary storage and proper validation

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Drizzle ORM**: Type-safe database operations with schema migrations

### AI Services
- **OpenAI API**: GPT-4o model for conducting interviews and generating insights
- **API Configuration**: Supports both direct API key and environment variable configuration

### UI & Development
- **Radix UI**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom theming
- **React Hook Form**: Form validation and management with Zod schema validation
- **Date-fns**: Date manipulation and formatting utilities

### Development Tools
- **Vite**: Fast build tool with React plugin and runtime error overlay
- **ESBuild**: Bundling for production server builds
- **TypeScript**: Static type checking across client, server, and shared code
- **Replit Integration**: Development environment integration with cartographer plugin

### File Processing
- **Multer**: Multipart form data handling for file uploads
- **React Dropzone**: Drag-and-drop file upload interface
- **Embla Carousel**: Image carousel for design file viewing