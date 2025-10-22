interface Props {
  visible: boolean;
  timecode: number;
  lastCue: string | null;
  onResync: () => void;
  version: string;
}

const formatTime = (time: number): string => time.toFixed(2).padStart(5, '0');

const DebugOverlay = ({ visible, timecode, lastCue, onResync, version }: Props) => {
  if (!visible) return null;

  return (
    <div className="debug-overlay">
      <div>Version: {version}</div>
      <div>Timecode: {formatTime(timecode)}s</div>
      <div>Dernière action: {lastCue ?? '—'}</div>
      <button type="button" onClick={onResync}>
        Resynchroniser
      </button>
    </div>
  );
};

export default DebugOverlay;
