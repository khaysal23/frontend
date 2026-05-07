import "./LoadingState.css";

export default function LoadingState({ text = "Loading..." }) {
  return (
    <div className="loading-state">
      <div className="loader"></div>
      <p>{text}</p>
    </div>
  );
}