import * as XLSX from 'xlsx';
import Fuse from 'fuse.js';

class SurveyService {
  constructor() {
    this.cache = null;
    this.fuse = null;
  }

  /**
   * Initialize search index
   */
  initializeSearch(data) {
    const options = {
      keys: [
        'constituency',
        'surveyType',
        'surveyYear',
        'timestamp'
      ],
      threshold: 0.3,
      includeScore: true
    };
    this.fuse = new Fuse(data, options);
  }

  /**
   * Search survey data using Fuse.js
   */
  searchData(query) {
    // Ensure we have data
    if (!this.cache) {
      // If no cache, we can't search synchronously. 
      // The caller should have called getAllSurveyData() first.
      // But we can try to generate it if it's just mock data.
      this.cache = this.generateMockData();
    }
    
    if (!this.fuse) {
      this.initializeSearch(this.cache);
    }

    if (!query) return this.cache;

    if (!this.fuse) return [];

    const results = this.fuse.search(query);
    return results.map(result => result.item);
  }

  /**
   * Get list of available surveys (Mock implementation)
   */
  async getAvailableSurveys() {
    // In a real app, this would list files from the server/drive
    const surveys = [
      { id: 1, name: 'Employee Culture & Climate 2025', type: 'Culture & Climate', year: 2025, constituency: 'Employees', date: '2025-05-15' },
      { id: 2, name: 'Parent Satisfaction 2025', type: 'General Survey', year: 2025, constituency: 'Parents', date: '2025-05-10' },
      { id: 3, name: 'Student Safety Survey 2025', type: 'Safety', year: 2025, constituency: 'Students', date: '2025-04-20' },
      { id: 4, name: 'Faculty Compensation 2024', type: 'Compensation & Benefits', year: 2024, constituency: 'Faculty', date: '2024-11-15' },
      { id: 5, name: '3rd Grade Experience 2024', type: '3rd Grade Survey', year: 2024, constituency: 'Students', date: '2024-05-20' },
      { id: 6, name: 'Employee Culture & Climate 2024', type: 'Culture & Climate', year: 2024, constituency: 'Employees', date: '2024-05-15' },
      { id: 7, name: 'Parent Satisfaction 2024', type: 'General Survey', year: 2024, constituency: 'Parents', date: '2024-05-10' },
      { id: 8, name: 'Employee Culture & Climate 2023', type: 'Culture & Climate', year: 2023, constituency: 'Employees', date: '2023-05-15' },
      { id: 9, name: 'Parent Satisfaction 2023', type: 'General Survey', year: 2023, constituency: 'Parents', date: '2023-05-10' },
      { id: 10, name: 'Employee Culture & Climate 2022', type: 'Culture & Climate', year: 2022, constituency: 'Employees', date: '2022-05-15' },
    ];
    return surveys;
  }

  /**
   * Download survey data as Excel file
   */
  async downloadSurvey(survey) {
    // Get all data (or fetch specific data for this survey)
    const allData = await this.getAllSurveyData();
    
    // Filter data to match the requested survey
    // In a real app, you might fetch the specific file content
    const surveyData = allData.filter(item => 
      item.surveyYear === survey.year && 
      item.constituency === survey.constituency &&
      (item.surveyType === survey.type || survey.type === 'General Survey') // Loose matching for mock data
    );

    // If no data matches exactly, just give some mock data for the download to work
    const dataToExport = surveyData.length > 0 ? surveyData : allData.slice(0, 50);

    // Create workbook
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Survey Data");

    // Generate file and trigger download
    XLSX.writeFile(wb, `${survey.name.replace(/\s+/g, '_')}.xlsx`);
  }

