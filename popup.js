let isRunning = false;
let shouldStop = false;

const output = document.getElementById('output');
const status = document.getElementById('status');

function updateStatus(text) {
  status.textContent = text;
}

function appendOutput(text) {
  output.value += text + '\n\n---\n\n';
  output.scrollTop = output.scrollHeight;
}

function randomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

document.getElementById('autoBtn').addEventListener('click', async () => {
  if (isRunning) return;
  
  isRunning = true;
  shouldStop = false;
  output.value = '';
  updateStatus('Starting auto scrape...');
  
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Mark the first card before starting
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: initializeScraping
  });
  
  await new Promise(resolve => setTimeout(resolve, randomDelay(1000, 2000)));
  
  for (let i = 0; i < 50; i++) {
    if (shouldStop) {
      updateStatus('Stopped by user');
      break;
    }
    
    updateStatus(`Processing card ${i + 1}/50`);
    
    try {
      // Scroll to card with human-like delay
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: scrollToCurrentCard
      });
      
      await new Promise(resolve => setTimeout(resolve, randomDelay(500, 1200)));
      
      // Click the current card
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: clickCurrentCard
      });
      
      // Random delay for page load (2-4 seconds)
      await new Promise(resolve => setTimeout(resolve, randomDelay(2000, 4000)));
      
      // Random scroll on detail page
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: humanScroll
      });
      
      await new Promise(resolve => setTimeout(resolve, randomDelay(800, 1500)));
      
      // Get detail page text
      const result = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: getDetailText
      });
      
      if (result[0].result) {
        appendOutput(`Card ${i + 1}:\n${result[0].result}`);
      }
      
      // Go back to list page
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: goBack
      });
      
      // Random delay after going back (2-4 seconds)
      await new Promise(resolve => setTimeout(resolve, randomDelay(2000, 4000)));
      
      // Move to next card
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: moveToNextCard
      });
      
      // Small pause before next iteration
      await new Promise(resolve => setTimeout(resolve, randomDelay(500, 1000)));
      
    } catch (error) {
      console.error('Error:', error);
      updateStatus(`Error on card ${i + 1}`);
    }
  }
  
  isRunning = false;
  updateStatus('Complete!');
});

document.getElementById('stopBtn').addEventListener('click', () => {
  shouldStop = true;
  updateStatus('Stopping...');
});

document.getElementById('nextBtn').addEventListener('click', () => {
  console.log('Next clicked');
});

document.getElementById('scrapeBtn').addEventListener('click', () => {
  console.log('Scrape clicked');
});

document.getElementById('prevBtn').addEventListener('click', () => {
  console.log('Previous clicked');
});

function findCards() {
  // Try multiple selectors to find property cards
  let cards = document.querySelectorAll('a[href*="/property/"]');
  if (cards.length === 0) {
    cards = document.querySelectorAll('[class*="PropertyCard"], [class*="property-card"], [class*="result-card"]');
  }
  if (cards.length === 0) {
    cards = document.querySelectorAll('[class*="card"]');
  }
  if (cards.length === 0) {
    cards = document.querySelectorAll('[class*="item"]');
  }
  return cards;
}

function initializeScraping() {
  sessionStorage.setItem('scrapeIndex', '0');
  const cards = findCards();
  if (cards.length > 0) {
    cards[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    return cards.length;
  }
  return 0;
}

function scrollToCurrentCard() {
  const index = parseInt(sessionStorage.getItem('scrapeIndex') || '0');
  const cards = findCards();
  if (cards[index]) {
    cards[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function clickCurrentCard() {
  const index = parseInt(sessionStorage.getItem('scrapeIndex') || '0');
  const cards = findCards();
  if (cards[index]) {
    cards[index].click();
    return true;
  }
  return false;
}

function humanScroll() {
  // Simulate human scrolling on detail page
  const scrollAmount = Math.floor(Math.random() * 300) + 200;
  window.scrollBy({
    top: scrollAmount,
    behavior: 'smooth'
  });
}

function moveToNextCard() {
  const currentIndex = parseInt(sessionStorage.getItem('scrapeIndex') || '0');
  const nextIndex = currentIndex + 1;
  sessionStorage.setItem('scrapeIndex', nextIndex.toString());
  
  const cards = findCards();
  if (cards[nextIndex]) {
    cards[nextIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
    return true;
  }
  return false;
}

function getDetailText() {
  return document.body.innerText;
}

function goBack() {
  window.history.back();
}
