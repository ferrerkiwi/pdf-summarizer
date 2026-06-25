'use client';

import { useState } from 'react';
import styles from './page.module.css';
import FileUpload from '@/components/FileUpload';
import SummaryResult from '@/components/SummaryResult';

export default function Home() {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setSummary(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to summarize the document');
      }

      const data = await response.json();
      setSummary(data.summary);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <h1 className={styles.title}>
          <span className="text-gradient">Unlock Insights</span> from any PDF
        </h1>
        <p className={styles.description}>
          Harness the power of AI to instantly digest and summarize your documents. 
          Upload a PDF and get the key takeaways in seconds.
        </p>
      </div>

      <div className={styles.content}>
        <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
        
        {error && (
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>{error}</p>
          </div>
        )}

        {summary && <SummaryResult summary={summary} />}
      </div>
    </main>
  );
}
