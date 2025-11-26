import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  Card,
  CardContent
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import SearchIcon from '@mui/icons-material/Search';
import DescriptionIcon from '@mui/icons-material/Description';
import { surveyService } from '../services/surveyService';

const SurveyLibrary = () => {
  const [surveys, setSurveys] = useState([]);
  const [filteredSurveys, setFilteredSurveys] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSurveys();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      const filtered = surveys.filter(survey => 
        survey.name.toLowerCase().includes(lowerQuery) ||
        survey.constituency.toLowerCase().includes(lowerQuery) ||
        survey.type.toLowerCase().includes(lowerQuery) ||
        String(survey.year).includes(lowerQuery)
      );
      setFilteredSurveys(filtered);
    } else {
      setFilteredSurveys(surveys);
    }
  }, [searchQuery, surveys]);

  const loadSurveys = async () => {
    try {
      const data = await surveyService.getAvailableSurveys();
      setSurveys(data);
      setFilteredSurveys(data);
    } catch (error) {
      console.error('Error loading surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (survey) => {
    try {
      await surveyService.downloadSurvey(survey);
    } catch (error) {
      console.error('Error downloading survey:', error);
      alert('Failed to download survey. Please try again.');
    }
  };

  const getConstituencyColor = (constituency) => {
    switch (constituency) {
      case 'Employees': return 'primary';
      case 'Students': return 'success';
      case 'Parents': return 'warning';
      case 'Faculty': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Survey Library
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Browse and download individual survey datasets.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search surveys by name, type, or year..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </CardContent>
      </Card>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="survey table">
          <TableHead>
            <TableRow>
              <TableCell>Survey Name</TableCell>
              <TableCell>Constituency</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Year</TableCell>
              <TableCell>Date Added</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSurveys.map((survey) => (
              <TableRow
                key={survey.id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DescriptionIcon color="action" />
                    <Typography variant="body2" fontWeight="medium">
                      {survey.name}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={survey.constituency} 
                    color={getConstituencyColor(survey.constituency)} 
                    size="small" 
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>{survey.type}</TableCell>
                <TableCell>{survey.year}</TableCell>
                <TableCell>{survey.date}</TableCell>
                <TableCell align="right">
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={() => handleDownload(survey)}
                  >
                    Download
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filteredSurveys.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  <Typography variant="body1" color="text.secondary">
                    No surveys found matching your search.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default SurveyLibrary;
