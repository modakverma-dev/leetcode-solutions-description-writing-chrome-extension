chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const url = tabs[0].url;
  // Use && instead of ||
  if (
    !url.includes('leetcode.com/problems') ||
    !url.includes('post-solution')
  ) {
    document.body.innerHTML =
      '<p>This extension only works on LeetCode <b>post-solution</b> pages 🤡</p>';
    return;
  }
});

document.getElementById('generateBtn').addEventListener('click', async () => {
  const descriptionDiv = document.getElementById('description');
  descriptionDiv.textContent = '⏳ Extracting code...';

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    chrome.tabs.sendMessage(tab.id, { type: 'GET_CODE' }, async (response) => {
      if (!response || !response.success || !response.code?.trim()) {
        descriptionDiv.textContent = `⚠️ Could not extract code from the editor`;
        return;
      }

      const code = response.code;
      const format = `# Intuition
      <!-- Describe your first thoughts on how to solve this problem. -->
      # Title
      <!-- One liner catchy leetcode solution title(based on given CODE) -->

      # Intuition
      <!-- Describe your first thoughts on how to solve this problem. (around 20-30 words) -->

      # Approach
      <!-- Describe your approach to solving the problem. (around 60-80 words) (based on given CODE) -->
      
      # Complexity
      - Time complexity:
      <!-- Add your time complexity here, e.g. $$O(n)$$ (based on given CODE)-->
      
      - Space complexity:
      <!-- Add your space complexity here, e.g. $$O(n)$$ (based on given CODE)-->`;
      descriptionDiv.textContent = `⏳ Please wait!\nGenerating description...`;

      try {
        const apiRes = await fetch(
          'https://api.openai.com/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [
                {
                  role: 'system',
                  content: `You are an assistant that generates given LeetCode CODE&aposs description in following format: ${format}.\n Don't generate any extra content.\n If certain information is not available or facing problem in generating the description in given format Just respond with "Insufficient information", instead of producing undesirable results`,
                },
                {
                  role: 'user',
                  content: `Generate description for CODE in given format:\n\n${code}`,
                },
              ],
            }),
          }
        );

        const data = await apiRes.json();

        if (data.error) {
          descriptionDiv.textContent = `API Error: ${data.error.message}`;
          return;
        }

        const explanation = data.choices[0].message.content;
        descriptionDiv.textContent = explanation;
      } catch (err) {
        console.error(err);
        descriptionDiv.textContent = '👎🏻 Failed to generate description!';
      }
    });
  } catch (err) {
    console.error(err);
    descriptionDiv.textContent = '👎🏻 Something went wrong.';
  }
});

// Copy button logic
document.getElementById('copyBtn').addEventListener('click', () => {
  const descriptionDiv = document.getElementById('description');
  const text = descriptionDiv.textContent;

  if (!text || !text.trim()) {
    alert('⚠️ Nothing to copy!');
    return;
  }
  navigator.clipboard
    .writeText(text)
    .then(() => {
      const btn = document.getElementById('copyBtn');
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = 'Copy'), 1500);
    })
    .catch((err) => {
      console.error('Copy failed:', err);
    });
});
