/**
 * PrintProgressIndicator
 * Subtle editorial counter (e.g. 01 / 05) and tactile progress bar.
 */
const PrintProgressIndicator = ({ current, total, accentColor }) => {
  const curStr = String(current + 1).padStart(2, '0');
  const totStr = String(total).padStart(2, '0');
  const pct = total > 0 ? ((current + 1) / total) * 100 : 0;

  return (
    <div className="lullaby-progress" aria-label={`Print ${curStr} of ${totStr}`}>
      <div className="lullaby-progress__numbers">
        <span className="lullaby-progress__current">{curStr}</span>
        <span className="lullaby-progress__slash">/</span>
        <span className="lullaby-progress__total">{totStr}</span>
      </div>
      <div className="lullaby-progress__track" aria-hidden="true">
        <div
          className="lullaby-progress__fill"
          style={{ width: `${pct}%`, backgroundColor: accentColor || '#C98C92' }}
        />
      </div>
    </div>
  );
};

export default PrintProgressIndicator;
