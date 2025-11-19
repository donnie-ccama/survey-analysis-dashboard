import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  CircularProgress
} from '@mui/material';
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
  ResponsiveContainer
} from 'recharts';
import { surveyService } from '../services/surveyService';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

function ExecutiveOverview() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalResponses: 0,
    avgSatisfaction: 0,
    constituencies: [],
    trends: []
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await surveyService.getAllSurveyData();
      
      // Calculate summary statistics
      const totalResponses = data.length;
      
      // Group by constituency
      const constituencies = data.reduce((acc, item) => {
        const existing = acc.find(c => c.name === item.constituency);
        if (existing) {
          existing.count++;
        } else {
          acc.push({ name: item.constituency, count: 1 });
        }
        return acc;
      }, []);

      // Calculate average satisfaction (if applicable)
      const satisfactionScores = data
        .filter(item => item.overallSatisfaction)
        .map(item => item.overallSatisfaction);
      
      const avgSatisfaction = satisfactionScores.length > 0
        ? (satisfactionScores.reduce((a, b) => a + b, 0) / satisfactionScores.length).toFixed(2)
        : 0;

      // Group by year for trends
      const trends = data.reduce((acc, item) => {
        const year = item.surveyYear || new Date(item.timestamp).getFullYear();
        const existing = acc.find(t => t.year === year);
        if (existing) {
          existing.responses++;
        } else {
          acc.push({ year, responses: 1 });
        }
        return acc;
      }, []).sort((a, b) => a.year - b.year);

      setStats({
        totalResponses,
        avgSatisfaction,
        constituencies,
        trends
      });
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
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
        Executive Overview
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        High-level summary of all survey data across constituencies and years
      </Typography>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Responses
              </Typography>
              <Typography variant="h3">
                {stats.totalResponses}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Constituencies
              </Typography>
              <Typography variant="h3">
                {stats.constituencies.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Avg Satisfaction
              </Typography>
              <Typography variant="h3">
                {stats.avgSatisfaction || 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Responses by Constituency
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.constituencies}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {stats.constituencies.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Response Trends by Year
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="responses" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Response Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.constituencies}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ExecutiveOverview;
