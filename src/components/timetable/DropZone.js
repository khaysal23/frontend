export default function DropZone({ id, children, conflict, capacity }) {
  return (
    <div
      className={`cell 
        ${conflict ? "conflict" : ""} 
        ${capacity ? "capacity" : ""}`}
      id={id}
    >
      {children}
    </div>
  );
}