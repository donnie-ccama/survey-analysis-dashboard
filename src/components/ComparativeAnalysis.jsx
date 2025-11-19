import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Paper,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { surveyService } from '../services/surveyService';

function ComparativeAnalysis() {
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState([]);
  const [compareBy, setCompareBy] = useState('constituency');
  const [comparisonData, setComparisonData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (allData.length > 0) {
      performComparison();
    }
  }, [compareBy, allData]);

  const loadData = async () => {
    try {
      const data = await surveyService.getAllSurveyData();
      setAllData(data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const performComparison = () => {
    if (compareBy === 'constituency') {
      compareByConstituency();
    } else if (compareBy === 'year') {
      compareByYear();
    } else if (compareBy === 'surveyType') {
      compareBySurveyType();
    }
  };

  const compareByConstituency = () => {
    const constituencies = [...new Set(allData.map(item => item.constituency))];
    
    const comparison = constituencies.map(constituency => {
      const constData = allData.filter(item => item.constituency === constituency);
      const numericValues = [];
      
      constData.forEach(item => {
        Object.entries(item).forEach(([key, value]) => {
          if (!['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(key)) {
            const numVal = parseFloat(value);
            if (!isNaN(numVal)) {
              numericValues.push(numVal);
            }
          }
        });
      });
      
      return {
        name: constituency,
        responses: constData.length,
        avgScore: numericValues.length > 0 
          ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(2)
          : 0,
        totalResponses: numericValues.length
      };
    });

    setComparisonData(comparison);
  };

  const compareByYear = () => {
    const years = [...new Set(allData.map(item => 
      item.surveyYear || new Date(item.timestamp).getFullYear()
    ))].sort();
    
    const comparison = years.map(year => {
      const yearData = allData.filter(item => {
        const itemYear = item.surveyYear || new Date(item.timestamp).getFullYear();
        return itemYear === year;
      });
      
      const numericValues = [];
      yearData.forEach(item => {
        Object.entries(item).forEach(([key, value]) => {
          if (!['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(key)) {
            const numVal = parseFloat(value);
            if (!isNaN(numVal)) {
              numericValues.push(numVal);
            }
          }
        });
      });
      
      return {
        name: year.toString(),
        responses: yearData.length,
        avgScore: numericValues.length > 0 
          ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(2)
          : 0,
        totalResponses: numericValues.length
      };
    });

    setComparisonData(comparison);
  };

  const compareBySurveyType = () => {
    const surveyTypes = [...new Set(allData.map(item => item.surveyType))];
    
    const comparison = surveyTypes.map(type => {
      const typeData = allData.filter(item => item.surveyType === type);
      const numericValues = [];
      
      typeData.forEach(item => {
        Object.entries(item).forEach(([key, value]) => {
          if (!['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(key)) {
            const numVal = parseFloat(value);
            if (!isNaN(numVal)) {
              numericValues.push(numVal);
            }
          }
        });
      });
      
      return {
        name: type,
        responses: typeData.length,
        avgScore: numericValues.length > 0 
          ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(2)
          : 0,
        totalResponses: numericValues.length
      };
    });

    setComparisonData(comparison);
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
        Comparative Analysis
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Compare survey results across different dimensions
      </Typography>

      {/* Comparison Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <FormControl fullWidth>
            <InputLabel>Compare By</InputLabel>
            <Select
              value={compareBy}
              onChange={(e) => setCompareBy(e.target.value)}
              label="Compare By"
            >
              <MenuItem value="constituency">Constituency</MenuItem>
              <MenuItem value="year">Year</MenuItem>
              <MenuItem value="surveyType">Survey Type</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            {comparisonData.map((item, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {item.name}
                    </Typography>
                    <Typography variant="h4" color="primary">
                      {item.avgScore}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Average Score
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Chip 
                        label={`${item.responses} Surveys`} 
                        size="small" 
                        sx={{ mr: 1 }} 
                      />
                      <Chip 
                        label={`${item.totalResponses} Values`} 
                        size="small" 
                        color="primary" 
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Response Count Comparison */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Response Count Comparison
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="responses" fill="#8884d8" name="Number of Surveys" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Average Score Comparison */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Average Score Comparison
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgScore" fill="#82ca9d" name="Average Score" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Trend Line (if comparing by year) */}
        {compareBy === 'year' && (
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Trend Over Time
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="avgScore" 
                    stroke="#8884d8" 
                    strokeWidth={2} 
                    name="Average Score" 
                  />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="responses" 
                    stroke="#82ca9d" 
                    strokeWidth={2} 
                    name="Response Count" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

export default ComparativeAnalysis;
