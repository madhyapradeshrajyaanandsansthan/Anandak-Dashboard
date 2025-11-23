'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Download, Search, Filter, RefreshCw } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import * as XLSX from 'xlsx-js-style';
import { useLanguage } from '@/contexts/LanguageContext';

interface Submission {
  id: string;
  name: string;
  name_hindi: string;
  age: number;
  gender: string;
  country_code: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  total_score: number;
  gratitude_score: number | null;
  resilience_score: number | null;
  empathy_score: number | null;
  sociability_score: number | null;
  social_cognition_score: number | null;
  courage_score: number | null;
  final_assessment: string;
  created_at: string;
  source: string;
  assessment_data?: string; // For legacy data JSON
  [key: string]: any; // For developer view raw data
}

// Helper function to parse legacy assessment data
// ID mapping: 1=Gratitude, 2=Resilience, 3=Empathy, 4=Sociability, 5=Social Cognition, 6=Courage/Bravery
const parseLegacyAssessment = (assessmentDataJson: string | any | null) => {
  if (!assessmentDataJson) return null;
  try {
    // Handle both string JSON and already-parsed objects
    let parsed;
    if (typeof assessmentDataJson === 'string') {
      parsed = JSON.parse(assessmentDataJson);
    } else if (typeof assessmentDataJson === 'object') {
      // Already parsed object
      parsed = assessmentDataJson;
    } else {
      return null;
    }
    
    if (!Array.isArray(parsed)) return null;
    
    const scores = {
      gratitude_score: null as number | null,
      resilience_score: null as number | null,
      empathy_score: null as number | null,
      sociability_score: null as number | null,
      social_cognition_score: null as number | null,
      courage_score: null as number | null
    };
    
    parsed.forEach((item: any) => {
      if (!item || item.score === undefined) return;
      
      const score = typeof item.score === 'number' ? item.score : parseInt(item.score, 10);
      if (isNaN(score)) return;
      
      // Use ID-based mapping as the primary method
      if (item.id !== undefined) {
        const id = typeof item.id === 'number' ? item.id : parseInt(item.id, 10);
        switch (id) {
          case 1:
            scores.gratitude_score = score;
            break;
          case 2:
            scores.resilience_score = score;
            break;
          case 3:
            scores.empathy_score = score;
            break;
          case 4:
            scores.sociability_score = score;
            break;
          case 5:
            scores.social_cognition_score = score;
            break;
          case 6:
            scores.courage_score = score;
            break;
        }
      } else if (item.trait) {
        // Fallback to trait name matching if ID is not available
        const trait = item.trait.toLowerCase().trim().replace(/[\s_-]+/g, '');
        if (trait.includes('gratitude')) {
          scores.gratitude_score = score;
        } else if (trait.includes('resilience')) {
          scores.resilience_score = score;
        } else if (trait.includes('empathy')) {
          scores.empathy_score = score;
        } else if (trait.includes('sociability')) {
          scores.sociability_score = score;
        } else if (trait.includes('socialcognition') || trait.includes('social') && trait.includes('cognition')) {
          scores.social_cognition_score = score;
        } else if (trait.includes('courage') || trait.includes('bravery')) {
          scores.courage_score = score;
        }
      }
    });
    
    return scores;
  } catch (e) {
    console.error('Error parsing legacy assessment:', e, 'Data:', assessmentDataJson);
    return null;
  }
};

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

