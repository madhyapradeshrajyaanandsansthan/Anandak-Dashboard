# Anandak Assessment Dashboard

## 🎯 Overview

A comprehensive, feature-rich dashboard for visualizing and analyzing assessment data from the Anandak Assessment application. This dashboard provides real-time analytics, data export capabilities, and advanced visualization features.

## ✨ Features

### 📊 **Dashboard Overview** (`/dashboard`)
- **Key Metrics Cards**: Total submissions, average scores, states covered, latest entry
- **Timeline Chart**: Daily submissions and average scores over time
- **Gender Distribution**: Pie chart showing respondent breakdown by gender
- **Age Distribution**: Bar chart of age group distribution
- **Trait Scores**: Average scores across personality traits (Gratitude, Resilience, Empathy, Sociability, Social Cognition, Courage)
- **Radar Analysis**: Visual representation of trait scores
- **Top States**: Geographic reach with submission counts
- **Recent Submissions Table**: Latest 10 assessment entries with details

### 📈 **Advanced Analytics** (`/dashboard/analytics`)
- **Score Distribution Analysis**: Histogram showing distribution across score ranges
- **State-wise Performance**: Comparative analysis of top 10 states by average score
- **Gender-wise Performance**: Performance comparison across gender categories
- **Age vs Performance Correlation**: Scatter plot showing relationship between age and scores
- **Monthly Trends**: Time series analysis of submission volume and average scores
- **Trait Correlation Analysis**: Scatter plots showing relationships between personality traits

### 📋 **All Data View** (`/dashboard/data`)
- **Complete Data Table**: Paginated view of all submissions with full details
- **Advanced Filtering**:
  - Search by name, email, mobile, state, or district
  - Filter by gender
  - Filter by state
  - Filter by date range (All Time, 6 months, 3 months, 30 days, 15 days, 7 days, 1 day)
- **Pagination**: 20 items per page with navigation controls
- **Detailed View**: Shows both detailed trait scores and legacy data
- **Export Filtered Data**: Download filtered results to Excel

## 📅 Date Filters

All dashboard views support comprehensive date filtering:
- **All Time**: Complete historical data
- **Last 6 Months**: Data from the past 180 days
- **Last 3 Months**: Data from the past 90 days
- **Last 30 Days**: Monthly data
- **Last 15 Days**: Bi-weekly data
- **Last 7 Days**: Weekly data
- **Last 24 Hours**: Daily data

## 📥 Data Export Features

### Export Formats
- **Excel (.xlsx)**: Fully formatted spreadsheet with all data fields

### Export Capabilities
1. **Full Export**: Download all data from selected time period
2. **Filtered Export**: Export only filtered/searched results
3. **Comprehensive Fields**: Includes all personal info, scores, traits, and metadata

### Exported Data Fields
- Personal Information: Name, Age, Gender, Contact details
- Location: State, District
- Scores: Total score + individual trait scores
- Assessment: Final assessment text
- Metadata: Submission date/time, data source

## 🎨 Visualizations

### Charts & Graphs
1. **Line Charts**: Temporal trends and timelines
2. **Bar Charts**: Comparative analysis and distributions
3. **Pie Charts**: Proportional breakdowns
4. **Radar Charts**: Multi-dimensional trait analysis
5. **Scatter Plots**: Correlation analysis
6. **Area Charts**: Trend visualization with emphasis

### Color Coding
- Consistent color schemes across all visualizations
- Accessible color choices for clarity
- Interactive tooltips with detailed information

## 🔧 Technical Stack

### Frontend
- **Next.js 15**: React framework
- **React 18**: UI library
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Styling
- **Recharts**: Data visualization
- **shadcn/ui**: UI components

### Backend
- **Next.js API Routes**: Serverless functions
- **Supabase**: PostgreSQL database
- **Real-time Data**: Live updates from both data tables

### Libraries
- **xlsx**: Excel file generation
- **date-fns**: Date manipulation
- **lucide-react**: Icon library

## 🗄️ Data Sources

The dashboard pulls data from two Supabase tables:

1. **assessment_submissions** (Detailed Format)
   - Complete trait breakdowns
   - Individual scores for 6 personality traits
   - UUID-based identification

