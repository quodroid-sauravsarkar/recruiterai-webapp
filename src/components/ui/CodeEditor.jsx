import { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';

/**
 * CodeEditor - A modern code editor component with 2025 best practices
 *
 * Features:
 * - Syntax highlighting (JavaScript, TypeScript, Python)
 * - Line numbers
 * - Tab key support (insert tabs, not change focus)
 * - Auto-indentation on Enter
 * - Bracket auto-closing
 * - Dark/light mode support
 * - Copy to clipboard
 * - Undo/Redo support (native)
 */

const CodeEditor = ({
  value = '',
  onChange,
  language = 'javascript',
  filename = 'code.js',
  readOnly = false,
  minHeight = 300,
  maxHeight = 600,
  showLineNumbers = true,
  showFilename = true,
  onCopy,
  onDownload,
}) => {
  const appContext = useApp();
  const theme = appContext?.theme || 'light';
  const [code, setCode] = useState(value);
  const [highlightedCode, setHighlightedCode] = useState('');
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const lineNumbersRef = useRef(null);

  // Sync external value changes
  useEffect(() => {
    setCode(value);
  }, [value]);

  // Bracket pairs for auto-closing
  const bracketPairs = {
    '(': ')',
    '[': ']',
    '{': '}',
    '"': '"',
    "'": "'",
    '`': '`',
  };

  // Language-specific keywords
  const getKeywords = (lang) => {
    const keywords = {
      javascript: ['import', 'export', 'from', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'default', 'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends', 'constructor', 'this', 'super', 'static', 'get', 'set', 'async', 'await', 'yield', 'of', 'in', 'typeof', 'instanceof', 'void', 'delete', 'true', 'false', 'null', 'undefined', 'NaN', 'Infinity'],
      typescript: ['import', 'export', 'from', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'default', 'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends', 'constructor', 'this', 'super', 'static', 'get', 'set', 'async', 'await', 'yield', 'of', 'in', 'typeof', 'instanceof', 'void', 'delete', 'true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'type', 'interface', 'enum', 'namespace', 'module', 'declare', 'as', 'is', 'keyof', 'readonly', 'private', 'protected', 'public', 'abstract', 'implements'],
      python: ['import', 'from', 'as', 'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue', 'pass', 'try', 'except', 'finally', 'raise', 'with', 'as', 'lambda', 'yield', 'global', 'nonlocal', 'assert', 'del', 'in', 'is', 'not', 'and', 'or', 'True', 'False', 'None', 'self', 'async', 'await'],
    };
    return keywords[lang] || keywords.javascript;
  };

  // Built-in functions/methods for highlighting
  const getBuiltins = (lang) => {
    const builtins = {
      javascript: ['console', 'log', 'error', 'warn', 'info', 'debug', 'trace', 'table', 'clear', 'count', 'group', 'groupEnd', 'time', 'timeEnd', 'assert', 'dir', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'encodeURI', 'decodeURI', 'encodeURIComponent', 'decodeURIComponent', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'fetch', 'Promise', 'Array', 'Object', 'String', 'Number', 'Boolean', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Symbol', 'JSON', 'Math', 'Date', 'RegExp', 'Error', 'document', 'window', 'navigator', 'localStorage', 'sessionStorage'],
      typescript: ['console', 'log', 'error', 'warn', 'info', 'debug', 'trace', 'table', 'clear', 'count', 'group', 'groupEnd', 'time', 'timeEnd', 'assert', 'dir', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'fetch', 'Promise', 'Array', 'Object', 'String', 'Number', 'Boolean', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Symbol', 'JSON', 'Math', 'Date', 'RegExp', 'Error', 'Partial', 'Required', 'Readonly', 'Record', 'Pick', 'Omit', 'Exclude', 'Extract', 'NonNullable', 'ReturnType', 'Parameters', 'InstanceType'],
      python: ['print', 'len', 'range', 'str', 'int', 'float', 'bool', 'list', 'dict', 'tuple', 'set', 'frozenset', 'type', 'isinstance', 'issubclass', 'hasattr', 'getattr', 'setattr', 'delattr', 'callable', 'iter', 'next', 'enumerate', 'zip', 'map', 'filter', 'reduce', 'sorted', 'reversed', 'min', 'max', 'sum', 'abs', 'round', 'pow', 'divmod', 'hex', 'oct', 'bin', 'ord', 'chr', 'open', 'input', 'format', 'repr', 'id', 'hash', 'dir', 'vars', 'locals', 'globals', 'exec', 'eval', 'compile', '__init__', '__str__', '__repr__', '__name__', '__main__'],
    };
    return builtins[lang] || builtins.javascript;
  };

  // Syntax highlighting function
  const highlightSyntax = useCallback((text, lang) => {
    if (!text) return '';

    // Escape HTML
    let escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Use token-based replacement to avoid nested replacements
    const tokens = [];
    let tokenIndex = 0;

    const tokenize = (match, className) => {
      const token = `\x00${tokenIndex++}\x00`;
      tokens.push({ token, html: `<span class="ce-${className}">${match}</span>` });
      return token;
    };

    // Order matters: comments first, then strings, then others

    // Comments
    if (lang === 'python') {
      escaped = escaped.replace(/(#.*$)/gm, m => tokenize(m, 'comment'));
      escaped = escaped.replace(/('''[\s\S]*?'''|"""[\s\S]*?""")/g, m => tokenize(m, 'string'));
    } else {
      escaped = escaped.replace(/(\/\/.*$)/gm, m => tokenize(m, 'comment'));
      escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, m => tokenize(m, 'comment'));
    }

    // Strings (single, double, template literals)
    escaped = escaped.replace(/('(?:[^'\\]|\\.)*')/g, m => tokenize(m, 'string'));
    escaped = escaped.replace(/("(?:[^"\\]|\\.)*")/g, m => tokenize(m, 'string'));
    if (lang !== 'python') {
      escaped = escaped.replace(/(`(?:[^`\\]|\\.)*`)/g, m => tokenize(m, 'string'));
    }

    // Decorators (Python) or JSX attributes
    if (lang === 'python') {
      escaped = escaped.replace(/(@\w+)/g, m => tokenize(m, 'decorator'));
    }

    // Keywords
    const keywords = getKeywords(lang);
    keywords.forEach(kw => {
      const regex = new RegExp(`\\b(${kw})\\b`, 'g');
      escaped = escaped.replace(regex, (m, p1, offset) => {
        // Don't replace inside tokens
        const before = escaped.substring(0, offset);
        if ((before.match(/\x00/g) || []).length % 2 !== 0) return m;
        return tokenize(m, 'keyword');
      });
    });

    // Built-in functions
    const builtins = getBuiltins(lang);
    builtins.forEach(fn => {
      const regex = new RegExp(`\\b(${fn})\\b`, 'g');
      escaped = escaped.replace(regex, (m, p1, offset) => {
        const before = escaped.substring(0, offset);
        if ((before.match(/\x00/g) || []).length % 2 !== 0) return m;
        return tokenize(m, 'builtin');
      });
    });

    // Function definitions and calls
    escaped = escaped.replace(/\b([a-zA-Z_]\w*)\s*(?=\()/g, (m, p1, offset) => {
      const before = escaped.substring(0, offset);
      if ((before.match(/\x00/g) || []).length % 2 !== 0) return m;
      // Check if already tokenized
      if (tokens.some(t => t.html.includes(p1))) return m;
      return tokenize(p1, 'function');
    });

    // Numbers
    escaped = escaped.replace(/\b(\d+\.?\d*([eE][+-]?\d+)?)\b/g, (m, p1, p2, offset) => {
      const before = escaped.substring(0, offset);
      if ((before.match(/\x00/g) || []).length % 2 !== 0) return m;
      return tokenize(m, 'number');
    });

    // Operators
    escaped = escaped.replace(/([+\-*/%=!<>&|^~?:]+)/g, (m, p1, offset) => {
      const before = escaped.substring(0, offset);
      if ((before.match(/\x00/g) || []).length % 2 !== 0) return m;
      return tokenize(m, 'operator');
    });

    // Replace tokens with HTML
    tokens.forEach(({ token, html }) => {
      escaped = escaped.replace(token, html);
    });

    return escaped;
  }, []);

  // Update highlighted code when code or language changes
  useEffect(() => {
    try {
      const highlighted = highlightSyntax(code, language);
      setHighlightedCode(highlighted);
    } catch (err) {
      console.error('Syntax highlighting error:', err);
      // Fallback to plain text with HTML escaping
      setHighlightedCode(code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
    }
  }, [code, language, highlightSyntax]);

  // Sync scroll between textarea and pre
  const handleScroll = () => {
    if (preRef.current && textareaRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
    if (lineNumbersRef.current && textareaRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Handle code changes
  const handleChange = (e) => {
    const newCode = e.target.value;
    setCode(newCode);
    onChange?.(newCode);
  };

  // Handle key events for special behaviors
  const handleKeyDown = (e) => {
    if (readOnly) return;

    const textarea = textareaRef.current;
    const { selectionStart, selectionEnd, value } = textarea;

    // Tab key - insert tab instead of changing focus
    if (e.key === 'Tab') {
      e.preventDefault();
      const tabChar = '  '; // 2 spaces

      if (e.shiftKey) {
        // Shift+Tab: outdent
        const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
        const lineContent = value.substring(lineStart, selectionStart);
        if (lineContent.startsWith(tabChar)) {
          const newValue = value.substring(0, lineStart) + value.substring(lineStart + tabChar.length);
          setCode(newValue);
          onChange?.(newValue);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = selectionStart - tabChar.length;
          }, 0);
        }
      } else {
        // Tab: insert spaces
        const newValue = value.substring(0, selectionStart) + tabChar + value.substring(selectionEnd);
        setCode(newValue);
        onChange?.(newValue);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = selectionStart + tabChar.length;
        }, 0);
      }
      return;
    }

    // Enter key - auto-indent
    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
      const lineContent = value.substring(lineStart, selectionStart);
      const indent = lineContent.match(/^\s*/)[0];

      // Add extra indent after { or :
      const lastChar = value[selectionStart - 1];
      const extraIndent = (lastChar === '{' || lastChar === ':' || lastChar === '(') ? '  ' : '';

      const newValue = value.substring(0, selectionStart) + '\n' + indent + extraIndent + value.substring(selectionEnd);
      setCode(newValue);
      onChange?.(newValue);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 1 + indent.length + extraIndent.length;
      }, 0);
      return;
    }

    // Auto-close brackets
    if (bracketPairs[e.key] && selectionStart === selectionEnd) {
      e.preventDefault();
      const closingChar = bracketPairs[e.key];
      const newValue = value.substring(0, selectionStart) + e.key + closingChar + value.substring(selectionEnd);
      setCode(newValue);
      onChange?.(newValue);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 1;
      }, 0);
      return;
    }

    // Skip closing bracket if already there
    if (Object.values(bracketPairs).includes(e.key)) {
      if (value[selectionStart] === e.key) {
        e.preventDefault();
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = selectionStart + 1;
        }, 0);
        return;
      }
    }

    // Backspace - delete both brackets if empty pair
    if (e.key === 'Backspace' && selectionStart === selectionEnd && selectionStart > 0) {
      const charBefore = value[selectionStart - 1];
      const charAfter = value[selectionStart];
      if (bracketPairs[charBefore] === charAfter) {
        e.preventDefault();
        const newValue = value.substring(0, selectionStart - 1) + value.substring(selectionStart + 1);
        setCode(newValue);
        onChange?.(newValue);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = selectionStart - 1;
        }, 0);
        return;
      }
    }
  };

  // Copy code to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      onCopy?.();
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Download code as file
  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onDownload?.();
  };

  // Calculate line numbers
  const lineCount = code.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  // Determine language display name
  const getLanguageDisplay = (lang) => {
    const names = {
      javascript: 'JavaScript',
      typescript: 'TypeScript',
      python: 'Python',
      jsx: 'JSX',
      tsx: 'TSX',
    };
    return names[lang] || lang;
  };

  const isDark = theme === 'dark';

  return (
    <div className={`code-editor ${isDark ? 'ce-dark' : 'ce-light'} ${readOnly ? 'ce-readonly' : 'ce-editable'}`}>
      {/* Editor Header */}
      {showFilename && (
        <div className="ce-header">
          <div className="ce-file-info">
            <span className="ce-filename">{filename}</span>
            <span className="ce-language">{getLanguageDisplay(language)}</span>
          </div>
          <div className="ce-actions">
            <button
              className="ce-action-btn"
              onClick={handleCopy}
              title="Copy code (Ctrl+C)"
            >
              <span className="material-symbols-sharp">content_copy</span>
            </button>
            <button
              className="ce-action-btn"
              onClick={handleDownload}
              title="Download file"
            >
              <span className="material-symbols-sharp">download</span>
            </button>
          </div>
        </div>
      )}

      {/* Editor Body */}
      <div
        className="ce-body"
        style={{ minHeight, maxHeight }}
      >
        {/* Line Numbers */}
        {showLineNumbers && (
          <div className="ce-line-numbers" ref={lineNumbersRef}>
            {lineNumbers.map(num => (
              <div key={num} className="ce-line-number">{num}</div>
            ))}
          </div>
        )}

        {/* Code Area */}
        <div className="ce-code-area">
          {/* Syntax Highlighted Layer (background) */}
          <pre className="ce-highlight" ref={preRef}>
            <code dangerouslySetInnerHTML={{ __html: highlightedCode + '\n' }} />
          </pre>

          {/* Editable Textarea Layer (foreground, transparent) */}
          <textarea
            ref={textareaRef}
            className="ce-textarea"
            value={code}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            readOnly={readOnly}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            data-gramm="false"
            placeholder={readOnly ? '' : 'Start typing your code...'}
          />
        </div>
      </div>

      {/* Editor Footer */}
      <div className="ce-footer">
        <span className="ce-stats">
          {lineCount} lines | {code.length} chars
        </span>
        {readOnly ? (
          <span className="ce-readonly-badge">
            <span className="material-symbols-sharp">lock</span>
            Read Only
          </span>
        ) : (
          <span className="ce-editable-badge">
            <span className="material-symbols-sharp">edit</span>
            Editable
          </span>
        )}
        {!readOnly && (
          <span className="ce-hints">
            Tab to indent | Enter for new line with auto-indent
          </span>
        )}
      </div>
    </div>
  );
};

export default CodeEditor;
