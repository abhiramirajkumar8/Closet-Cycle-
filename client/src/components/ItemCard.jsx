import { Link } from "react-router-dom";
import { MapPin, ArrowUpRight } from "lucide-react";

const fallback = "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900";
export default function ItemCard({ item, onAction }) {
  return <article className="item-card">
    <Link to={`/item/${item._id}`} className="item-image-wrap">
      <img src={item.imageUrl || fallback} alt={item.title} onError={(e) => { e.currentTarget.src = fallback; }} />
      <span className={`type-pill ${item.type.toLowerCase()}`}>{item.type}</span>
    </Link>
    <div className="item-info">
      <div className="item-meta"><span>{item.category}</span><span>{item.size || "One size"}</span></div>
      <Link to={`/item/${item._id}`} className="item-title">{item.title}</Link>
      <div className="item-bottom"><strong>{item.type === "Donate" ? "Free" : `₹${Number(item.price || 0).toLocaleString("en-IN")}${item.type === "Rent" ? " / day" : ""}`}</strong>
        <button className="round-arrow" title={`${item.type} this item`} onClick={() => onAction(item)}><ArrowUpRight size={18}/></button></div>
      <div className="seller"><MapPin size={13}/> Listed by {item.owner?.name || "ClosetCycle member"}</div>
    </div>
  </article>;
}
