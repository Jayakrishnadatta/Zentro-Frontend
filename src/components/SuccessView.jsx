import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function SuccessView({ data, onReturn }) {
  return (
    <div className="success-container">
      <div className="success-icon-badge">
        <CheckCircle2 size={36} />
      </div>
      <h3>Access Granted</h3>
      <p>
        Welcome back, <strong>{data.firstName}</strong>!<br />
        You have successfully {data.action} to Zento. Your secure cloud terminal workspace is being provisioned.
      </p>
      <button className="success-btn" onClick={onReturn}>
        Return to Login
      </button>
    </div>
  );
}
