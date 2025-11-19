import * as XLSX from 'xlsx';

class SurveyService {
  constructor() {
    this.cache = null;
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
    const constituency = this.extractConstituency(filename);
    const surveyType = this.extractSurveyType(filename);
    
    return rawData.map(row => ({
      timestamp: row.Timestamp || row.timestamp || new Date().toISOString(),
      constituency,
      surveyType,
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
