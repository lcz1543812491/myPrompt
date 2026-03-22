'use client';

import React, { useEffect } from 'react';
import { Box, Container, Typography, Paper, Divider } from '@mui/material';
import { xslValidator } from '@/lib/xslValidator';

const testResults: { name: string; errors: string[] }[] = [];

const tests = [
  {
    name: 'Missing xmlns:xsl',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expected: 'Missing xmlns:xsl namespace',
  },
  {
    name: 'Invalid XPath < without semicolon',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price &lt 30]">
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expected: 'Invalid XPath operator',
  },
  {
    name: 'Stray content after root',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>
unexpected text`,
    expected: 'Stray content after root',
  },
  {
    name: 'Missing closing tag',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="title"/>
  </xsl:template>
</xsl:stylesheet>`,
    expected: 'Missing closing tag',
  },
  {
    name: 'xsl:for-each missing select',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items><xsl:for-each><item/></xsl:for-each></items>
  </xsl:template>
</xsl:stylesheet>`,
    expected: 'for-each missing select',
  },
];

export default function TestPage() {
  useEffect(() => {
    console.log('Running XSL Validator Tests...\n');
    tests.forEach((test, idx) => {
      const result = xslValidator.validate(test.code);
      const found = result.errors.some(e => e.message.includes(test.expected));
      console.log(`${idx + 1}. ${test.name}: ${found ? 'PASS' : 'FAIL'}`);
      if (!found) {
        console.log('   Expected:', test.expected);
        console.log('   Got:', result.errors.map(e => e.message));
      }
    });
    
    console.log('\n\nTesting Fix Function...');
    const sample = `<?xml version="1.0" encoding="UTF-8"?>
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
    const fixResult = xslValidator.fix();
    console.log('Fixed code:');
    console.log(fixResult.fixedCode);
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0a0a0f', py: 4 }}>
      <Container maxWidth="lg">
        <Typography variant="h3" sx={{ color: '#00d4ff', mb: 4 }}>
          XSL Validator - Test Results
        </Typography>
        <Paper sx={{ p: 3, bgcolor: 'rgba(20,20,30,0.8)', borderRadius: 2 }}>
          <Typography sx={{ color: '#fff', fontFamily: 'monospace' }}>
            Check browser console for test results
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}