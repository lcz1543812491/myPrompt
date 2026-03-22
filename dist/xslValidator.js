"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.xslValidator = exports.XslValidator = void 0;
class XslValidator {
    constructor() {
        this.code = '';
        this.lines = [];
        this.errors = [];
        this.fixes = [];
    }
    validate(code) {
        this.code = code;
        this.lines = code.split('\n');
        this.errors = [];
        this.fixes = [];
        this.checkBasicSyntax();
        return {
            isValid: this.errors.filter(e => e.severity === 'error').length === 0,
            errors: this.errors,
        };
    }
    fix() {
        this.validate(this.code);
        let fixedCode = this.code;
        const sortedFixes = [...this.fixes].sort((a, b) => b.start - a.start);
        for (const fix of sortedFixes) {
            if (fix.start >= 0 && fix.start <= fixedCode.length && fix.end <= fixedCode.length) {
                const before = fixedCode.substring(0, fix.start);
                const after = fixedCode.substring(fix.end);
                fixedCode = before + fix.text + after;
            }
        }
        return {
            isValid: this.errors.filter(e => e.severity === 'error').length === 0,
            errors: this.errors,
            fixedCode,
        };
    }
    addError(line, column, message, severity = 'error', fix, fixRange) {
        const exists = this.errors.some(e => e.line === line && e.column === column && e.message === message);
        if (!exists) {
            this.errors.push({ line, column, message, severity });
            if (fix !== undefined && fixRange) {
                this.fixes.push({ start: fixRange.start, end: fixRange.end, text: fix });
            }
        }
    }
    getLineStart(lineIndex) {
        let pos = 0;
        for (let i = 0; i < lineIndex; i++) {
            pos += this.lines[i].length + 1;
        }
        return pos;
    }
    countOpenTags(line) {
        let count = 0;
        let inString = false;
        let stringChar = '';
        let i = 0;
        while (i < line.length) {
            const char = line[i];
            if ((char === '"' || char === "'") && !inString) {
                inString = true;
                stringChar = char;
            }
            else if (char === stringChar && inString) {
                inString = false;
                stringChar = '';
            }
            else if (!inString && char === '<' && i + 1 < line.length && line[i + 1] !== '?' && line[i + 1] !== '!' && line[i + 1] !== '/') {
                count++;
                i++;
                while (i < line.length && line[i] !== '>' && line[i] !== ' ') {
                    i++;
                }
            }
            i++;
        }
        return count;
    }
    countCloseTags(line) {
        let count = 0;
        let inString = false;
        let stringChar = '';
        let i = 0;
        while (i < line.length) {
            const char = line[i];
            if ((char === '"' || char === "'") && !inString) {
                inString = true;
                stringChar = char;
            }
            else if (char === stringChar && inString) {
                inString = false;
                stringChar = '';
            }
            else if (!inString && char === '<' && i + 1 < line.length && line[i + 1] === '/') {
                count++;
                while (i < line.length && line[i] !== '>') {
                    i++;
                }
            }
            i++;
        }
        return count;
    }
    countSelfClosingTags(line) {
        let count = 0;
        let inString = false;
        let stringChar = '';
        let i = 0;
        while (i < line.length) {
            const char = line[i];
            if ((char === '"' || char === "'") && !inString) {
                inString = true;
                stringChar = char;
            }
            else if (char === stringChar && inString) {
                inString = false;
                stringChar = '';
            }
            else if (!inString && char === '<' && line.substring(i).match(/^<\w+[^>]*\/>/)) {
                count++;
                while (i < line.length && line[i] !== '>') {
                    i++;
                }
            }
            i++;
        }
        return count;
    }
    checkBasicSyntax() {
        var _a;
        const firstLine = ((_a = this.lines[0]) === null || _a === void 0 ? void 0 : _a.trim()) || '';
        if (!firstLine.startsWith('<?xml')) {
            this.addError(1, 1, 'Missing XML declaration', 'warning', '<?xml version="1.0" encoding="UTF-8"?>\n', { start: 0, end: 0 });
        }
        let stylesheetFound = false;
        let stylesheetLine = 0;
        for (let i = 0; i < this.lines.length; i++) {
            const line = this.lines[i];
            if (line.includes('xsl:stylesheet') || line.includes('xsl:transform')) {
                stylesheetFound = true;
                stylesheetLine = i;
                if (!line.includes('xmlns:xsl')) {
                    const match = line.match(/<xsl:stylesheet[^>]*>/);
                    if (match && match.index !== undefined) {
                        const insertPos = this.getLineStart(i) + match.index + match[0].length - 1;
                        this.addError(i + 1, line.length, 'Missing xmlns:xsl namespace declaration', 'error', ' xmlns:xsl="http://www.w3.org/1999/XSL/Transform"', { start: insertPos, end: insertPos });
                    }
                }
                break;
            }
        }
        if (!stylesheetFound) {
            this.addError(1, 1, 'Missing xsl:stylesheet root element', 'error');
        }
        for (let i = 0; i < this.lines.length; i++) {
            const line = this.lines[i];
            const lineStart = this.getLineStart(i);
            const xpathPatterns = [
                { regex: /&lt(?!\s*;)/g, fix: '&lt;', msg: 'Invalid XPath: &lt should be &lt; (add semicolon)' },
                { regex: /&gt(?!\s*;)/g, fix: '&gt;', msg: 'Invalid XPath: &gt should be &gt; (add semicolon)' },
                { regex: /&amp(?!\s*;)/g, fix: '&amp;', msg: 'Invalid XPath: &amp should be &amp; (add semicolon)' },
            ];
            for (const p of xpathPatterns) {
                let match;
                while ((match = p.regex.exec(line)) !== null) {
                    this.addError(i + 1, match.index + 1, p.msg, 'error', p.fix, { start: lineStart + match.index, end: lineStart + match.index + match[0].length });
                }
            }
        }
        for (let i = 0; i < this.lines.length; i++) {
            const line = this.lines[i];
            if (i > stylesheetLine && (line.includes('</xsl:stylesheet>') || line.includes('</xsl:transform>'))) {
                for (let j = i + 1; j < this.lines.length; j++) {
                    const trimmed = this.lines[j].trim();
                    if (trimmed && !trimmed.startsWith('<!--') && !trimmed.startsWith('<?')) {
                        this.addError(j + 1, 1, 'Stray content after root element', 'error', '', { start: this.getLineStart(j), end: this.getLineStart(j) + this.lines[j].length });
                    }
                }
                break;
            }
        }
        let openTags = 0;
        for (let lineIdx = 0; lineIdx < this.lines.length; lineIdx++) {
            const line = this.lines[lineIdx];
            if (line.includes('<!--') || line.includes('-->'))
                continue;
            const opens = this.countOpenTags(line);
            const closes = this.countCloseTags(line);
            const selfClosings = this.countSelfClosingTags(line);
            openTags += opens - closes - selfClosings;
            if (openTags > 0 && line.trim().length > 0 && !line.trim().endsWith('>')) {
                const openMatches = line.match(/<[a-zA-Z][a-zA-Z0-9]*/g);
                if (openMatches && openMatches.length > 0) {
                    const lastOpen = openMatches[openMatches.length - 1];
                    const lastOpenIdx = line.lastIndexOf(lastOpen);
                    if (lastOpenIdx >= 0) {
                        this.addError(lineIdx + 1, lastOpenIdx + lastOpen.length + 1, 'Missing closing > for tag', 'error', '>', { start: this.getLineStart(lineIdx) + line.length, end: this.getLineStart(lineIdx) + line.length });
                    }
                }
            }
        }
        const attrChecks = [
            { pattern: '<xsl:for-each', attr: 'select', msg: 'xsl:for-each missing select attribute' },
            { pattern: '<xsl:value-of', attr: 'select', msg: 'xsl:value-of missing select attribute' },
            { pattern: '<xsl:if', attr: 'test', msg: 'xsl:if missing test attribute' },
            { pattern: '<xsl:template', attr: 'match', altAttr: 'name', msg: 'xsl:template missing match or name attribute' },
            { pattern: '<xsl:variable', attr: 'name', msg: 'xsl:variable missing name attribute' },
            { pattern: '<xsl:param', attr: 'name', msg: 'xsl:param missing name attribute' },
        ];
        for (let lineIdx = 0; lineIdx < this.lines.length; lineIdx++) {
            const line = this.lines[lineIdx];
            for (const check of attrChecks) {
                if (line.includes(check.pattern)) {
                    const hasAttr = check.altAttr
                        ? line.includes(check.attr + '=') || line.includes(check.altAttr + '=')
                        : line.includes(check.attr + '=');
                    if (!hasAttr && !line.trim().endsWith('/>')) {
                        this.addError(lineIdx + 1, line.indexOf(check.pattern) + 1, check.msg);
                    }
                }
            }
        }
    }
}
exports.XslValidator = XslValidator;
exports.xslValidator = new XslValidator();
