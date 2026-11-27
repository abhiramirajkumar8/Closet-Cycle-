import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function ItemDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(()=>{ api.get("/items").then(({data})=>setItem(data.find(x=>x._id===id)||null)).catch(()=>{}); },[id]);
  const request = async () => {
    if (!user) return navigate("/login");
    setBusy(true); setNotice("");
    try {
      await api.post("/requests", { itemId: id, action: item.type, message });
      setNotice("Your request has been sent! You can follow its status in Requests.");
    } catch(err) { setNotice(err.response?.data?.message || "Could not send request."); }
    finally { setBusy(false); }
  };
  if (!item) return <div className="content-page"><Link to="/" className="back-link"><ArrowLeft size={16}/> Back to marketplace</Link><div className="empty-state"><h3>Listing not found</h3><p>This item may have been removed or is no longer available.</p></div></div>;
  return <div className="content-page"><Link to="/" className="back-link"><ArrowLeft size={16}/> Back to marketplace</Link>
    <div className="detail-layout"><div className="detail-image"><img src={item.imageUrl || "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900"} alt={item.title}/></div>
      <div className="detail-info"><span className="eyebrow">{item.category} · {item.condition}</span><h1>{item.title}</h1><span className={`type-pill ${item.type.toLowerCase()}`}>{item.type}</span><div className="detail-price">{item.type==="Donate"?"Free":`₹${Number(item.price||0).toLocaleString("en-IN")}`} {item.type==="Rent"&&<small>/ day</small>}</div><p>{item.description || "A lovely pre-loved piece waiting for its next chapter."}</p><div className="detail-specs"><div><small>SIZE</small><b>{item.size}</b></div><div><small>CONDITION</small><b>{item.condition}</b></div><div><small>SELLER</small><b>{item.owner?.name || "Community member"}</b></div></div>
        {user && user.id===item.owner?._id ? <button className="btn btn-dark btn-wide" onClick={()=>navigate("/my-listings")}>Manage your listing</button> :
        <><label className="field-label">Message to the owner (optional)<textarea rows="3" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Hi! I'm interested in this item..."/></label><button className="btn btn-dark btn-wide" onClick={request} disabled={busy}>{busy?"Sending...":`${item.type} this item`} <ArrowUpRight size={17}/></button></>}
        {notice && <div className={notice.includes("sent")?"success-box":"error-box"}>{notice}</div>}
      </div>
    </div></div>;
}