2. **assessment_submissions_legacy** (Legacy Format)
   - Original Firebase-compatible structure
   - Total scores only
   - Sequential ID-based

## 🚀 Getting Started

### Prerequisites
```bash
Node.js 18+ 
npm or yarn
Supabase account with configured tables
```

### Installation
```bash
# Already installed dependencies
npm install
```

### Environment Variables
Ensure `.env` file contains:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Running the Dashboard
```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

### Accessing the Dashboard
- Main Application: `http://localhost:9002/`
- Dashboard Overview: `http://localhost:9002/dashboard`
- Advanced Analytics: `http://localhost:9002/dashboard/analytics`
- All Data View: `http://localhost:9002/dashboard/data`

## 📱 Responsive Design

The dashboard is fully responsive and optimized for:
- **Desktop**: Full feature set with multi-column layouts
- **Tablet**: Adapted layouts with maintained functionality
- **Mobile**: Single-column layouts with touch-friendly controls

## 🔒 Security

- Service role key used for server-side data access
- API routes handle all database queries
- No direct database credentials exposed to client
- Row Level Security (RLS) policies enforced on Supabase

## 📊 API Endpoints

### `/api/dashboard/stats`
**Purpose**: Fetch overview statistics
**Query Params**: `dateFilter` (all, 6months, 3months, 30days, 15days, 7days, 1day)
**Returns**: Aggregated statistics, charts data, recent submissions

### `/api/dashboard/export`
**Purpose**: Fetch complete data for export
**Query Params**: `dateFilter`
**Returns**: Array of all submission records with full details

### `/api/dashboard/advanced`
**Purpose**: Fetch advanced analytics data
**Query Params**: `dateFilter`
**Returns**: Score distributions, correlations, trends, comparisons

## 🎯 Key Metrics

### Overview Dashboard
- Total submissions count
- Average assessment score
- Number of states covered
- Latest submission date
- Gender/age demographics
- Trait score averages
- Geographic distribution

### Advanced Analytics
- Score range distributions
- State performance rankings
- Gender performance comparison
- Age-score correlations
- Monthly submission trends
- Trait inter-correlations

## 🔄 Real-time Updates

- **Refresh Button**: Manual data refresh on all pages
- **Auto-sync**: Fetches latest data on mount
- **Filter Changes**: Instant re-fetch with new parameters

## 📈 Performance

- **Optimized Queries**: Indexed database queries for speed
- **Pagination**: Efficient data loading with pagination
- **Lazy Loading**: Charts render only when in viewport
- **Caching**: Smart data caching to reduce API calls

## 🎨 Customization

### Adding New Visualizations
1. Create component in relevant dashboard page
2. Fetch required data from existing or new API endpoint
3. Use Recharts components for consistency
4. Add to layout with proper responsiveness

### Modifying Filters
1. Update filter options in Select components
2. Add corresponding logic in API route
3. Ensure consistent date calculation

### Styling
- Uses Tailwind CSS utility classes
- shadcn/ui theme configuration
- Consistent spacing and typography
- Gradient backgrounds for visual appeal

## 🐛 Troubleshooting

### Common Issues

**Charts not rendering:**
- Check browser console for errors
- Verify data is being fetched (Network tab)
- Ensure recharts is properly installed

**Export not working:**
- Check browser download permissions
- Verify xlsx library is installed
- Check console for export errors

**No data showing:**
- Verify Supabase connection
- Check environment variables
- Ensure tables have data
- Verify service role key permissions

## 📝 Future Enhancements

Potential additions:
- Real-time data streaming
- Custom date range picker
- CSV export option
- PDF report generation
- Email report scheduling
- Advanced filtering (multi-select)
- Comparison mode (compare time periods)
- User authentication for access control
- Role-based dashboard views
- Custom chart builder

## 🤝 Contributing

When adding new features:
1. Follow existing code structure
2. Maintain TypeScript typing
3. Use existing UI components
4. Add proper error handling
5. Update this documentation

## 📄 License

Part of the Anandak Assessment project.

## 👥 Credits

Built for IIT Kharagpur & Anandak Foundation
