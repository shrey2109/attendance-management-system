# Attendance Management System

A comprehensive full-stack attendance management system built with Next.js, featuring location tracking, photo verification, and administrative approval workflows.

## 🚀 Features

### Core Features

- **Employee Attendance Tracking**: Mark in/out times with location and photo verification
- **Location Capture**: HTML5 Geolocation API integration for attendance verification
- **Photo Verification**: Webcam integration for daily photo capture
- **Automatic Validation**: Invalid entry detection based on configurable time windows
- **Correction Workflow**: Time-bound correction requests with approver workflow
- **Role-based Access**: Separate dashboards for employees and approvers

### Security & Anti-Proxy Features

- **Location Verification**: GPS coordinate capture with address resolution
- **Photo Authentication**: Live camera capture (not file upload)
- **Time Window Validation**: Automatic invalid entry marking
- **JWT Authentication**: Secure session management
- **Role-based Authorization**: Protected API routes

# Attendance Management System

A comprehensive full-stack attendance management system built with Next.js, featuring location tracking, photo verification, and administrative approval workflows.

## 🚀 Features

### Core Features

- **Employee Attendance Tracking**: Mark in/out times with location and photo verification
- **Location Capture**: HTML5 Geolocation API integration for attendance verification
- **Photo Verification**: Webcam integration for daily photo capture
- **Automatic Validation**: Invalid entry detection based on configurable time windows
- **Correction Workflow**: Time-bound correction requests with approver workflow
- **Role-based Access**: Separate dashboards for employees and approvers

### Security & Anti-Proxy Features

- **Location Verification**: GPS coordinate capture with address resolution
- **Photo Authentication**: Live camera capture (not file upload)
- **Time Window Validation**: Automatic invalid entry marking
- **JWT Authentication**: Secure session management
- **Role-based Authorization**: Protected API routes

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with HTTP-only cookies
- **Styling**: Tailwind CSS
- **Camera**: react-webcam
- **Location**: HTML5 Geolocation API

## 📁 Project Structure

```
attendance-management-system/
├── prisma/                 # Database schema and migrations
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── api/           # API routes
│   │   ├── employee/      # Employee pages
│   │   ├── approver/      # Approver pages
│   │   └── login/         # Authentication
│   ├── components/        # Reusable components
│   │   ├── ui/           # Base UI components
│   │   └── ...           # Feature components
│   ├── lib/              # Utility functions
│   └── types/            # TypeScript definitions
├── public/               # Static assets
└── ...                   # Configuration files
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation Steps

1. **Clone the repository**

```bash
git clone <repository-url>
cd attendance-management-system
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/attendance_db?schema=public"

# JWT Secret (use a strong random string)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Attendance Configuration (hours before marking invalid)
INVALID_ENTRY_WINDOW_HOURS=10
```

4. **Set up the database**

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database (for development)
npm run db:push

# OR run migrations (for production)
npm run db:migrate

# Seed the database with demo data
npm run db:seed
```

5. **Start the development server**

```bash
npm run dev
```

6. **Access the application**