  /**
   * Load all survey data from Excel files
   * In production, this would load from your Google Drive or API
   * For now, we'll return mock data for demonstration
   */
  async getAllSurveyData() {
    // Return cached data if available
    if (this.cache) {
      return this.cache;
    }

    // In production, you would:
    // 1. Fetch files from Google Drive API
    // 2. Parse Excel files using XLSX
    // 3. Consolidate into unified format
    
    // For now, return mock data structure that matches your survey schema
    const mockData = this.generateMockData();
    this.cache = mockData;
    return mockData;
  }

  /**
   * Import data from file and add to master database
   */
  async importData(file) {
    const newData = await this.loadFromFile(file);
    
    // Validate data
    const validationErrors = this.validateData(newData);
    if (validationErrors.length > 0) {
      return { success: false, errors: validationErrors };
    }

    if (!this.cache) {
      await this.getAllSurveyData();
    }
    this.cache = [...this.cache, ...newData];
    // Re-initialize search index with new data
    this.initializeSearch(this.cache);
    return { success: true, count: newData.length };
  }

  /**
   * Validate transformed data
   */
  validateData(data) {
    const errors = [];
    if (!data || data.length === 0) {
      errors.push("File contains no data.");
      return errors;
    }

    // Limit error reporting to first 20 errors to avoid flooding
    const MAX_ERRORS = 20;

    for (let i = 0; i < data.length; i++) {
      if (errors.length >= MAX_ERRORS) {
        errors.push(`...and ${data.length - i} more errors.`);
        break;
      }

      const row = data[i];
      const rowNum = i + 2; // +1 for 0-based, +1 for header
      
      // Check required fields
      if (!row.constituency) errors.push(`Row ${rowNum}: Missing 'Constituency'`);
      if (!row.surveyType) errors.push(`Row ${rowNum}: Missing 'Survey Type'`);
      if (!row.surveyYear) errors.push(`Row ${rowNum}: Missing 'Year'`);
      
      // Check data types
      if (row.surveyYear && isNaN(row.surveyYear)) {
        errors.push(`Row ${rowNum}: Invalid Year '${row.surveyYear}'`);
      }
      
      // Check scores (optional but if present must be numeric)
      const scoreFields = ['overallSatisfaction', 'communication', 'leadership', 'resources', 'workEnvironment', 'professionalDevelopment', 'compensation', 'benefits', 'curriculum', 'facilities', 'safety'];
      scoreFields.forEach(field => {
        if (row[field] !== undefined && row[field] !== '' && row[field] !== null && isNaN(parseFloat(row[field]))) {
          errors.push(`Row ${rowNum}: Invalid score for '${field}'`);
        }
      });
    }

    return errors;
  }

  /**
   * Download data template
   */
  downloadTemplate() {
    const headers = [
      {
        Timestamp: '2025-01-01',
        Constituency: 'Employees',
        'Survey Type': 'Culture & Climate',
        Year: 2025,
        overallSatisfaction: 5,
        communication: 4,
        leadership: 3,
        resources: 4,
        workEnvironment: 5,
        professionalDevelopment: 4,
        compensation: 3,
        benefits: 4,
        curriculum: '',
        facilities: 5,
        safety: 5
      }
    ];
    
    const ws = XLSX.utils.json_to_sheet(headers);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Survey_Data_Template.xlsx");
  }

  /**
   * Load survey data from uploaded Excel files
   */
  async loadFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          
          // Parse the first sheet
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          
          // Transform data to unified format
          const transformedData = this.transformSurveyData(jsonData, file.name);
          resolve(transformedData);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Transform raw survey data to unified format
   */
  transformSurveyData(rawData, filename) {
    // Extract constituency and survey type from filename or data
    const fileConstituency = this.extractConstituency(filename);
    const fileSurveyType = this.extractSurveyType(filename);
    
    return rawData.map(row => ({
      timestamp: row.Timestamp || row.timestamp || new Date().toISOString(),
      constituency: row.Constituency || fileConstituency,
      surveyType: row['Survey Type'] || row.surveyType || fileSurveyType,
      surveyYear: row.Year || new Date(row.Timestamp || Date.now()).getFullYear(),
      ...row
    }));
  }

