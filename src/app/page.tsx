'use client';

import React, { useState, useCallback, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Fade,
  Zoom,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  AutoFixHigh as FixIcon,
  Delete as ClearIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  ContentCopy as CopyIcon,
  Code as CodeIcon,
} from '@mui/icons-material';
import { xslValidator, ValidationResult, XslError } from '@/lib/xslValidator';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function CodeEditor({ value, onChange, placeholder }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newValue = value.substring(0, start) + '  ' + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }, 0);
      }
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Box
        sx={{
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 1,
          display: 'flex',
          gap: 0.5,
        }}
      >
        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ff5f56' }} />
        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ffbd2e' }} />
        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#27c93f' }} />
      </Box>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || 'Enter your XSL code here...'}
        className="code-editor"
        style={{
          width: '100%',
          padding: '40px 16px 16px 16px',
          minHeight: '450px',
        }}
        spellCheck={false}
      />
    </Box>
  );
}

function ErrorPanel({ errors }: { errors: XslError[] }) {
  const getSeverityIcon = (severity: string) => {
    if (severity === 'error') return <ErrorIcon sx={{ color: '#ff5f56', fontSize: 18 }} />;
    return <WarningIcon sx={{ color: '#ffbd2e', fontSize: 18 }} />;
  };

  const getSeverityColor = (severity: string) => {
    if (severity === 'error') return '#ff5f56';
    return '#ffbd2e';
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        bgcolor: 'rgba(20, 20, 30, 0.8)',
        border: '1px solid rgba(0, 212, 255, 0.2)',
        borderRadius: 3,
        maxHeight: 300,
        overflow: 'auto',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <CodeIcon sx={{ color: '#00d4ff' }} />
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
          Validation Results
        </Typography>
        <Chip
          label={`${errors.length} issue${errors.length !== 1 ? 's' : ''}`}
          size="small"
          sx={{
            ml: 'auto',
            bgcolor: errors.length > 0 ? 'rgba(255, 95, 86, 0.2)' : 'rgba(39, 201, 63, 0.2)',
            color: errors.length > 0 ? '#ff5f56' : '#27c93f',
            fontWeight: 600,
          }}
        />
      </Box>
      
      {errors.length === 0 ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
          <SuccessIcon sx={{ color: '#27c93f', fontSize: 32 }} />
          <Typography sx={{ color: '#27c93f', fontWeight: 500 }}>
            No errors detected! Your XSL code is valid.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {errors.map((error, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.5,
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'rgba(0, 0, 0, 0.3)',
                borderLeft: `3px solid ${getSeverityColor(error.severity)}`,
              }}
            >
              {getSeverityIcon(error.severity)}
              <Box sx={{ flex: 1 }}>
                <Typography
                  sx={{
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 500,
                    fontFamily: 'monospace',
                  }}
                >
                  Line {error.line}, Col {error.column}: {error.message}
                </Typography>
                {error.fix && (
                  <Typography
                    sx={{
                      color: '#00d4ff',
                      fontSize: 12,
                      mt: 0.5,
                      fontFamily: 'monospace',
                    }}
                  >
                    Fix: {error.fix}
                  </Typography>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Paper>
  );
}

export default function Home() {
  const [code, setCode] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [fixedCode, setFixedCode] = useState('');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const sampleCode = `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price &lt 30]">
        <item><xsl:value-of select="title"/></item
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>
unexpected text`;

  const handleTest = useCallback(() => {
    if (!code.trim()) {
      setSnackbar({ open: true, message: 'Please enter XSL code to validate', severity: 'error' });
      return;
    }
    const result = xslValidator.validate(code);
    setValidationResult(result);
    if (result.isValid) {
      setSnackbar({ open: true, message: 'Validation passed! No errors found.', severity: 'success' });
    }
  }, [code]);

  const handleFix = useCallback(() => {
    if (!code.trim()) {
      setSnackbar({ open: true, message: 'Please enter XSL code to fix', severity: 'error' });
      return;
    }
    const result = xslValidator.fix();
    setValidationResult(result);
    if (result.fixedCode) {
      setFixedCode(result.fixedCode);
      setCode(result.fixedCode);
      setSnackbar({ open: true, message: 'Code fixed successfully!', severity: 'success' });
    }
  }, [code]);

  const handleClear = useCallback(() => {
    setCode('');
    setValidationResult(null);
    setFixedCode('');
  }, []);

  const handleLoadSample = useCallback(() => {
    setCode(sampleCode);
    setValidationResult(null);
    setFixedCode('');
  }, []);

  const handleCopyFixed = useCallback(() => {
    if (fixedCode) {
      navigator.clipboard.writeText(fixedCode);
      setSnackbar({ open: true, message: 'Fixed code copied to clipboard!', severity: 'success' });
    }
  }, [fixedCode]);

  return (
    <Box className="gradient-bg" sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        <Fade in timeout={800}>
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Zoom in timeout={600}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 2,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #00d4ff 0%, #7c3aed 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 30px rgba(0, 212, 255, 0.5)',
                  }}
                >
                  <CodeIcon sx={{ fontSize: 32, color: '#fff' }} />
                </Box>
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: '2.5rem', md: '3.5rem' },
                    fontWeight: 700,
                    background: 'linear-gradient(90deg, #00d4ff, #ff00aa, #7c3aed)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  XSL Validator
                </Typography>
              </Box>
            </Zoom>
            <Typography
              variant="h5"
              sx={{
                color: 'text.secondary',
                maxWidth: 600,
                mx: 'auto',
                mb: 3,
              }}
            >
              Enterprise-grade XSL code validation with one-click error repair
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={handleLoadSample}
              sx={{
                borderColor: 'rgba(0, 212, 255, 0.5)',
                color: '#00d4ff',
                '&:hover': {
                  borderColor: '#00d4ff',
                  bgcolor: 'rgba(0, 212, 255, 0.1)',
                },
              }}
            >
              Load Sample Code
            </Button>
          </Box>
        </Fade>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 400px' },
            gap: 4,
            alignItems: 'start',
          }}
        >
          <Fade in timeout={1000} style={{ transitionDelay: '200ms' }}>
            <Paper
              elevation={0}
              className="glow-effect"
              sx={{
                p: 3,
                bgcolor: 'rgba(15, 15, 25, 0.9)',
                borderRadius: 4,
                border: '1px solid rgba(0, 212, 255, 0.3)',
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  mb: 2,
                  color: '#fff',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <CodeIcon sx={{ color: '#00d4ff' }} />
                XSL Code Editor
              </Typography>
              <CodeEditor
                value={code}
                onChange={setCode}
                placeholder="Enter your XSL code here..."
              />
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  mt: 3,
                  flexWrap: 'wrap',
                }}
              >
                <Button
                  variant="contained"
                  startIcon={<PlayIcon />}
                  onClick={handleTest}
                  sx={{
                    background: 'linear-gradient(90deg, #00d4ff, #0099cc)',
                    color: '#000',
                    fontWeight: 700,
                    px: 4,
                    py: 1.5,
                    boxShadow: '0 0 20px rgba(0, 212, 255, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(90deg, #00ffff, #00aacc)',
                      boxShadow: '0 0 30px rgba(0, 212, 255, 0.6)',
                    },
                  }}
                >
                  Validate Code
                </Button>
                <Button
                  variant="contained"
                  startIcon={<FixIcon />}
                  onClick={handleFix}
                  sx={{
                    background: 'linear-gradient(90deg, #ff00aa, #cc0088)',
                    color: '#fff',
                    fontWeight: 700,
                    px: 4,
                    py: 1.5,
                    boxShadow: '0 0 20px rgba(255, 0, 170, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(90deg, #ff00cc, #dd0099)',
                      boxShadow: '0 0 30px rgba(255, 0, 170, 0.6)',
                    },
                  }}
                >
                  One-Click Fix
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={handleClear}
                  sx={{
                    borderColor: 'rgba(255, 95, 86, 0.5)',
                    color: '#ff5f56',
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      borderColor: '#ff5f56',
                      bgcolor: 'rgba(255, 95, 86, 0.1)',
                    },
                  }}
                >
                  Clear
                </Button>
                {fixedCode && (
                  <Tooltip title="Copy fixed code">
                    <IconButton
                      onClick={handleCopyFixed}
                      sx={{
                        border: '1px solid rgba(39, 201, 63, 0.5)',
                        color: '#27c93f',
                        '&:hover': {
                          bgcolor: 'rgba(39, 201, 63, 0.1)',
                        },
                      }}
                    >
                      <CopyIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Paper>
          </Fade>

          <Fade in timeout={1000} style={{ transitionDelay: '400ms' }}>
            <Box sx={{ position: 'sticky', top: 20 }}>
              {validationResult ? (
                <ErrorPanel errors={validationResult.errors} />
              ) : (
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    bgcolor: 'rgba(20, 20, 30, 0.8)',
                    border: '1px solid rgba(0, 212, 255, 0.2)',
                    borderRadius: 3,
                    textAlign: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(124, 58, 237, 0.2))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <CodeIcon sx={{ fontSize: 40, color: '#00d4ff' }} />
                  </Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 1 }}>
                    Ready to Validate
                  </Typography>
                  <Typography sx={{ color: 'text.secondary' }}>
                    Enter your XSL code and click &quot;Validate Code&quot; to check for errors
                  </Typography>
                </Paper>
              )}
            </Box>
          </Fade>
        </Box>

        <Box sx={{ my: 6, borderColor: 'rgba(0, 212, 255, 0.2)' }} />

        <Fade in timeout={1200} style={{ transitionDelay: '600ms' }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 3,
              textAlign: 'center',
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 4,
                bgcolor: 'rgba(15, 15, 25, 0.6)',
                border: '1px solid rgba(0, 212, 255, 0.2)',
                borderRadius: 3,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 10px 40px rgba(0, 212, 255, 0.2)',
                },
              }}
            >
              <Box
                sx={{
                  width: 50,
                  height: 50,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #00d4ff, #0099cc)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <PlayIcon sx={{ color: '#fff' }} />
              </Box>
              <Typography variant="h6" sx={{ color: '#fff', mb: 1 }}>
                Validate
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
                Test your XSL code for grammatical mistakes and get detailed error reports
              </Typography>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 4,
                bgcolor: 'rgba(15, 15, 25, 0.6)',
                border: '1px solid rgba(255, 0, 170, 0.2)',
                borderRadius: 3,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 10px 40px rgba(255, 0, 170, 0.2)',
                },
              }}
            >
              <Box
                sx={{
                  width: 50,
                  height: 50,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #ff00aa, #cc0088)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <FixIcon sx={{ color: '#fff' }} />
              </Box>
              <Typography variant="h6" sx={{ color: '#fff', mb: 1 }}>
                One-Click Fix
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
                Automatically fix grammatical errors in your XSL code with a single click
              </Typography>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 4,
                bgcolor: 'rgba(15, 15, 25, 0.6)',
                border: '1px solid rgba(124, 58, 237, 0.2)',
                borderRadius: 3,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 10px 40px rgba(124, 58, 237, 0.2)',
                },
              }}
            >
              <Box
                sx={{
                  width: 50,
                  height: 50,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <SuccessIcon sx={{ color: '#fff' }} />
              </Box>
              <Typography variant="h6" sx={{ color: '#fff', mb: 1 }}>
                Enterprise Ready
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
                Built for enterprise use with support for multiple concurrent users
              </Typography>
            </Paper>
          </Box>
        </Fade>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            bgcolor: snackbar.severity === 'success' ? 'rgba(39, 201, 63, 0.9)' : 'rgba(255, 95, 86, 0.9)',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}