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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { surveyService } from '../services/surveyService';

function SurveyAnalysis() {
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState([]);
  const [selectedConstituency, setSelectedConstituency] = useState('');
  const [selectedSurvey, setSelectedSurvey] = useState('');
  const [constituencies, setConstituencies] = useState([]);
  const [surveyTypes, setSurveyTypes] = useState([]);
  const [analysisData, setAnalysisData] = useState({
    questionStats: [],
    responseDistribution: []
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedConstituency && selectedSurvey) {
      analyzeSelectedSurvey();
    }
  }, [selectedConstituency, selectedSurvey, allData]);

  const loadData = async () => {
    try {
      const data = await surveyService.getAllSurveyData();
      setAllData(data);
      
      // Extract unique constituencies and survey types
      const uniqueConstituencies = [...new Set(data.map(item => item.constituency))];
      setConstituencies(uniqueConstituencies);
      
      if (uniqueConstituencies.length > 0) {
        setSelectedConstituency(uniqueConstituencies[0]);
        const types = [...new Set(
          data
            .filter(item => item.constituency === uniqueConstituencies[0])
            .map(item => item.surveyType)
        )];
        setSurveyTypes(types);
        if (types.length > 0) {
          setSelectedSurvey(types[0]);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const handleConstituencyChange = (constituency) => {
    setSelectedConstituency(constituency);
    const types = [...new Set(
      allData
        .filter(item => item.constituency === constituency)
        .map(item => item.surveyType)
    )];
    setSurveyTypes(types);
    if (types.length > 0) {
      setSelectedSurvey(types[0]);
    }
  };

  const analyzeSelectedSurvey = () => {
    const filtered = allData.filter(
      item => item.constituency === selectedConstituency && item.surveyType === selectedSurvey
    );

    if (filtered.length === 0) {
      setAnalysisData({ questionStats: [], responseDistribution: [] });
      return;
    }

    // Analyze numeric responses (ratings, scores)
    const numericFields = {};
    const allFields = Object.keys(filtered[0]);
    
    allFields.forEach(field => {
      if (!['timestamp', 'constituency', 'surveyType', 'surveyYear'].includes(field)) {
        const values = filtered.map(item => item[field]).filter(v => !isNaN(parseFloat(v)));
        if (values.length > 0) {
          const numValues = values.map(v => parseFloat(v));
          numericFields[field] = {
            name: field,
            average: (numValues.reduce((a, b) => a + b, 0) / numValues.length).toFixed(2),
            min: Math.min(...numValues),
            max: Math.max(...numValues),
            count: values.length
          };
        }
      }
    });

    const questionStats = Object.values(numericFields);

    // Create response distribution data
    const responseDistribution = questionStats.map(stat => ({
      question: stat.name.length > 30 ? stat.name.substring(0, 30) + '...' : stat.name,
      average: parseFloat(stat.average)
    }));

    setAnalysisData({ questionStats, responseDistribution });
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
        Survey Analysis
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Detailed analysis of individual survey responses and patterns
      </Typography>

      {/* Selection Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Constituency</InputLabel>
                <Select
                  value={selectedConstituency}
                  onChange={(e) => handleConstituencyChange(e.target.value)}
                  label="Constituency"
                >
                  {constituencies.map(constituency => (
                    <MenuItem key={constituency} value={constituency}>{constituency}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Survey Type</InputLabel>
                <Select
                  value={selectedSurvey}
                  onChange={(e) => setSelectedSurvey(e.target.value)}
                  label="Survey Type"
                  disabled={surveyTypes.length === 0}
                >
                  {surveyTypes.map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisData.questionStats.length > 0 ? (
        <Grid container spacing={3}>
          {/* Summary Statistics */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Question Statistics
              </Typography>
              <Grid container spacing={2}>
                {analysisData.questionStats.map((stat, index) => (
                  <Grid item xs={12} md={6} lg={4} key={index}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          {stat.name}
                        </Typography>
                        <Typography variant="h4">
                          {stat.average}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Range: {stat.min} - {stat.max} ({stat.count} responses)
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* Response Distribution Chart */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Average Response Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={analysisData.responseDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="question" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="average" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Radar Chart */}
          {analysisData.responseDistribution.length <= 10 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Response Profile (Radar View)
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={analysisData.responseDistribution}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="question" />
                    <PolarRadiusAxis />
                    <Radar name="Average Score" dataKey="average" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          )}
        </Grid>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            No numeric data available for the selected survey. This survey may contain only text responses.
          </Typography>
        </Paper>
      )}
    </Box>
  );
}

export default SurveyAnalysis;
