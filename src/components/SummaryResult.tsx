'use client';

import React, { useState } from 'react';
import styles from './SummaryResult.module.css';

interface SummaryResultProps {
  summary: string;
}

export default function SummaryResult({ summary }: SummaryResultProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className={`${styles.resultContainer} glass-panel`}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <span className="text-gradient">Document Summary</span>
        </h2>
        <button 
          onClick={handleCopy} 
          className={`${styles.copyButton} ${copied ? styles.copied : ''}`}
          aria-label="Copy summary"
        >
          {copied ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
      
      <div className={styles.content}>
        {summary.split('\n').map((paragraph, index) => (
          paragraph.trim() ? <p key={index} className={styles.paragraph}>{paragraph}</p> : <br key={index} />
        ))}
      </div>
    </div>
  );
}