  /**
   * Extract constituency from filename
   */
  extractConstituency(filename) {
    const lower = filename.toLowerCase();
    if (lower.includes('employee')) return 'Employees';
    if (lower.includes('student')) return 'Students';
    if (lower.includes('parent')) return 'Parents';
    if (lower.includes('faculty')) return 'Faculty';
    return 'Unknown';
  }

  /**
   * Extract survey type from filename
   */
  extractSurveyType(filename) {
    const lower = filename.toLowerCase();
    if (lower.includes('culture') || lower.includes('climate')) return 'Culture & Climate';
    if (lower.includes('compensation') || lower.includes('benefits')) return 'Compensation & Benefits';
    if (lower.includes('3rd') || lower.includes('third')) return '3rd Grade Survey';
    if (lower.includes('4th') || lower.includes('fourth')) return '4th Grade Survey';
    if (lower.includes('5th') || lower.includes('fifth')) return '5th Grade Survey';
    if (lower.includes('6th') || lower.includes('sixth')) return '6th Grade Survey';
    return 'General Survey';
  }

  /**
   * Generate mock data for demonstration
   */
  generateMockData() {
    const constituencies = ['Employees', 'Students', 'Parents', 'Faculty'];
    const surveyTypes = ['Culture & Climate', 'Compensation & Benefits', '3rd Grade Survey', 'General Survey'];
    const years = [2022, 2023, 2024, 2025];
    const mockData = [];

    // Generate sample data
    for (let i = 0; i < 200; i++) {
      const constituency = constituencies[Math.floor(Math.random() * constituencies.length)];
      const surveyType = surveyTypes[Math.floor(Math.random() * surveyTypes.length)];
      const year = years[Math.floor(Math.random() * years.length)];
      const month = Math.floor(Math.random() * 12) + 1;
      const day = Math.floor(Math.random() * 28) + 1;
      
      mockData.push({
        timestamp: new Date(year, month - 1, day).toISOString(),
        constituency,
        surveyType,
        surveyYear: year,
        overallSatisfaction: Math.random() * 5,
        communication: Math.random() * 5,
        leadership: Math.random() * 5,
        resources: Math.random() * 5,
        workEnvironment: Math.random() * 5,
        professionalDevelopment: Math.random() * 5,
        compensation: constituency === 'Employees' ? Math.random() * 5 : undefined,
        benefits: constituency === 'Employees' ? Math.random() * 5 : undefined,
        curriculum: ['Students', 'Parents'].includes(constituency) ? Math.random() * 5 : undefined,
        facilities: Math.random() * 5,
        safety: Math.random() * 5
      });
    }

    return mockData;
  }

  /**
   * Clear cache to force reload
   */
  clearCache() {
    this.cache = null;
  }

  /**
   * Filter data by constituency
   */
  filterByConstituency(data, constituency) {
    return data.filter(item => item.constituency === constituency);
  }

  /**
   * Filter data by year
   */
  filterByYear(data, year) {
    return data.filter(item => item.surveyYear === year);
  }

  /**
   * Filter data by survey type
   */
  filterBySurveyType(data, surveyType) {
    return data.filter(item => item.surveyType === surveyType);
  }

  /**
   * Get unique values for a field
   */
  getUniqueValues(data, field) {
    return [...new Set(data.map(item => item[field]))];
  }

  /**
   * Calculate average for numeric fields
   */
  calculateAverage(data, field) {
    const values = data
      .map(item => parseFloat(item[field]))
      .filter(value => !isNaN(value));
    
    if (values.length === 0) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }
}

// Export singleton instance
export const surveyService = new SurveyService();
// Add to your component
const handleFileUpload = async (files) => {
  const data = await Promise.all(
    Array.from(files).map(file => surveyService.loadFromFile(file))
  );
  // Process loaded data
};
