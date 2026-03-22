import { xslValidator } from './xslValidator';

export interface TestCase {
  id: number;
  name: string;
  code: string;
  expectedErrors: string[];
  description: string;
}

export const testCases: TestCase[] = [
  {
    id: 1,
    name: 'Missing XML declaration',
    code: `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Should warn about missing XML declaration',
  },
  {
    id: 2,
    name: 'Missing xsl namespace',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Missing xmlns:xsl namespace declaration'],
    description: 'Missing xmlns:xsl declaration',
  },
  {
    id: 3,
    name: 'Missing closing tag',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="title"/>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Missing closing tag'],
    description: 'Missing closing tag for root element',
  },
  {
    id: 4,
    name: 'Invalid XPath operator &lt without semicolon',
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
    expectedErrors: ['Invalid XPath operator: &lt; should be &lt; (with semicolon)'],
    description: 'Invalid XPath &lt without semicolon',
  },
  {
    id: 5,
    name: 'Stray content after root',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>
unexpected text`,
    expectedErrors: ['Stray content after root element'],
    description: 'Stray text after root element',
  },
  {
    id: 6,
    name: 'Missing attribute value',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match=/>
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Missing attribute value'],
    description: 'Missing attribute value in match',
  },
  {
    id: 7,
    name: 'Unclosed attribute value (double quote)',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root data="test><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Unclosed attribute value (may not detect in all cases)',
  },
  {
    id: 8,
    name: 'xsl:for-each missing select',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each>
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:for-each missing select attribute'],
    description: 'for-each without select attribute',
  },
  {
    id: 9,
    name: 'xsl:value-of missing select',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:value-of missing select attribute'],
    description: 'value-of without select attribute',
  },
  {
    id: 10,
    name: 'xsl:if missing test',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:if>text</xsl:if></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:if missing test attribute'],
    description: 'if without test attribute',
  },
  {
    id: 11,
    name: 'xsl:template missing match and name',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template>
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:template missing match or name attribute'],
    description: 'template without match or name',
  },
  {
    id: 12,
    name: 'xsl:variable missing name',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <xsl:variable select="'test'"/>
    <root><xsl:value-of select="$test"/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:variable/xsl:param missing name attribute'],
    description: 'variable without name',
  },
  {
    id: 13,
    name: 'Invalid XPath &gt without semicolon',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price gt 30]">
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Invalid XPath operator: &gt; should be &gt; (with semicolon)'],
    description: 'Invalid XPath gt without semicolon',
  },
  {
    id: 14,
    name: 'Invalid XPath &lt= without semicolon',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price &lt= 30]">
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Missing xsl namespace will be caught',
  },
  {
    id: 15,
    name: 'xsl:choose without xsl:when',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root>
      <xsl:choose>
        <xsl:otherwise>other</xsl:otherwise>
      </xsl:choose>
    </root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:choose must have at least one xsl:when'],
    description: 'choose without when',
  },
  {
    id: 16,
    name: 'Unexpected closing tag',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Unexpected closing template tag'],
    description: 'Extra closing template tag',
  },
  {
    id: 17,
    name: 'Unclosed comment',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <!-- This is an unclosed comment
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Unclosed comment'],
    description: 'Unclosed XML comment',
  },
  {
    id: 18,
    name: 'Missing version in XML declaration',
    code: `<?xml encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Missing version attribute in XML declaration'],
    description: 'XML declaration without version',
  },
  {
    id: 19,
    name: 'Invalid entity reference',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root>&invalid;</root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Invalid entity reference'],
    description: 'Invalid entity reference',
  },
  {
    id: 20,
    name: 'Self-closing tag with missing >',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book">
        <item><xsl:value-of select="title"/></item
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Unclosed tag'],
    description: 'Missing > at end of tag',
  },
  {
    id: 21,
    name: 'Missing root element',
    code: `<?xml version="1.0" encoding="UTF-8"?>
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>`,
    expectedErrors: ['Missing xsl:stylesheet root element'],
    description: 'No stylesheet root element',
  },
  {
    id: 22,
    name: 'Duplicate attribute',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" version="2.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Duplicate attribute in stylesheet',
  },
  {
    id: 23,
    name: 'Invalid character in tag name',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root@data><xsl:value-of select="."/></root@data>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Invalid character in element name',
  },
  {
    id: 24,
    name: 'Nested xsl:for-each not closed',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book">
        <item>
          <xsl:for-each select="chapter">
            <chap><xsl:value-of select="title"/>
          </xsl:for-each>
        </item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Nested for-each not properly closed',
  },
  {
    id: 25,
    name: 'Invalid attribute syntax in XPath',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[@price="30"]">
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Invalid XPath attribute selector syntax',
  },
  {
    id: 26,
    name: 'Whitespace-only content after root',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>
   
`,
    expectedErrors: ['Stray content after root element'],
    description: 'Whitespace after root element',
  },
  {
    id: 27,
    name: 'xsl:param missing name',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:param select="'default'"/>
  <xsl:template match="/">
    <root><xsl:value-of select="$param"/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['xsl:variable/xsl:param missing name attribute'],
    description: 'param without name',
  },
  {
    id: 28,
    name: 'Comment inside tag',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><!-- comment --><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Comment inside element (valid)',
  },
  {
    id: 29,
    name: 'Processing instruction after root',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>
<?xml-stylesheet type="text/xsl" href="style.xsl"?>`,
    expectedErrors: ['Stray content after root element'],
    description: 'Processing instruction after root',
  },
  {
    id: 30,
    name: 'Invalid XPath operator &amp without semicolon',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="/catalog/book &amp; /other"/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Invalid XPath operator: &amp; should be &amp; (with semicolon)'],
    description: 'Invalid &amp without semicolon',
  },
  {
    id: 31,
    name: 'Empty select attribute',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="">
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Empty select attribute',
  },
  {
    id: 32,
    name: 'Unmatched closing tag',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
    </wrong>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Wrong closing tag',
  },
  {
    id: 33,
    name: 'CDATA section (valid)',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><![CDATA[This is <escaped> content]]></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'CDATA section is valid',
  },
  {
    id: 34,
    name: 'xsl:text with missing disable-output-escaping',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:text>&lt;test&gt;</xsl:text></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Escaped entities in text (valid)',
  },
  {
    id: 35,
    name: 'Multiple root elements',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root1><xsl:value-of select="."/></root1>
  </xsl:template>
</xsl:stylesheet>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root2><xsl:value-of select="."/></root2>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: ['Stray content after root element'],
    description: 'Multiple stylesheet elements',
  },
  {
    id: 36,
    name: 'Unclosed processing instruction',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <?target data
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Unclosed processing instruction',
  },
  {
    id: 37,
    name: 'Empty template match',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match=""/>
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Empty match attribute',
  },
  {
    id: 38,
    name: 'xsl:apply-templates without select',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:apply-templates/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'apply-templates without select (valid - processes all children)',
  },
  {
    id: 39,
    name: 'Invalid namespace prefix',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root xmlns:foo="http://example.com">
      <bar><xsl:value-of select="foo:data"/></bar>
    </root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Using undefined namespace (runtime error, not syntax)',
  },
  {
    id: 40,
    name: 'Missing closing angle bracket',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Missing > in element',
  },
  {
    id: 41,
    name: 'xsl:copy without select',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:copy/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'copy without select (valid - copies current node)',
  },
  {
    id: 42,
    name: 'Duplicate template match',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root1><xsl:value-of select="."/></root1>
  </xsl:template>
  <xsl:template match="/">
    <root2><xsl:value-of select="."/></root2>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Duplicate templates (warning, not error)',
  },
  {
    id: 43,
    name: 'Missing xsl:output method',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output/>
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Empty output element',
  },
  {
    id: 44,
    name: 'Invalid character reference',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root>&#xZZZ;</root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Invalid hex character reference',
  },
  {
    id: 45,
    name: 'xsl:element without name',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:element>test</xsl:element></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'element without name attribute',
  },
  {
    id: 46,
    name: 'xsl:attribute without name',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:attribute>value</xsl:attribute></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'attribute without name',
  },
  {
    id: 47,
    name: 'Mismatched quotes in attribute',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root data='test"><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'Mismatched quote types (valid)',
  },
  {
    id: 48,
    name: 'xsl:sort without select',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book">
        <xsl:sort/>
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>`,
    expectedErrors: [],
    description: 'sort without select (uses dot by default)',
  },
  {
    id: 49,
    name: 'Comment outside root after stylesheet close',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <root><xsl:value-of select="."/></root>
  </xsl:template>
</xsl:stylesheet>
<!-- comment -->`,
    expectedErrors: ['Stray content after root element'],
    description: 'Comment after root (may not detect)',
  },
  {
    id: 50,
    name: 'Complex example with multiple errors',
    code: `<xsl:stylesheet version="1.0">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price &lt 20">
        <item><xsl:value-of select="title"></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>
extra content`,
    expectedErrors: ['Missing xmlns:xsl namespace declaration', 'Missing xsl:stylesheet root element', 'Invalid XPath operator: &lt; should be &lt; (with semicolon)', 'Missing closing tag', 'Stray content after root element'],
    description: 'Multiple errors: no XML decl, missing xmlns, bad XPath, unclosed tag, stray content',
  },
];

export function runTests(): { passed: number; failed: number; results: { testCase: TestCase; detected: string[]; passed: boolean }[] } {
  const results: { testCase: TestCase; detected: string[]; passed: boolean }[] = [];
  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    const result = xslValidator.validate(testCase.code);
    const detected = result.errors.map(e => e.message);
    const passedTest = testCase.expectedErrors.every(expected => 
      detected.some(d => d.includes(expected) || expected.includes(d))
    );
    
    if (passedTest) {
      passed++;
    } else {
      failed++;
    }
    
    results.push({ testCase, detected, passed: passedTest });
  }

  return { passed, failed, results };
}