"use client";
import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Tajawal:wght@400;500;700&display=swap');

  :root {
    /* Primary Colors */
    --primary: #f67e09;
    --primary-dark: #d96d08;
    --primary-light: #ff9933;
    --primary-lighter: #ffb366;
    
    /* Dark Colors */
    --black: #000000;
    --dark-gray: #1a1a1a;
    --medium-gray: #333333;
    --gray: #666666;
    --light-gray: #999999;
    
    /* Background Colors */
    --bg-dark: #0a0a0a;
    --bg-card: #1a1a1a;
    --bg-hover: #252525;
    
    /* Status Colors */
    --success: #10b981;
    --warning: #fbbf24;
    --danger: #ef4444;
    --danger-light: #fee2e2;
    --info: #3b82f6;
    
    /* Text Colors */
    --text-primary: #ffffff;
    --text-secondary: #cccccc;
    --text-muted: #999999;
    --text-dark: #000000;
    
    /* Border Colors */
    --border: #333333;
    --border-light: #404040;
    --border-active: #f67e09;
    
    /* Overlay Colors */
    --overlay: rgba(0, 0, 0, 0.7);
    --overlay-light: rgba(0, 0, 0, 0.5);
    
    /* White shades */
    --white: #ffffff;
    --off-white: #f5f5f5;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Cairo', 'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background-color: var(--bg-dark);
    color: var(--text-primary);
    direction: rtl;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, h4, h5, h6 {
    font-weight: 700;
    line-height: 1.2;
    color: var(--text-primary);
  }

  button {
    cursor: pointer;
    font-family: inherit;
    border: none;
    outline: none;
    transition: all 0.3s ease;
  }

  input, select, textarea {
    font-family: inherit;
    outline: none;
    transition: all 0.3s ease;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--bg-dark);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--primary);
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--primary-dark);
  }
`;

export default GlobalStyles;
