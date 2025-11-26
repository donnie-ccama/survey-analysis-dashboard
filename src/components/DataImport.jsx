import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  AlertTitle,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { surveyService } from '../services/surveyService';

const DataImport = () => {
  const [uploading, setUploading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [importedFiles, setImportedFiles] = useState([]);

  const handleFileUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setSuccessMessage('');
    setErrorMessage('');
    setValidationErrors([]);

    try {
      let totalRecords = 0;
      const newFiles = [];
      const allErrors = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const result = await surveyService.importData(file);
        
        if (result.success) {
          totalRecords += result.count;
          newFiles.push({ name: file.name, count: result.count });
        } else {
          allErrors.push(`File: ${file.name}`);
          allErrors.push(...result.errors);
        }
      }

      if (allErrors.length > 0) {
        setErrorMessage('Validation failed. Please correct the errors and try again.');
        setValidationErrors(allErrors);
      } else {
        setImportedFiles(prev => [...prev, ...newFiles]);
        setSuccessMessage(`Successfully imported ${totalRecords} records from ${files.length} file(s).`);
      }
    } catch (error) {
      console.error('Import error:', error);
      setErrorMessage('Failed to import data. Please check the file format and try again.');
    } finally {
      setUploading(false);
      // Reset file input
      event.target.value = null;
    }
  };

  const handleDownloadTemplate = () => {
    try {
      surveyService.downloadTemplate();
    } catch (error) {
      console.error('Template download error:', error);
      setErrorMessage('Failed to download template.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Import Data
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Add new survey data to the dashboard. You can upload Excel files (.xlsx) or CSV files.
      </Typography>

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Upload Section */}
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Upload Survey Data
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Select one or more Excel files to import. The data will be automatically formatted and added to the analysis.
            </Typography>
            
            <Box 
              sx={{ 
                border: '2px dashed #ccc', 
                borderRadius: 2, 
                p: 4, 
                textAlign: 'center',
                bgcolor: '#fafafa',
                cursor: 'pointer',
                '&:hover': { bgcolor: '#f0f0f0' }
              }}
              component="label"
            >
              <input
                type="file"
                hidden
                multiple
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
              />
              <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.primary">
                Click to Upload Files
              </Typography>
              <Typography variant="body2" color="text.secondary">
                or drag and drop here
              </Typography>
            </Box>

            {uploading && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                <CircularProgress size={20} />
                <Typography variant="body2">Processing files...</Typography>
              </Box>
            )}

            {successMessage && (
              <Alert severity="success" sx={{ mt: 2 }}>
                {successMessage}
              </Alert>
            )}

            {errorMessage && (
              <Alert severity="error" sx={{ mt: 2 }}>
                <AlertTitle>Error</AlertTitle>
                {errorMessage}
                {validationErrors.length > 0 && (
                  <List dense sx={{ mt: 1, maxHeight: 200, overflow: 'auto', bgcolor: 'rgba(255,255,255,0.5)', borderRadius: 1 }}>
                    {validationErrors.map((error, index) => (
                      <ListItem key={index} disablePadding sx={{ px: 1 }}>
                        <ListItemText 
                          primary={error} 
                          primaryTypographyProps={{ variant: 'caption', color: 'error', fontFamily: 'monospace' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Template Section */}
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Data Template
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Download the standard template to ensure your data is formatted correctly before importing.
            </Typography>
            
            <Button 
              variant="outlined" 
              startIcon={<FileDownloadIcon />}
              onClick={handleDownloadTemplate}
              fullWidth
              sx={{ mb: 3 }}
            >
              Download Excel Template
            </Button>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Import History (Session)
            </Typography>
            {importedFiles.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                No files imported yet.
              </Typography>
            ) : (
              <List dense>
                {importedFiles.map((file, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <CheckCircleIcon color="success" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={file.name} 
                      secondary={`${file.count} records added`} 
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default DataImport;
