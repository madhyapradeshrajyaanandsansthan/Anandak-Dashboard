'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  TrendingUp, 
  Award, 
  Calendar,
  MapPin,
  Download,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx-js-style';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLanguage } from '@/contexts/LanguageContext';
import dynamic from 'next/dynamic';
import GeoJSONPreloader from '@/components/GeoJSONPreloader';

const WorldMap = dynamic(() => import('@/components/WorldMap'), { ssr: false });
const IndiaMap = dynamic(() => import('@/components/IndiaMap'), { ssr: false });

interface DashboardStats {
  totalSubmissions: number;
  averageScore: number;
  genderBreakdown: Record<string, number>;
  stateBreakdown: Record<string, number>;
  ageDistribution: Record<string, number>;
  traitAverages: {
    gratitude: number;
    resilience: number;
    empathy: number;
    sociability: number;
    socialCognition: number;
    courage: number;
  };
  timelineData: Array<{
    date: string;
    count: number;
    avgScore: number;
  }>;
  topStates: Array<{
    state: string;
    count: number;
  }>;
  recentSubmissions: Array<any>;
  countryBreakdown?: Record<string, number>;
  districtBreakdown?: Record<string, number>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

// Helper function to format date as DD/MM/YYYY
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// Helper function to format datetime as DD/MM/YYYY HH:MM:SS
const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

// Helper function to capitalize source
const capitalizeSource = (source: string) => {
  if (!source) return source;
  return source.charAt(0).toUpperCase() + source.slice(1).toLowerCase();
};

export default function DashboardPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('all');
  const [exportLoading, setExportLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/dashboard/stats?dateFilter=${dateFilter}`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, [dateFilter]);

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const response = await fetch(`/api/dashboard/export?dateFilter=${dateFilter}`);
      const result = await response.json();
      
      // Separate detailed and legacy data
      const detailedData = result.data.filter((item: any) => item.source === 'detailed').map((item: any) => ({
        'ID': item.id,
        'Name': item.name,
        'Name (Hindi)': item.name_hindi,
        'Age': item.age,
        'Gender': item.gender,
        'Country Code': item.country_code,
        'Mobile': item.mobile,
        'Email': item.email,
        'State': item.state,
        'District': item.district,
        'Total Score': item.total_score,
        'Gratitude': item.gratitude_score ?? 'N/A',
        'Resilience': item.resilience_score ?? 'N/A',
        'Empathy': item.empathy_score ?? 'N/A',
        'Sociability': item.sociability_score ?? 'N/A',
        'Social Cognition': item.social_cognition_score ?? 'N/A',
        'Courage': item.courage_score ?? 'N/A',
        'Final Assessment': item.final_assessment,
        'Submitted At': formatDateTime(item.created_at)
      }));

      const legacyData = result.data.filter((item: any) => item.source === 'legacy').map((item: any) => ({
        'ID': item.id,
        'Name': item.name,
        'Name (Hindi)': item.name_hindi,
        'Age': item.age,
        'Gender': item.gender,
        'Country Code': item.country_code,
        'Mobile': item.mobile,
        'Email': item.email,
        'State': item.state,
        'District': item.district,
        'Total Score': item.total_score,
        'Gratitude': item.gratitude_score ?? 'N/A',
        'Resilience': item.resilience_score ?? 'N/A',
        'Empathy': item.empathy_score ?? 'N/A',
        'Sociability': item.sociability_score ?? 'N/A',
        'Social Cognition': item.social_cognition_score ?? 'N/A',
        'Courage': item.courage_score ?? 'N/A',
        'Final Assessment': item.final_assessment,
        'Submitted At': formatDateTime(item.created_at)
      }));

      const wb = XLSX.utils.book_new();

      // Create detailed sheet with orange header
      if (detailedData.length > 0) {
        const ws1 = XLSX.utils.json_to_sheet(detailedData);
        const range = XLSX.utils.decode_range(ws1['!ref'] || 'A1');
        
        // Apply orange header styling to first row
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_col(C) + "1";
          if (!ws1[address]) continue;
          ws1[address].s = {
            fill: { patternType: 'solid', fgColor: { rgb: 'FF8C00' }, bgColor: { rgb: 'FF8C00' } },
            font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 12 },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        }
        
        // Set column widths
        ws1['!cols'] = Array(range.e.c + 1).fill({ wch: 15 });
        XLSX.utils.book_append_sheet(wb, ws1, 'Detailed');
      }

      // Create legacy sheet with orange header
      if (legacyData.length > 0) {
        const ws2 = XLSX.utils.json_to_sheet(legacyData);
        const range = XLSX.utils.decode_range(ws2['!ref'] || 'A1');
        
        // Apply orange header styling to first row
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_col(C) + "1";
          if (!ws2[address]) continue;
          ws2[address].s = {
            fill: { patternType: 'solid', fgColor: { rgb: 'FF8C00' }, bgColor: { rgb: 'FF8C00' } },
            font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 12 },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        }
        
        // Set column widths
        ws2['!cols'] = Array(range.e.c + 1).fill({ wch: 15 });
        XLSX.utils.book_append_sheet(wb, ws2, 'Legacy');
      }
      
      // Create filename: Anandak_Data_DDMMYYYY_Timestamp
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      const timestamp = now.getTime();
      const fileName = `Anandak_Data_${day}${month}${year}_${timestamp}.xlsx`;
      
      XLSX.writeFile(wb, fileName, { bookType: 'xlsx', cellStyles: true });
    } catch (error) {
      console.error('Error exporting:', error);
    }
    setExportLoading(false);
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Prepare chart data
  const genderChartData = Object.entries(stats.genderBreakdown).map(([name, value]) => ({
    name,
    value
  }));

  const ageChartData = Object.entries(stats.ageDistribution).map(([name, value]) => ({
    name,
    value
  }));

  const traitChartData = [
    { trait: 'Gratitude', score: Math.round(stats.traitAverages.gratitude * 100) / 100 },
    { trait: 'Resilience', score: Math.round(stats.traitAverages.resilience * 100) / 100 },
    { trait: 'Empathy', score: Math.round(stats.traitAverages.empathy * 100) / 100 },
    { trait: 'Sociability', score: Math.round(stats.traitAverages.sociability * 100) / 100 },
    { trait: 'Social Cognition', score: Math.round(stats.traitAverages.socialCognition * 100) / 100 },
    { trait: 'Courage', score: Math.round(stats.traitAverages.courage * 100) / 100 }
  ];

  const radarData = traitChartData.map(item => ({
    subject: item.trait,
    A: item.score,
    fullMark: 3
  }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 md:p-8">
      {/* Preload GeoJSON files in background */}
      <GeoJSONPreloader />
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">{t.overview.title}</h1>
            <p className="text-gray-600 mt-2">{t.overview.subtitle}</p>
          </div>
          <div className="flex gap-3 items-center">
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t.overview.selectTimeRange} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.overview.allTime}</SelectItem>
                <SelectItem value="6months">{t.overview.last6Months}</SelectItem>
                <SelectItem value="3months">{t.overview.last3Months}</SelectItem>
                <SelectItem value="30days">{t.overview.last30Days}</SelectItem>
                <SelectItem value="15days">{t.overview.last15Days}</SelectItem>
                <SelectItem value="7days">{t.overview.last7Days}</SelectItem>
                <SelectItem value="1day">{t.overview.last24Hours}</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={fetchStats} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button onClick={handleExport} disabled={exportLoading}>
              <Download className="h-4 w-4 mr-2" />
              {exportLoading ? t.overview.exporting : t.overview.exportData}
            </Button>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.overview.totalSubmissions}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubmissions.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {t.overview.assessmentResponses}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.overview.averageScore}</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageScore}</div>
              <p className="text-xs text-muted-foreground">
                {t.overview.meanScore}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.overview.statesCovered}</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Object.keys(stats.stateBreakdown).length}
              </div>
              <p className="text-xs text-muted-foreground">
                {t.overview.geographicReach}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.overview.latestEntry}</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.recentSubmissions.length > 0
                  ? formatDate(stats.recentSubmissions[0].created_at)
                  : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                {t.overview.mostRecentSubmission}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Timeline Chart */}
          <Card>
            <CardHeader>
              <CardTitle>{t.overview.submissionTimeline}</CardTitle>
              <CardDescription>{t.overview.dailySubmissions}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.timelineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="count" stroke="#8884d8" name={t.overview.submissions} />
                  <Line yAxisId="right" type="monotone" dataKey="avgScore" stroke="#82ca9d" name={t.overview.avgScore} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Gender Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>{t.overview.genderDistribution}</CardTitle>
              <CardDescription>{t.overview.genderBreakdown}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={genderChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {genderChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Age Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>{t.overview.ageDistribution}</CardTitle>
              <CardDescription>{t.overview.ageGroups}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={ageChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#8884d8" name={t.overview.count} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Trait Scores */}
          <Card>
            <CardHeader>
              <CardTitle>{t.overview.traitScores}</CardTitle>
              <CardDescription>{t.overview.meanTraitScores}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={traitChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 3]} />
                  <YAxis dataKey="trait" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <Card>
            <CardHeader>
              <CardTitle>{t.overview.radarAnalysis}</CardTitle>
              <CardDescription>{t.overview.radarDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={90} domain={[0, 3]} />
                  <Radar name={t.overview.traitScores} dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top States */}
          <Card>
            <CardHeader>
              <CardTitle>{t.overview.topStates}</CardTitle>
              <CardDescription>{t.overview.topStatesDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.topStates}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="state" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0088FE" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Geographic Distribution Maps */}
        {/* World Map */}
        <Card>
          <CardHeader>
            <CardTitle>{t.overview.geographicDistribution}</CardTitle>
            <CardDescription>{t.overview.worldMap} - {Object.keys(stats.countryBreakdown || {}).length} {t.overview.countriesRepresented}</CardDescription>
          </CardHeader>
          <CardContent>
            <WorldMap 
              data={Object.entries(stats.countryBreakdown || {}).map(([country, count]) => ({
                country,
                count
              }))}
            />
          </CardContent>
        </Card>

        {/* India Map */}
        <Card>
          <CardHeader>
            <CardTitle>{t.overview.indiaMap}</CardTitle>
            <CardDescription>State-wise Distribution - {Object.keys(stats.districtBreakdown || {}).length} {t.overview.districtsRepresented}</CardDescription>
          </CardHeader>
          <CardContent>
            <IndiaMap 
              data={Object.entries(stats.stateBreakdown || {}).map(([state, count]) => ({
                state,
                count
              }))}
            />
          </CardContent>
        </Card>

        {/* Recent Submissions Table */}
        <Card>
          <CardHeader>
            <CardTitle>{t.overview.recentSubmissions}</CardTitle>
            <CardDescription>{t.overview.recentDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.overview.name}</TableHead>
                    <TableHead>{t.overview.age}</TableHead>
                    <TableHead>{t.overview.gender}</TableHead>
                    <TableHead>{t.overview.location}</TableHead>
                    <TableHead>{t.overview.score}</TableHead>
                    <TableHead>{t.overview.date}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentSubmissions.map((submission, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{submission.name}</TableCell>
                      <TableCell>{submission.age}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{submission.gender}</Badge>
                      </TableCell>
                      <TableCell>{submission.district}, {submission.state}</TableCell>
                      <TableCell>
                        <Badge>{submission.total_score}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {formatDate(submission.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
