# Buyer Lead Intake App

A comprehensive buyer lead management system built with Next.js, TypeScript, and Prisma. This application allows real estate professionals to capture, manage, and track buyer leads with advanced filtering, CSV import/export, and audit history.

## Features

### Core Functionality
- **Lead Management**: Create, view, edit, and delete buyer leads
- **Advanced Filtering**: Filter by city, property type, status, timeline, and more
- **Search**: Full-text search across name, phone, and email
- **Pagination**: Efficient pagination with configurable page sizes
- **CSV Import/Export**: Bulk import with validation and filtered export
- **Audit Trail**: Complete history tracking of all changes
- **Ownership Control**: Users can only edit their own leads (with admin override)

### Data Model
- **Buyer Information**: Name, contact details, property preferences, budget range
- **Property Details**: Type, BHK configuration, location preferences
- **Lead Tracking**: Status, timeline, source, notes, and tags
- **User Management**: Role-based access control
- **History Tracking**: Complete audit trail of all changes

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js with GitHub provider
- **Validation**: Zod schema validation
- **Styling**: Tailwind CSS
- **Testing**: Jest with React Testing Library
- **CSV Processing**: PapaParse

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- npm or yarn
- GitHub OAuth app (for authentication)

### Environment Variables
Create a `.env.local` file in the root directory:

```env
DATABASE_URL="file:./dev.db"
GITHUB_ID="your_github_client_id"
GITHUB_SECRET="your_github_client_secret"
NEXTAUTH_SECRET="your_nextauth_secret"
NEXTAUTH_URL="http://localhost:3000"
```

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd buyer-lead-intake
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup database**
   ```bash
   npm run migrate
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Authentication
- Sign in with your GitHub account
- All leads are associated with your user account
- Only you can edit/delete your own leads

### Creating Leads
1. Navigate to "Add New Buyer" or use the `/buyers/new` route
2. Fill in the required fields (marked with *)
3. BHK field is conditionally required for Apartments and Villas
4. Budget validation ensures max >= min when both are provided

### Managing Leads
1. View all leads at `/buyers` with filtering and search
2. Click on any lead to view/edit details
3. Use filters to narrow down results by city, property type, status, etc.
4. Search works across name, phone, and email fields

### CSV Import
1. Go to "Import" in the navigation
2. Upload a CSV file (max 200 rows, 5MB)
3. Required headers: `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status`
4. View detailed error report for any validation failures

### CSV Export
1. Apply any desired filters to your lead list
2. Click "Export CSV" to download filtered results
3. Export respects current search and filter settings

## API Endpoints

### Authentication Required
All API endpoints require authentication via NextAuth.js.

### Buyers API
- `GET /api/buyers` - List buyers with filtering and pagination
- `POST /api/buyers` - Create new buyer lead
- `GET /api/buyers/[id]` - Get specific buyer details
- `PUT /api/buyers/[id]` - Update buyer (with concurrency control)
- `DELETE /api/buyers/[id]` - Delete buyer (owner only)

### Import/Export
- `POST /api/buyers/import` - CSV import with validation
- `GET /api/buyers/export` - CSV export with filtering

### History
- `GET /api/buyers/[id]/history` - Get change history for a buyer

## Validation Rules

### Client & Server Validation
All validation is implemented using Zod schemas and runs on both client and server:

- **fullName**: 2-80 characters, required
- **phone**: 10-15 digits, required
- **email**: Valid email format, optional
- **city**: Must be one of the predefined cities
- **propertyType**: Must be one of the predefined types
- **bhk**: Required for Apartment/Villa, optional for others
- **budgetMin/Max**: Non-negative integers, max must be >= min
- **timeline**: Must be one of the predefined timelines
- **source**: Must be one of the predefined sources
- **notes**: Maximum 1000 characters
- **tags**: Array of strings

### Concurrency Control
- Edit operations include `updatedAt` timestamp validation
- Prevents overwriting changes made by other users
- Friendly error message prompts user to refresh and retry

## Database Schema

### Buyers Table
- All required fields with proper constraints
- Enums for standardized values (City, PropertyType, BHK, etc.)
- JSON fields for flexible data (tags, history diffs)
- Proper indexing for performance

### History Tracking
- Complete audit trail in `BuyerHistory` table
- Tracks who made changes and when
- Stores before/after diffs for full change visibility

## Testing

Run the test suite:
```bash
npm test
```

Current test coverage includes:
- Budget validation (min/max relationship)
- BHK requirement validation for residential properties
- Phone number format validation
- Name length validation
- Valid data acceptance

## Rate Limiting

- Simple in-memory rate limiting on create/update operations
- 10 requests per hour per user/IP
- Prevents abuse and ensures system stability

## Error Handling

- Comprehensive error boundaries
- User-friendly error messages
- Proper HTTP status codes
- Detailed validation error reporting for CSV imports

## Security Features

- Authentication required for all operations
- Ownership-based access control
- Input validation and sanitization
- Rate limiting to prevent abuse
- Concurrency control to prevent data corruption

## Performance Optimizations

- Database indexing on frequently queried fields
- Pagination to handle large datasets
- Efficient filtering and search queries
- Optimized CSV processing with streaming

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
- Ensure Node.js 18+ support
- Set up environment variables
- Run database migrations on deployment
- Configure GitHub OAuth app with production URLs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Ensure all tests pass
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
1. Check the existing issues
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

**Note**: This application is designed for internal use by real estate teams. Ensure proper authentication setup and data protection measures are in place for production use.