- Open [http://localhost:3000](http://localhost:3000)
- Use demo accounts (see below)

### Demo Accounts

| Role     | Email              | Password    |
| -------- | ------------------ | ----------- |
| Employee | employee@demo.com  | password123 |
| Employee | employee2@demo.com | password123 |
| Approver | approver@demo.com  | password123 |

## 📱 Application Screens

### 1. Login Screen

```
┌─────────────────────────────┐
│        AttendanceHub        │
│    Sign in to your account  │
│                             │
│  Email: [________________]  │
│  Password: [____________]   │
│                             │
│        [Sign In]            │
│                             │
│       Demo Accounts:        │
│  Employee: employee@demo.com│
│  Approver: approver@demo.com│
└─────────────────────────────┘
```

### 2. Employee Dashboard

```
┌─────────────────────────────┐
│  🏠 📊 ✏️        👤 Logout  │
├─────────────────────────────┤
│     Welcome back, Jane!     │
│                             │
│    Today's Attendance       │
│  ┌─────────────────────────┐ │
│  │ In: 09:00  Out: --:--   │ │
│  │                         │ │
│  │ [📍Location] [📷Photo]  │ │
│  │     [Mark In/Out]       │ │
│  └─────────────────────────┘ │
│                             │
│  📊 This Month | ⏰ Avg Hours│
└─────────────────────────────┘
```

### 3. Approver Dashboard

```
┌─────────────────────────────┐
│  🏠 ✅            👤 Logout │
├─────────────────────────────┤
│   Attendance Dashboard      │
│                             │
│  [Employee ▼][Date][Filter] │
│                             │
│ ┌─────────────────────────┐ │
│ │Employee│Date│In│Out│Hrs│St│
│ ├─────────────────────────┤ │
│ │Jane   │Today│9:00│--│--│⏳│
│ │Bob    │Yest │9:30│18:00│✅│
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

## 🔧 Configuration

### Environment Variables

- `INVALID_ENTRY_WINDOW_HOURS`: Hours before marking an entry invalid (default: 10)
- `CORRECTION_REQUEST_WINDOW_DAYS`: Days within which corrections can be requested (default: 7)
- `JWT_SECRET`: Secret key for JWT tokens (required)
- `DATABASE_URL`: PostgreSQL connection string (required)

### Customization Options

1. **Time Windows**: Adjust validation and correction windows in environment variables
2. **Photo Storage**: Currently stores base64 in database; can be modified to use file system or cloud storage
3. **Location Services**: Mock geocoding included; integrate with real service (Google Maps, etc.)
4. **Email Notifications**: Add email service integration for correction approvals

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Setup

1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations
4. Deploy to your preferred platform (Vercel, Railway, etc.)

### Database Migration

```bash
# Production migration
npm run db:migrate

# Generate Prisma client
npm run db:generate
```

## 📊 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Attendance

- `POST /api/attendance/mark-in` - Mark attendance in
- `POST /api/attendance/mark-out` - Mark attendance out
- `GET /api/attendance/history` - Get attendance history
- `POST /api/attendance/validate` - Validate entries (admin only)

### Corrections

- `POST /api/corrections/submit` - Submit correction request
- `POST /api/corrections/approve` - Approve/reject corrections
- `GET /api/corrections/list` - List correction requests

### Employees

- `GET /api/employees` - Get employee list (approver only)

## 🛡️ Security Features

### Anti-Proxy Measures

1. **Live Photo Capture**: Requires real-time webcam access
2. **GPS Location**: Real-time location capture
3. **Time-based Validation**: Automatic invalid entry detection
4. **Device Fingerprinting**: Can be extended with device-specific data
5. **Geofencing**: Can be implemented for office location validation

### Data Protection

- JWT tokens with HTTP-only cookies
- Password hashing with bcrypt
- SQL injection prevention with Prisma
- CORS protection
- Input validation and sanitization

## ⚡ Performance Considerations

### Current Limitations

1. **Photo Storage**: Base64 in database (not scalable)
2. **Real-time Updates**: No WebSocket implementation
3. **Caching**: No Redis/memory caching
4. **File Uploads**: In-memory handling only

### Scalability Solutions

1. **Photo Storage**: Move to AWS S3/CloudFlare R2
2. **Database**: Read replicas for reporting
3. **Caching**: Redis for session management
4. **CDN**: Static asset optimization
5. **Queue System**: Background job processing

## 🔧 Maintenance

### Regular Tasks

1. **Database Cleanup**: Archive old attendance records
2. **Photo Management**: Compress and archive photos
3. **Log Monitoring**: Track failed login attempts
4. **Performance Monitoring**: Database query optimization

### Monitoring

- Set up error tracking (Sentry)
- Database performance monitoring
- API response time tracking
- User activity analytics

## 🚨 Troubleshooting

### Common Issues

1. **Camera Permission Denied**

   - Ensure HTTPS in production
   - Check browser permissions
   - Test in different browsers

2. **Location Not Working**

   - Verify HTTPS setup
   - Check browser location permissions
   - Test geolocation API availability

3. **Database Connection**

   - Verify DATABASE_URL format
   - Check PostgreSQL service status
   - Ensure database exists

4. **JWT Token Issues**
   - Verify JWT_SECRET is set
   - Check token expiration
   - Clear browser cookies

### Debug Mode

```bash
# Enable Prisma query logging
DATABASE_URL="your-url?schema=public&connection_limit=5&pool_timeout=0"

# Run with debug logs
DEBUG=* npm run dev
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:

- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Built with ❤️ using Next.js and modern web technologies**
