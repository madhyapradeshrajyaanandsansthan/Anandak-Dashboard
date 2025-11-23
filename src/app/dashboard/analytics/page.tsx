'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell
} from 'recharts';
import { RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface AdvancedStats {
  scoreDistribution: Array<{ range: string; count: number }>;
  stateComparison: Array<{ state: string; avgScore: number; count: number }>;
  ageScoreCorrelation: Array<{ age: number; avgScore: number; count: number }>;
  genderComparison: Array<{ gender: string; avgScore: number; count: number }>;
  monthlyTrends: Array<{ month: string; submissions: number; avgScore: number }>;
  traitCorrelations: Array<{
    gratitude: number;
    resilience: number;
    empathy: number;
    sociability: number;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function AdvancedAnalyticsPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<AdvancedStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('all');
  const [mpDistrictRanking, setMpDistrictRanking] = useState<Array<{ district: string; count: number; rank: number }>>([]);

  useEffect(() => {
    fetchAdvancedStats();
    fetchMPDistrictRanking();
  }, [dateFilter]);

  const fetchAdvancedStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/dashboard/advanced?dateFilter=${dateFilter}`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching advanced stats:', error);
    }
    setLoading(false);
  };

  const fetchMPDistrictRanking = async () => {
    try {
      const response = await fetch(`/api/dashboard/stats?dateFilter=${dateFilter}`);
      const data = await response.json();
      
      if (data.districtBreakdown) {
        // Convert districtBreakdown to array and filter MP districts
        const allDistricts = Object.entries(data.districtBreakdown).map(([key, count]) => {
          const [district, state] = (key as string).split('|||');
          return {
            district: district || key as string,
            state: state,
            count: count as number
          };
        });
        
        // Filter MP districts
        const mpDistricts = allDistricts.filter(d => {
          const stateLower = (d.state || '').toLowerCase();
          return stateLower.includes('madhya') || stateLower.includes('pradesh') || stateLower === 'mp';
        });
        
        // Sort by count descending and add rank
        const rankedDistricts = mpDistricts
          .sort((a, b) => b.count - a.count)
          .map((d, index) => ({
            district: d.district,
            count: d.count,
            rank: index + 1
          }));
        
        setMpDistrictRanking(rankedDistricts);
      }
    } catch (error) {
      console.error('Error fetching MP district ranking:', error);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (current < previous) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">{t.advanced.title}</h1>
            <p className="text-gray-600 mt-2">{t.advanced.subtitle}</p>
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
          </div>
        </div>

        {/* Score Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>{t.advanced.scoreDistribution}</CardTitle>
            <CardDescription>{t.advanced.scoreDistDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={stats.scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name={t.advanced.numberOfSubmissions}>
                  {stats.scoreDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* State Performance Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>{t.advanced.statePerformance}</CardTitle>
              <CardDescription>{t.advanced.statePerformanceDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={stats.stateComparison} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 18]} />
                  <YAxis dataKey="state" type="category" width={100} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avgScore" fill="#82ca9d" name={t.overview.avgScore} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Gender Performance Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>{t.advanced.genderPerformance}</CardTitle>
              <CardDescription>{t.advanced.genderPerformanceDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={stats.genderComparison}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="gender" />
                  <YAxis domain={[0, 18]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avgScore" fill="#0088FE" name={t.overview.avgScore} />
                  <Bar dataKey="count" fill="#FFBB28" name={t.overview.count} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Age vs Score Correlation */}
        <Card>
          <CardHeader>
            <CardTitle>{t.advanced.ageCorrelation}</CardTitle>
            <CardDescription>{t.advanced.ageCorrelationDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <ScatterChart>
                <CartesianGrid />
                <XAxis type="number" dataKey="age" name={t.overview.age} unit=" yrs" />
                <YAxis type="number" dataKey="avgScore" name={t.overview.avgScore} domain={[0, 18]} />
                <ZAxis type="number" dataKey="count" range={[50, 400]} name={t.overview.count} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Legend />
                <Scatter name={t.advanced.ageCorrelation} data={stats.ageScoreCorrelation} fill="#8884d8" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trends */}
        <Card>
          <CardHeader>
            <CardTitle>{t.advanced.monthlyTrends}</CardTitle>
            <CardDescription>{t.advanced.monthlyTrendsDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={stats.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" domain={[0, 18]} />
                <Tooltip />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="submissions"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.6}
                  name={t.overview.submissions}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgScore"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                  fillOpacity={0.6}
                  name={t.overview.avgScore}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* MP District Ranking */}
        <Card>
          <CardHeader>
            <CardTitle>Madhya Pradesh - District Rankings</CardTitle>
            <CardDescription>Districts ranked by number of participants ({mpDistrictRanking.length} districts)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-white z-10">
                  <TableRow>
                    <TableHead className="w-20">Rank</TableHead>
                    <TableHead>District</TableHead>
                    <TableHead className="text-right">Participants</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mpDistrictRanking.map((item) => (
                    <TableRow key={item.district}>
                      <TableCell>
                        <Badge variant={item.rank <= 3 ? 'default' : 'outline'}>
                          #{item.rank}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{item.district}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">{item.count}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {mpDistrictRanking.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-gray-500">
                        No data available for the selected time period
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Trait Scatter Analysis */}
        {stats.traitCorrelations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t.advanced.traitCorrelation}</CardTitle>
              <CardDescription>{t.advanced.traitCorrelationDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <ScatterChart>
                  <CartesianGrid />
                  <XAxis type="number" dataKey="gratitude" name={t.overview.traits} domain={[0, 3]} />
                  <YAxis type="number" dataKey="empathy" name={t.overview.traits} domain={[0, 3]} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Legend />
                  <Scatter name={t.advanced.traitCorrelation} data={stats.traitCorrelations} fill="#8884d8" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
