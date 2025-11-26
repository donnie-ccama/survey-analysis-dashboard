import { useState } from 'react';
import {
  Box,
  CssBaseline,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Container
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SearchIcon from '@mui/icons-material/Search';
import BarChartIcon from '@mui/icons-material/BarChart';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import DescriptionIcon from '@mui/icons-material/Description';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

// Import view components
import ExecutiveOverview from './components/ExecutiveOverview';
import QueryInterface from './components/QueryInterface';
import SurveyAnalysis from './components/SurveyAnalysis';
import ComparativeAnalysis from './components/ComparativeAnalysis';
import TemporalTrends from './components/TemporalTrends';
import AreasOfConcern from './components/AreasOfConcern';
import ChatAgent from './components/ChatAgent';
import SurveyLibrary from './components/SurveyLibrary';
import DataImport from './components/DataImport';

const drawerWidth = 260;

const menuItems = [
  { text: 'Executive Overview', icon: <DashboardIcon />, component: 'overview' },
  { text: 'Query Interface', icon: <SearchIcon />, component: 'query' },
  { text: 'AI Assistant', icon: <SmartToyIcon />, component: 'chat' },
  { text: 'Survey Library', icon: <DescriptionIcon />, component: 'library' },
  { text: 'Import Data', icon: <CloudUploadIcon />, component: 'import' },
  { text: 'Survey Analysis', icon: <BarChartIcon />, component: 'survey' },
  { text: 'Comparisons', icon: <CompareArrowsIcon />, component: 'compare' },
  { text: 'Trends', icon: <TrendingUpIcon />, component: 'trends' },
  { text: 'Areas of Concern', icon: <WarningIcon />, component: 'areas' }
];

function App() {
  const [currentView, setCurrentView] = useState('overview');

  const renderView = () => {
    switch (currentView) {
      case 'overview':
        return <ExecutiveOverview />;
      case 'query':
        return <QueryInterface />;
      case 'chat':
        return <ChatAgent />;
      case 'library':
        return <SurveyLibrary />;
      case 'import':
        return <DataImport />;
      case 'survey':
        return <SurveyAnalysis />;
      case 'compare':
        return <ComparativeAnalysis />;
      case 'trends':
        return <TemporalTrends />;
      case 'areas':
        return <AreasOfConcern />;
      default:
        return <ExecutiveOverview />;
    }
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div">
            SJCA Survey Database Analytics
          </Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', mt: 2 }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={currentView === item.component}
                  onClick={() => setCurrentView(item.component)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Container maxWidth="xl">
          {renderView()}
        </Container>
      </Box>
    </Box>
  );
}

export default App;
