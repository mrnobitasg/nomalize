import { useState } from 'react';
import type { DepartmentId } from './types';
import { getDepartment } from './data/survey';
import { DepartmentSelector } from './components/DepartmentSelector';
import { SurveyForm } from './components/SurveyForm';
import { ThankYou } from './components/ThankYou';

type Screen =
  | { kind: 'select' }
  | { kind: 'form'; department: DepartmentId }
  | { kind: 'thanks'; responseId: string };

function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'select' });

  return (
    <div className="min-h-full">
      {screen.kind === 'select' && (
        <DepartmentSelector
          onSelect={(id) => setScreen({ kind: 'form', department: id })}
        />
      )}
      {screen.kind === 'form' && (() => {
        const dept = getDepartment(screen.department);
        if (!dept) {
          return (
            <div className="p-6 text-center text-bxf-muted">
              Nhóm không hợp lệ. <button onClick={() => setScreen({ kind: 'select' })}>Quay lại</button>
            </div>
          );
        }
        return (
          <SurveyForm
            department={dept}
            onBack={() => setScreen({ kind: 'select' })}
            onSubmitted={(responseId) => setScreen({ kind: 'thanks', responseId })}
          />
        );
      })()}
      {screen.kind === 'thanks' && (
        <ThankYou
          responseId={screen.responseId}
          onRestart={() => setScreen({ kind: 'select' })}
        />
      )}

      <footer className="border-t border-bxf-line bg-white/60 py-6 text-center text-xs text-bxf-muted">
        © {new Date().getFullYear()} Bà Xíu Food — Khảo sát Onboarding Vận hành
      </footer>
    </div>
  );
}

export default App;
