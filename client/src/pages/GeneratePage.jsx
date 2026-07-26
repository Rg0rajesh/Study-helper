import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenerateForm from '../components/GenerateForm';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import { useGenerate } from '../hooks/useGenerate';

export default function GeneratePage({ onGenerated }) {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const { status, studySet, error, isSlow, run, retry, reset } = useGenerate();

  useEffect(() => {
    if (status === 'success' && studySet) {
      onGenerated(studySet);
      navigate('/study');
    }
  }, [status, studySet, onGenerated, navigate]);

  return (
    <div className="max-w-lg mx-auto px-5 sm:px-8 py-12 sm:py-16">
      {status === 'loading' && <LoadingState isSlow={isSlow} />}
      {status === 'error' && <ErrorState code={error?.code} onRetry={retry} onEdit={reset} />}
      {(status === 'idle') && (
        <GenerateForm text={text} onTextChange={setText} onSubmit={run} disabled={false} />
      )}
    </div>
  );
}
