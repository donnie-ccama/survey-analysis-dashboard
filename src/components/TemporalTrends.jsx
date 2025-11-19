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
  CircularProgress
} from '@mui/material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { surveyService } from '../services/surveyService';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'];

function TemporalTrends() {
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('responses');
  const [trendData, setTrendData] = useState([]);
  const [constituencies, setConstituencies] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (allData.length > 0) {
      calculateTrends();
    }
  }, [selectedMetric, allData]);

  const loadData = async () => {
    try {
      const data = await surveyService.getAllSurveyData();
      setAllData(data);
      
      const uniqueConstituencies = [...new Set(data.map(item => item.constituency))];
      setConstituencies(uniqueConstituencies);
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const calculateTrends = () => {
    // Group data by year and month
    const timeGroups = {};
    
    allData.forEach(item => {
      const date = new Date(item.timestamp);
      const year = item.surveyYear || date.getFullYear();
      const month = date.getMonth() + 1;
      const key = `${year}-${String(month).padStart(2, '0')}`;
      
      if (!timeGroups[key]) {
        timeGroups[key] = {
          period: key,
          year,
          month,
          total: 0,
          byConstituency: {}
        };
        
        constituencies.forEach(constituency => {
          timeGroups[key].byConstituency[constituency] = { count: 0, values: [] };
        });
      }
      
      timeGroups[key].total++;
      
      if (timeGroups[key].byConstituency[item.constituency]) {
        timeGroups[key].byConstituency[item.constituency].count++;
        
        // Collect numeric values
        Object.entries(item).forEach(([key, value]) => {
          if (!['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(key)) {
            const numVal = parseFloat(value);
            if (!isNaN(numVal)) {
              timeGroups[key].byConstituency[item.constituency].values.push(numVal);
            }
          }
        });
      }
    });
    
    // Convert to array and sort by period
    const trends = Object.values(timeGroups)
      .sort((a, b) => a.period.localeCompare(b.period))
      .map(group => {
        const result = {
          period: group.period,
          displayPeriod: `${group.year}-${String(group.month).padStart(2, '0')}`,
          total: group.total
        };
        
        // Add constituency-specific metrics
        constituencies.forEach(constituency => {
          const constData = group.byConstituency[constituency];
          result[`${constituency}_count`] = constData.count;
          
          if (constData.values.length > 0) {
            result[`${constituency}_avg`] = 
              (constData.values.reduce((a, b) => a + b, 0) / constData.values.length).toFixed(2);
          } else {
            result[`${constituency}_avg`] = 0;
          }
        });
        
        return result;
      });
    
    setTrendData(trends);
  };

  const getChartDataKeys = () => {
    if (selectedMetric === 'responses') {
      return constituencies.map(constituency => `${constituency}_count`);
    } else {
      return constituencies.map(constituency => `${constituency}_avg`);
    }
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
        Temporal Trends
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Track how survey metrics change over time
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <FormControl fullWidth>
            <InputLabel>Metric to Track</InputLabel>
            <Select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              label="Metric to Track"
            >
              <MenuItem value="responses">Response Count</MenuItem>
              <MenuItem value="scores">Average Scores</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {/* Trend Visualizations */}
      <Grid container spacing={3}>
        {/* Line Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {selectedMetric === 'responses' ? 'Response Volume' : 'Average Scores'} Over Time
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="displayPeriod" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                {getChartDataKeys().map((key, index) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth={2}
                    name={key.replace('_count', '').replace('_avg', '')}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Area Chart for Total Responses */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Total Response Trend (All Constituencies)
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="displayPeriod" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.6}
                  name="Total Responses"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Summary Statistics */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Trend Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Total Time Periods
                    </Typography>
                    <Typography variant="h4">
                      {trendData.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Months with responses
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Peak Month
                    </Typography>
                    <Typography variant="h4">
                      {trendData.length > 0 
                        ? trendData.reduce((max, item) => item.total > max.total ? item : max).displayPeriod
                        : 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Highest response volume
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Total Responses
                    </Typography>
                    <Typography variant="h4">
                      {trendData.reduce((sum, item) => sum + item.total, 0)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Across all periods
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default TemporalTrends;
