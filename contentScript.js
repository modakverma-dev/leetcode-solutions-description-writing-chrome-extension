chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('📩 Got message in contentScript:', message);

    if (message.type === 'GET_CODE') {
      try {
        let code = '';
        const hiddenTextarea = document.querySelector('.CodeMirror textarea');
        if (hiddenTextarea) {
          code = hiddenTextarea.value;
        }

        if (!code || !code.trim()) {
          const cmLines = document.querySelectorAll(
            '.CodeMirror-code .CodeMirror-line'
          );
          if (cmLines.length > 0) {
            code = Array.from(cmLines)
              .map((line) => line.innerText)
              .join('\n');
          }
        }
        if (!code || !code.trim()) {
          const previewCode = document.querySelector('pre code');
          if (previewCode) {
            code = previewCode.innerText;
          }
        }

        if (code && code.trim()) {
          console.log('Extracted code from editor');
          sendResponse({ success: true, code });
        } else {
          console.warn('Could not find any code in DOM');
          sendResponse({ success: false, code: '' });
        }
      } catch (err) {
        console.error('Error extracting code:', err);
        sendResponse({
          success: false,
          error: 'Could not extract code.',
        });
      }
    }

    return true;
  });
