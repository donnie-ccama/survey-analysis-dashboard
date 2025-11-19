import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { surveyService } from '../services/surveyService';

function AreasOfConcern() {
  const [loading, setLoading] = useState(true);
  const [concerns, setConcerns] = useState({
    critical: [],
    warning: [],
    watchlist: []
  });
  const [lowScores, setLowScores] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await surveyService.getAllSurveyData();
      analyzeForConcerns(data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const analyzeForConcerns = (data) => {
    const questionScores = {};
    const constituencyScores = {};
    
    // Analyze all numeric responses
    data.forEach(item => {
      const constituency = item.constituency;
      
      if (!constituencyScores[constituency]) {
        constituencyScores[constituency] = { scores: [], count: 0 };
      }
      
      Object.entries(item).forEach(([key, value]) => {
        if (!['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(key)) {
          const numVal = parseFloat(value);
          if (!isNaN(numVal)) {
            // Track by question
            if (!questionScores[key]) {
              questionScores[key] = { values: [], constituency: {} };
            }
            questionScores[key].values.push(numVal);
            
            if (!questionScores[key].constituency[constituency]) {
              questionScores[key].constituency[constituency] = [];
            }
            questionScores[key].constituency[constituency].push(numVal);
            
            // Track by constituency
            constituencyScores[constituency].scores.push(numVal);
            constituencyScores[constituency].count++;
          }
        }
      });
    });

    // Calculate averages and identify concerns
    const critical = [];
    const warning = [];
    const watchlist = [];
    const lowScoreData = [];

    // Analyze questions
    Object.entries(questionScores).forEach(([question, data]) => {
      const avg = data.values.reduce((a, b) => a + b, 0) / data.values.length;
      const min = Math.min(...data.values);
      const max = Math.max(...data.values);
      
      const concernItem = {
        question,
        average: avg.toFixed(2),
        min,
        max,
        responses: data.values.length,
        constituencies: Object.entries(data.constituency).map(([constituency, scores]) => ({
          name: constituency,
          avg: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
        }))
      };

      // Assuming a 1-5 scale, flag concerns
      if (avg < 2) {
        critical.push({ ...concernItem, severity: 'critical' });
      } else if (avg < 3) {
        warning.push({ ...concernItem, severity: 'warning' });
      } else if (avg < 3.5) {
        watchlist.push({ ...concernItem, severity: 'watchlist' });
      }

      lowScoreData.push({
        name: question.length > 30 ? question.substring(0, 30) + '...' : question,
        score: parseFloat(avg.toFixed(2)),
        fullName: question
      });
    });

    // Sort low scores
    lowScoreData.sort((a, b) => a.score - b.score);

    setConcerns({ critical, warning, watchlist });
    setLowScores(lowScoreData.slice(0, 15)); // Top 15 lowest scores
  };

  const getSeverityColor = (score) => {
    if (score < 2) return '#f44336'; // red
    if (score < 3) return '#ff9800'; // orange
    if (score < 3.5) return '#ffeb3b'; // yellow
    return '#4caf50'; // green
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
        Areas of Concern
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Identify low-performing areas and potential issues that need attention
      </Typography>

      {/* Summary Alerts */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Alert 
            severity="error" 
            icon={<ErrorIcon />}
            sx={{ height: '100%' }}
          >
            <Typography variant="h6">{concerns.critical.length}</Typography>
            <Typography variant="body2">Critical Issues</Typography>
            <Typography variant="caption">Average score below 2.0</Typography>
          </Alert>
        </Grid>
        <Grid item xs={12} md={4}>
          <Alert 
            severity="warning" 
            icon={<WarningIcon />}
            sx={{ height: '100%' }}
          >
            <Typography variant="h6">{concerns.warning.length}</Typography>
            <Typography variant="body2">Warning Items</Typography>
            <Typography variant="caption">Average score below 3.0</Typography>
          </Alert>
        </Grid>
        <Grid item xs={12} md={4}>
          <Alert 
            severity="info" 
            icon={<InfoIcon />}
            sx={{ height: '100%' }}
          >
            <Typography variant="h6">{concerns.watchlist.length}</Typography>
            <Typography variant="body2">Watchlist Items</Typography>
            <Typography variant="caption">Average score below 3.5</Typography>
          </Alert>
        </Grid>
      </Grid>

      {/* Lowest Scoring Items Chart */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          15 Lowest Scoring Items
        </Typography>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={lowScores} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[0, 5]} />
            <YAxis type="category" dataKey="name" width={200} />
            <Tooltip content={({ payload }) => {
              if (payload && payload.length > 0) {
                return (
                  <Paper sx={{ p: 1 }}>
                    <Typography variant="body2" fontWeight="bold">
                      {payload[0].payload.fullName}
                    </Typography>
                    <Typography variant="body2">
                      Score: {payload[0].value}
                    </Typography>
                  </Paper>
                );
              }
              return null;
            }} />
            <Legend />
            <Bar dataKey="score" name="Average Score">
              {lowScores.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getSeverityColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Paper>

      {/* Detailed Concerns */}
      <Grid container spacing={3}>
        {/* Critical Issues */}
        {concerns.critical.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="error">
                <ErrorIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                Critical Issues (Score &lt; 2.0)
              </Typography>
              <List>
                {concerns.critical.map((item, index) => (
                  <Box key={index}>
                    <ListItem>
                      <ListItemText
                        primary={
                          <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {item.question}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={`Avg: ${item.average}`} 
                                color="error" 
                                size="small" 
                                sx={{ mr: 1 }} 
                              />
                              <Chip 
                                label={`Range: ${item.min}-${item.max}`} 
                                size="small" 
                                sx={{ mr: 1 }} 
                              />
                              <Chip 
                                label={`${item.responses} responses`} 
                                size="small" 
                              />
                            </Box>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              By constituency:
                            </Typography>
                            {item.constituencies.map((constituency, idx) => (
                              <Chip
                                key={idx}
                                label={`${constituency.name}: ${constituency.avg}`}
                                size="small"
                                variant="outlined"
                                sx={{ mr: 0.5, mt: 0.5 }}
                              />
                            ))}
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < concerns.critical.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </Paper>
          </Grid>
        )}

        {/* Warning Items */}
        {concerns.warning.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="warning.main">
                <WarningIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                Warning Items (Score &lt; 3.0)
              </Typography>
              <List>
                {concerns.warning.map((item, index) => (
                  <Box key={index}>
                    <ListItem>
                      <ListItemText
                        primary={
                          <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {item.question}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={`Avg: ${item.average}`} 
                                color="warning" 
                                size="small" 
                                sx={{ mr: 1 }} 
                              />
                              <Chip 
                                label={`Range: ${item.min}-${item.max}`} 
                                size="small" 
                                sx={{ mr: 1 }} 
                              />
                              <Chip 
                                label={`${item.responses} responses`} 
                                size="small" 
                              />
                            </Box>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              By constituency:
                            </Typography>
                            {item.constituencies.map((constituency, idx) => (
                              <Chip
                                key={idx}
                                label={`${constituency.name}: ${constituency.avg}`}
                                size="small"
                                variant="outlined"
                                sx={{ mr: 0.5, mt: 0.5 }}
                              />
                            ))}
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < concerns.warning.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </Paper>
          </Grid>
        )}

        {/* Watchlist Items */}
        {concerns.watchlist.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="info.main">
                <InfoIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                Watchlist Items (Score &lt; 3.5)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Showing first 10 items
              </Typography>
              <List>
                {concerns.watchlist.slice(0, 10).map((item, index) => (
                  <Box key={index}>
                    <ListItem>
                      <ListItemText
                        primary={
                          <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {item.question}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={`Avg: ${item.average}`} 
                                color="info" 
                                size="small" 
                                sx={{ mr: 1 }} 
                              />
                              <Chip 
                                label={`Range: ${item.min}-${item.max}`} 
                                size="small" 
                                sx={{ mr: 1 }} 
                              />
                              <Chip 
                                label={`${item.responses} responses`} 
                                size="small" 
                              />
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < Math.min(concerns.watchlist.length, 10) - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </Paper>
          </Grid>
        )}

        {/* No Concerns Message */}
        {concerns.critical.length === 0 && concerns.warning.length === 0 && concerns.watchlist.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                No Significant Areas of Concern
              </Typography>
              <Typography color="text.secondary">
                All survey metrics are performing within acceptable ranges.
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

export default AreasOfConcern;