export default function AllDataPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<Submission[]>([]);
  const [filteredData, setFilteredData] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [expandedCells, setExpandedCells] = useState<Set<string>>(new Set());
  
  // New settings state
  const [viewMode, setViewMode] = useState<'focused' | 'developer'>('focused');
  const [dataSource, setDataSource] = useState<'all' | 'detailed' | 'legacy'>('all');
  const [exportFormat, setExportFormat] = useState<'xlsx' | 'csv' | 'json'>('xlsx');

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/dashboard/export?dateFilter=${dateFilter}`);
      const result = await response.json();
      
      // Data is already parsed by the API, no need to parse again
      setData(result.data);
      setFilteredData(result.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [dateFilter]);

  useEffect(() => {
    let filtered = [...data];

    // Apply data source filter
    if (dataSource !== 'all') {
      filtered = filtered.filter(item => item.source === dataSource);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.name_hindi.includes(searchTerm) ||
        item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.mobile.includes(searchTerm) ||
        item.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.district.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply gender filter
    if (genderFilter !== 'all') {
      filtered = filtered.filter(item => item.gender === genderFilter);
    }

    // Apply state filter
    if (stateFilter !== 'all') {
      filtered = filtered.filter(item => item.state === stateFilter);
    }

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [searchTerm, genderFilter, stateFilter, dataSource, data]);

  const handleExportFiltered = () => {
    // Create filename: Anandak_Data_DDMMYYYY_Timestamp
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const timestamp = now.getTime();
    const fileName = `Anandak_Data_${day}${month}${year}_${timestamp}`;
    
    if (exportFormat === 'xlsx') {
      // Separate data by source
      const detailedData = filteredData.filter(item => item.source === 'detailed').map(item => ({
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

      const legacyData = filteredData.filter(item => item.source === 'legacy').map(item => ({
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

      XLSX.writeFile(wb, `${fileName}.xlsx`, { bookType: 'xlsx', cellStyles: true });
    } else {
      // For CSV and JSON, export all data together
      const exportData = filteredData.map(item => ({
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
        'Gratitude Score': item.gratitude_score ?? 'N/A',
        'Resilience Score': item.resilience_score ?? 'N/A',
        'Empathy Score': item.empathy_score ?? 'N/A',
        'Sociability Score': item.sociability_score ?? 'N/A',
        'Social Cognition Score': item.social_cognition_score ?? 'N/A',
        'Courage Score': item.courage_score ?? 'N/A',
        'Final Assessment': item.final_assessment,
        'Submitted At': formatDateTime(item.created_at),
        'Source': capitalizeSource(item.source)
      }));

      if (exportFormat === 'csv') {
        const ws = XLSX.utils.json_to_sheet(exportData);
        const csv = XLSX.utils.sheet_to_csv(ws);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${fileName}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else if (exportFormat === 'json') {
        const json = JSON.stringify(exportData, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${fileName}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    }
  };

  const uniqueGenders = Array.from(new Set(data.map(item => item.gender)));
  const uniqueStates = Array.from(new Set(data.map(item => item.state))).sort();

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">{t.allData.title}</h1>
            <p className="text-gray-600 mt-2">
              {t.allData.showing} {filteredData.length} {t.allData.of} {data.length} {t.allData.submissions}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchData} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button onClick={handleExportFiltered}>
              <Download className="h-4 w-4 mr-2" />
              {t.allData.exportFiltered}
            </Button>
          </div>
        </div>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>View Settings</CardTitle>
            <CardDescription>Configure how you want to view and export the data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">View Mode</label>
                <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="focused">Focused View</SelectItem>
                    <SelectItem value="developer">Developer View (Raw Data)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Data Source</label>
                <Select value={dataSource} onValueChange={(value: any) => setDataSource(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tables</SelectItem>
                    <SelectItem value="detailed">Detailed Table Only</SelectItem>
                    <SelectItem value="legacy">Legacy Table Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Export Format</label>
                <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                    <SelectItem value="csv">CSV (.csv)</SelectItem>
                    <SelectItem value="json">JSON (.json)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {t.allData.filtersSearch}
            </CardTitle>
            <CardDescription>{t.allData.filterDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t.allData.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t.allData.timeRange} />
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

              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t.overview.gender} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.allData.allGenders}</SelectItem>
                  {uniqueGenders.map(gender => (
                    <SelectItem key={gender} value={gender}>{gender}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={stateFilter} onValueChange={setStateFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t.overview.location} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t.allData.allStates}</SelectItem>
                  {uniqueStates.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(searchTerm || genderFilter !== 'all' || stateFilter !== 'all') && (
              <div className="mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setGenderFilter('all');
                    setStateFilter('all');
                  }}
                >
                  {t.allData.clearFilters}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              {viewMode === 'focused' ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px]">{t.overview.name}</TableHead>
                      <TableHead>{t.overview.age}</TableHead>
                      <TableHead>{t.overview.gender}</TableHead>
                      <TableHead>{t.allData.contact}</TableHead>
                      <TableHead>State</TableHead>
                      <TableHead>District</TableHead>
                      <TableHead>{t.allData.totalScore}</TableHead>
                      <TableHead className="text-center">{t.overview.traits}</TableHead>
                      <TableHead>{t.overview.date}</TableHead>
                      <TableHead>{t.allData.source}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{submission.name}</div>
                          <div className="text-xs text-gray-500">{submission.name_hindi}</div>
                        </div>
                      </TableCell>
                      <TableCell>{submission.age}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{submission.gender}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{submission.country_code} {submission.mobile}</div>
                          <div className="text-xs text-gray-500">{submission.email || '-'}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{submission.state}</TableCell>
                      <TableCell className="text-sm">{submission.district}</TableCell>
                      <TableCell>
                        <Badge className="font-bold">{submission.total_score}</Badge>
                      </TableCell>
                      <TableCell>
                        {submission.gratitude_score !== null || submission.gratitude_score !== undefined ? (
                          <div className="grid grid-cols-2 gap-1 text-xs">
                            <div>G: {submission.gratitude_score ?? 'N/A'}</div>
                            <div>R: {submission.resilience_score ?? 'N/A'}</div>
                            <div>E: {submission.empathy_score ?? 'N/A'}</div>
                            <div>S: {submission.sociability_score ?? 'N/A'}</div>
                            <div>SC: {submission.social_cognition_score ?? 'N/A'}</div>
                            <div>C: {submission.courage_score ?? 'N/A'}</div>
                          </div>
                        ) : (
                          <Badge variant="secondary" className="text-xs">No Data</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(submission.created_at)}
                        <br />
                        <span className="text-xs text-gray-500">
                          {new Date(submission.created_at).toLocaleTimeString('en-GB')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={submission.source === 'detailed' ? 'default' : 'secondary'}>
                          {capitalizeSource(submission.source)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {currentItems.length > 0 && Object.keys(currentItems[0]).map((key) => (
                        <TableHead key={key} className="whitespace-nowrap">{key}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((submission, idx) => (
                      <TableRow key={idx}>
                        {Object.entries(submission).map(([key, value], valueIdx) => {
                          const cellId = `${idx}-${valueIdx}`;
                          const isExpanded = expandedCells.has(cellId);
                          let displayValue = '';
                          
                          if (typeof value === 'object' && value !== null) {
                            displayValue = JSON.stringify(value);
                          } else {
                            displayValue = String(value || '-');
                          }
                          
                          const shouldTruncate = displayValue.length > 100;
                          const truncatedValue = shouldTruncate && !isExpanded 
                            ? displayValue.substring(0, 100) + '...' 
                            : displayValue;
                          
                          return (
                            <TableCell 
                              key={valueIdx} 
                              className="text-xs relative max-w-xs"
                              style={{ 
                                maxHeight: isExpanded ? 'none' : '3.6em',
                                overflow: 'hidden',
                                whiteSpace: isExpanded ? 'normal' : 'nowrap',
                                textOverflow: isExpanded ? 'clip' : 'ellipsis'
                              }}
                            >
                              <div className={isExpanded ? 'break-words' : ''}>
                                {truncatedValue}
                              </div>
                              {shouldTruncate && (
                                <button
                                  onClick={() => {
                                    const newExpanded = new Set(expandedCells);
                                    if (isExpanded) {
                                      newExpanded.delete(cellId);
                                    } else {
                                      newExpanded.add(cellId);
                                    }
                                    setExpandedCells(newExpanded);
                                  }}
                                  className="text-blue-600 hover:text-blue-800 underline ml-1 text-xs"
                                >
                                  {isExpanded ? 'Show less' : 'Show more'}
                                </button>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-gray-600">
                  {t.allData.showing} {indexOfFirstItem + 1} {t.allData.of} {Math.min(indexOfLastItem, filteredData.length)} {t.allData.of} {filteredData.length} {t.allData.results}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    {t.allData.previous}
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    {totalPages > 5 && (
                      <>
                        <span className="px-2">...</span>
                        <Button
                          variant={currentPage === totalPages ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    {t.allData.next}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
