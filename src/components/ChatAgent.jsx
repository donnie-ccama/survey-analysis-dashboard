import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import OpenAI from 'openai';
import { surveyService } from '../services/surveyService';

import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';

const ChatAgent = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your Survey Analysis Assistant. You can ask me questions about the survey data, such as "What is the trend in employee satisfaction?" or "Compare student and parent feedback on safety."'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState(localStorage.getItem('openai_api_key') || '');
  const [showSettings, setShowSettings] = useState(!localStorage.getItem('openai_api_key'));
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Chat history cleared. How can I help you with the survey data?'
      }
    ]);
  };

  const handleSaveApiKey = (key) => {
    localStorage.setItem('openai_api_key', key);
    setApiKey(key);
    setShowSettings(false);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // 1. Retrieve relevant data
      // For a broad question, we might want all data, but for specific ones we search.
      // Since the dataset is small (mock data), we can actually summarize the whole dataset 
      // or search if the query is specific.
      // Let's try to get a relevant subset using our simple search, 
      // but also provide some high-level stats if search returns nothing or too little.
      
      const allData = await surveyService.getAllSurveyData();
      let contextData = surveyService.searchData(input);
      
      // If search returns too few results (less than 5), might be a general question, 
      // so let's provide a statistical summary instead of raw rows to save tokens.
      if (contextData.length < 5) {
        contextData = allData.slice(0, 50); // Fallback to a chunk of data
      } else {
        contextData = contextData.slice(0, 20); // Limit to top 20 relevant results
      }

      // Create a context string
      const dataContext = JSON.stringify(contextData, null, 2);
      
      const systemPrompt = `You are a data analysis assistant for the SJCA Survey Database. 
      You have access to a subset of the survey data in JSON format.
      
      Data Context:
      ${dataContext}
      
      Analyze the data provided to answer the user's question. 
      If the data is insufficient, state that clearly.
      Provide specific numbers and averages where possible.
      Format your response with Markdown.`;

      const openai = new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true // Client-side only for this demo
      });

      // Limit history to last 6 messages to prevent token overflow
      const history = messages.slice(-6).map(m => ({ role: m.role, content: m.content }));

      const completion = await openai.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: userMessage.content }
        ],
        model: "gpt-3.5-turbo",
      });

      const assistantMessage = {
        role: 'assistant',
        content: completion.choices[0].message.content
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error calling OpenAI:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${error.message}. Please check your API key and try again.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">
          Survey Analysis Assistant
        </Typography>
        <Box>
          <IconButton onClick={handleClearChat} title="Clear Chat">
            <DeleteSweepIcon />
          </IconButton>
          <IconButton onClick={() => setShowSettings(true)} title="Settings">
            <SettingsIcon />
          </IconButton>
        </Box>
      </Box>

      <Paper sx={{ flex: 1, mb: 2, p: 2, overflow: 'auto', bgcolor: '#f5f5f5' }}>
        <List>
          {messages.map((msg, index) => (
            <ListItem key={index} alignItems="flex-start">
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: msg.role === 'assistant' ? 'primary.main' : 'secondary.main' }}>
                  {msg.role === 'assistant' ? <SmartToyIcon /> : <PersonIcon />}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={msg.role === 'assistant' ? 'Assistant' : 'You'}
                secondary={
                  <Typography
                    component="span"
                    variant="body1"
                    color="text.primary"
                    sx={{ whiteSpace: 'pre-wrap' }}
                  >
                    {msg.content}
                  </Typography>
                }
              />
            </ListItem>
          ))}
          <div ref={messagesEndRef} />
        </List>
      </Paper>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Ask a question about the survey data..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
          multiline
          maxRows={4}
        />
        <Button
          variant="contained"
          color="primary"
          endIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
          onClick={handleSend}
          disabled={isLoading}
        >
          Send
        </Button>
      </Box>

      <Dialog open={showSettings} onClose={() => setShowSettings(false)}>
        <DialogTitle>Settings</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            To use the AI Chat Agent, you need to provide an OpenAI API Key. 
            This key is stored locally in your browser and is never sent to our servers.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="OpenAI API Key"
            type="password"
            fullWidth
            variant="outlined"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSettings(false)}>Cancel</Button>
          <Button onClick={() => handleSaveApiKey(apiKey)} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChatAgent;
