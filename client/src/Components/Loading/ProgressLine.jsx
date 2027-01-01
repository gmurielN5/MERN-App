// A thin line at the top of the screen while something is saved or loaded in
// the background. It lies over the page, so nothing moves.
const ProgressLine = ({ loading }) =>
  loading ? (
    <div className="progress-line" role="progressbar" aria-label="Loading" />
  ) : null;

export default ProgressLine;
