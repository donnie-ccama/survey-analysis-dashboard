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

const COLORS = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', 
  '#a4de6c', '#d0ed57', '#ffc0cb', '#40e0d0', '#ff6347', '#ba55d3'
];

function TemporalTrends() {
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('scores');
  const [trendData, setTrendData] = useState([]);
  const [categories, setCategories] = useState([]);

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
      
      // Define categories to track
      const trackableCategories = [
        'overallSatisfaction',
        'communication',
        'leadership',
        'resources',
        'workEnvironment',
        'professionalDevelopment',
        'compensation',
        'benefits',
        'curriculum',
        'facilities',
        'safety'
      ];
      setCategories(trackableCategories);
      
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
      const timeKey = `${year}-${String(month).padStart(2, '0')}`;
      
      if (!timeGroups[timeKey]) {
        timeGroups[timeKey] = {
          period: timeKey,
          year,
          month,
          total: 0,
          byCategory: {}
        };
        
        categories.forEach(category => {
          timeGroups[timeKey].byCategory[category] = { count: 0, sum: 0 };
        });
      }
      
      timeGroups[timeKey].total++;
      
      // Aggregate scores for each category
      categories.forEach(category => {
        const val = parseFloat(item[category]);
        if (!isNaN(val)) {
          timeGroups[timeKey].byCategory[category].count++;
          timeGroups[timeKey].byCategory[category].sum += val;
        }
      });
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
        
        // Add category-specific metrics
        categories.forEach(category => {
          const catData = group.byCategory[category];
          
          if (catData.count > 0) {
            result[category] = (catData.sum / catData.count).toFixed(2);
          } else {
            result[category] = null; // No data for this category in this period
          }
        });
        
        return result;
      });
    
    setTrendData(trends);
  };

  const getChartDataKeys = () => {
    return categories;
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
          <Typography variant="subtitle1" gutterBottom>
            Tracking Average Scores by Category
          </Typography>
          <Typography variant="body2" color="text.secondary">
            The chart below shows the average satisfaction scores for different categories over time.
          </Typography>
        </CardContent>
      </Card>

      {/* Trend Visualizations */}
      <Grid container spacing={3}>
        {/* Line Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Category Satisfaction Trends
            </Typography>
            <ResponsiveContainer width="100%" height={500}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="displayPeriod" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80}
                />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Legend />
                {getChartDataKeys().map((key, index) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth={2}
                    connectNulls
                    name={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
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
