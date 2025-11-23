import * as XLSX from 'xlsx';

export interface ExportData {
  id: string | number;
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
}

const ORANGE_HEADER_COLOR = 'FF8C00'; // Orange color for headers

export function formatDataForExport(data: ExportData[]) {
  return data.map(item => ({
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
    'Submitted At': new Date(item.created_at).toLocaleString(),
    'Source': item.source
  }));
}

export function createStyledWorksheet(data: any[], sheetName: string = 'Sheet1') {
  const ws = XLSX.utils.json_to_sheet(data);
  
  // Get the range
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  
  // Style header row (row 0)
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    if (!ws[cellAddress]) continue;
    
    ws[cellAddress].s = {
      fill: {
        patternType: 'solid',
        fgColor: { rgb: ORANGE_HEADER_COLOR },
        bgColor: { rgb: ORANGE_HEADER_COLOR }
      },
      font: {
        bold: true,
        color: { rgb: 'FFFFFF' },
        sz: 12
      },
      alignment: {
        horizontal: 'center',
        vertical: 'center'
      }
    };
  }
  
  // Set column widths
  const colWidths = [
    { wch: 10 }, // ID
    { wch: 20 }, // Name
    { wch: 20 }, // Name (Hindi)
    { wch: 8 },  // Age
    { wch: 10 }, // Gender
    { wch: 12 }, // Country Code
    { wch: 15 }, // Mobile
    { wch: 25 }, // Email
    { wch: 15 }, // State
    { wch: 15 }, // District
    { wch: 12 }, // Total Score
    { wch: 15 }, // Gratitude Score
    { wch: 15 }, // Resilience Score
    { wch: 15 }, // Empathy Score
    { wch: 15 }, // Sociability Score
    { wch: 20 }, // Social Cognition Score
    { wch: 15 }, // Courage Score
    { wch: 40 }, // Final Assessment
    { wch: 20 }, // Submitted At
    { wch: 12 }  // Source
  ];
  ws['!cols'] = colWidths;
  
  return ws;
}

export function exportToExcel(data: ExportData[], filename: string, separate: boolean = false) {
  const wb = XLSX.utils.book_new();
  
  if (separate) {
    // Separate sheets for detailed and legacy data
    const detailedData = data.filter(item => item.source === 'detailed');
    const legacyData = data.filter(item => item.source === 'legacy');
    
    if (detailedData.length > 0) {
      const formattedDetailed = formatDataForExport(detailedData);
      const wsDetailed = createStyledWorksheet(formattedDetailed);
      XLSX.utils.book_append_sheet(wb, wsDetailed, 'Detailed Table');
    }
    
    if (legacyData.length > 0) {
      const formattedLegacy = formatDataForExport(legacyData);
      const wsLegacy = createStyledWorksheet(formattedLegacy);
      XLSX.utils.book_append_sheet(wb, wsLegacy, 'Legacy Table');
    }
  } else {
    // Single sheet with all data
    const formattedData = formatDataForExport(data);
    const ws = createStyledWorksheet(formattedData);
    XLSX.utils.book_append_sheet(wb, ws, 'All Data');
  }
  
  XLSX.writeFile(wb, filename);
}

export function exportToCSV(data: ExportData[], filename: string) {
  const formattedData = formatDataForExport(data);
  const ws = XLSX.utils.json_to_sheet(formattedData);
  const csv = XLSX.utils.sheet_to_csv(ws);
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToMarkdown(data: ExportData[], filename: string) {
  const formattedData = formatDataForExport(data);
  
  if (formattedData.length === 0) {
    return;
  }
  
  const headers = Object.keys(formattedData[0]);
  let markdown = '# Assessment Submissions\n\n';
  
  // Create table header
  markdown += '| ' + headers.join(' | ') + ' |\n';
  markdown += '| ' + headers.map(() => '---').join(' | ') + ' |\n';
  
  // Add data rows
  formattedData.forEach(row => {
    markdown += '| ' + headers.map(h => String(row[h as keyof typeof row] || '')).join(' | ') + ' |\n';
  });
  
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToJSON(data: ExportData[], filename: string) {
  const formattedData = formatDataForExport(data);
  const json = JSON.stringify(formattedData, null, 2);
  
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
