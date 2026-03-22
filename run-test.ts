import { xslValidator } from './src/lib/xslValidator';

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

console.log('Testing sample code with errors...');
const result = xslValidator.validate(sampleCode);
console.log('Valid:', result.isValid);
console.log('Errors found:', result.errors.length);
result.errors.forEach((e, i) => {
  console.log(`${i+1}. Line ${e.line}, Col ${e.column}: ${e.message}`);
});

console.log('\n\nTesting fix function...');
const fixed = xslValidator.fix();
console.log('Fixed code:');
console.log(fixed.fixedCode);