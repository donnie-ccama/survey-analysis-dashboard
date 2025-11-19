import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { surveyService } from '../services/surveyService';

function QueryInterface() {
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    constituency: '',
    year: '',
    searchText: ''
  });
  const [constituencies, setConstituencies] = useState([]);
  const [years, setYears] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, allData]);

  const loadData = async () => {
    try {
      const data = await surveyService.getAllSurveyData();
      setAllData(data);
      setFilteredData(data);
      
      // Extract unique constituencies and years
      const uniqueConstituencies = [...new Set(data.map(item => item.constituency))];
      const uniqueYears = [...new Set(data.map(item => 
        item.surveyYear || new Date(item.timestamp).getFullYear()
      ))].sort();
      
      setConstituencies(uniqueConstituencies);
      setYears(uniqueYears);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allData];

    // Filter by constituency
    if (filters.constituency) {
      filtered = filtered.filter(item => item.constituency === filters.constituency);
    }

    // Filter by year
    if (filters.year) {
      filtered = filtered.filter(item => {
        const itemYear = item.surveyYear || new Date(item.timestamp).getFullYear();
        return itemYear === filters.year;
      });
    }

    // Filter by search text
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      filtered = filtered.filter(item => {
        return Object.values(item).some(value => 
          String(value).toLowerCase().includes(searchLower)
        );
      });
    }

    setFilteredData(filtered);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      constituency: '',
      year: '',
      searchText: ''
    });
  };

  const exportToCSV = () => {
    if (filteredData.length === 0) return;

    const headers = Object.keys(filteredData[0]);
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row => 
        headers.map(header => `"${row[header] || ''}"`).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `survey_results_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Query Interface
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Search and filter survey responses with advanced query capabilities
      </Typography>

      {/* Filters Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Search"
                value={filters.searchText}
                onChange={(e) => handleFilterChange('searchText', e.target.value)}
                placeholder="Search all fields..."
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Constituency</InputLabel>
                <Select
                  value={filters.constituency}
                  onChange={(e) => handleFilterChange('constituency', e.target.value)}
                  label="Constituency"
                >
                  <MenuItem value="">All</MenuItem>
                  {constituencies.map(constituency => (
                    <MenuItem key={constituency} value={constituency}>{constituency}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Year</InputLabel>
                <Select
                  value={filters.year}
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                  label="Year"
                >
                  <MenuItem value="">All</MenuItem>
                  {years.map(year => (
                    <MenuItem key={year} value={year}>{year}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
          
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Showing {filteredData.length} of {allData.length} responses
            </Typography>
            <Button variant="contained" onClick={exportToCSV} disabled={filteredData.length === 0}>
              Export to CSV
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Results Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Timestamp</TableCell>
              <TableCell>Constituency</TableCell>
              <TableCell>Survey Type</TableCell>
              <TableCell>Response Summary</TableCell>
              <TableCell>Year</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.slice(0, 50).map((row, index) => (
              <TableRow key={index} hover>
                <TableCell>{new Date(row.timestamp).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Chip label={row.constituency} size="small" color="primary" />
                </TableCell>
                <TableCell>{row.surveyType}</TableCell>
                <TableCell>
                  {Object.entries(row)
                    .filter(([key]) => !['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(key))
                    .slice(0, 2)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(', ')}
                  ...
                </TableCell>
                <TableCell>{row.surveyYear || new Date(row.timestamp).getFullYear()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredData.length > 50 && (
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Showing first 50 results. Export to CSV to view all {filteredData.length} results.
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default QueryInterface;
