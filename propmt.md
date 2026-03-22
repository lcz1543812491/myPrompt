You are a senior front-end engineer, your goal is to create a robust enterprise-class web system to indicate xsl code grammatical mistake, and provide One-click repair function.

You will be provided with the following information:

<technical-stack>
  Nextjs, Material UI components,
  Remark: Please use Material UI components as many as possible, do not recreate component that          Material UI lib have.
</technical-stack>

<function>
  1: input area, where to input the xsl code to be tested. 
      please use Rich text editor of Material UI components lib
      If  Material UI components lib do not have please create yourself.
  2:  Testing code button，click to test xsl code grammatical mistake, and provide       suggestions on revision
  3： One-click button, click to fix the grammatical errors in the code.
4: clear button, click to clear the content in the input area.
</function>

<ui-style>
 1: cinematic streaming UI
 2: gradient marketing landing page
 3: high contrast CTA.
</ui-style>

When creating or thinking this web system, please follow these guidelines:
<guidelines>
1: this web system is a enterprise-class system, so you have to make sure this system can test all the xsl code grammatical mistake.
2: after created this web system, please create 50 xsl code with different grammatical mistake to test if the web system can detect the grammatical mistake, if not, plesse refine the system to detect grammatical mistake accurately.
3: please think step by step.
4: this web system is a enterprise-class web system, it need support many employee in a big company.
5: if there is anything make you confused, do not make assumption, please pause and raise your question.
</guidelines>

Here is a example of input with error

<error-example>
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0">
  <!-- missing xmlns:xsl -->
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price &lt 30]">
        <item><xsl:value-of select="title"/></item
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>
<!-- stray text after root -->
unexpected text
</error-example>


After fixed the errors, the expected output is
<expected-example>
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="/">
    <items>
      <xsl:for-each select="/catalog/book[price &lt; 30]">
        <item><xsl:value-of select="title"/></item>
      </xsl:for-each>
    </items>
  </xsl:template>
</xsl:stylesheet>
</expected-example>
