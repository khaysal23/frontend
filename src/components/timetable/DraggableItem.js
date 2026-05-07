import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function DraggableItem({ item, color, readOnly }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: item.id,
    disabled: readOnly, // 🔥 KEY LINE
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: color,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!readOnly ? attributes : {})}
      {...(!readOnly ? listeners : {})}
      className="card"
    >
      <strong>{item.course}</strong>
      <p>{item.room}</p>
    </div>
  );
}