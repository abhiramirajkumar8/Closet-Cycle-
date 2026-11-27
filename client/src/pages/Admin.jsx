import { useEffect, useState } from "react";
import { Users, Shirt, Clock3, ClipboardList, Check, X, Trash2, ShieldCheck } from "lucide-react";
import api from "../api";

export default function Admin() {
  const [summary,setSummary]=useState({users:0,items:0,pending:0,requests:0});
  const [items,setItems]=useState([]);
  const [users,setUsers]=useState([]);
  const [tab,setTab]=useState("listings");
  const [error,setError]=useState("");
  const load=async()=>{try{const [s,i,u]=await Promise.all([api.get("/admin/summary"),api.get("/admin/items"),api.get("/admin/users")]);setSummary(s.data);setItems(i.data);setUsers(u.data);}catch(e){setError(e.response?.data?.message||"Could not load admin dashboard.");}};
  useEffect(()=>{load();},[]);
  const status=async(id,value)=>{try{await api.patch(`/admin/items/${id}/status`,{status:value});await load();}catch(e){setError(e.response?.data?.message||"Could not update listing.");}};
  const remove=async(id)=>{if(!window.confirm("Permanently delete this listing?"))return;try{await api.delete(`/admin/items/${id}`);await load();}catch(e){setError(e.response?.data?.message||"Could not delete listing.");}};
  const role=async(id,value)=>{try{await api.patch(`/admin/users/${id}/role`,{role:value});await load();}catch(e){setError(e.response?.data?.message||"Could not update role.");}};
  return <div className="content-page admin-page"><div className="page-title-row"><div><span className="eyebrow">PLATFORM CONTROL CENTRE</span><h1>Admin dashboard</h1><p className="muted">Review the community, moderate listings and keep ClosetCycle running smoothly.</p></div><span className="admin-mark"><ShieldCheck/> ADMIN</span></div>
    {error&&<div className="error-box">{error}</div>}
    <div className="stats-grid"><div className="stat-card"><Users/><small>REGISTERED USERS</small><strong>{summary.users}</strong></div><div className="stat-card"><Shirt/><small>TOTAL LISTINGS</small><strong>{summary.items}</strong></div><div className="stat-card"><Clock3/><small>AWAITING REVIEW</small><strong>{summary.pending}</strong></div><div className="stat-card"><ClipboardList/><small>REQUESTS SENT</small><strong>{summary.requests}</strong></div></div>
    <div className="admin-tabs"><button className={tab==="listings"?"active":""} onClick={()=>setTab("listings")}>Manage listings</button><button className={tab==="users"?"active":""} onClick={()=>setTab("users")}>Manage users</button></div>
    {tab==="listings"?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>LISTING</th><th>OWNER</th><th>TYPE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(item=><tr key={item._id}><td><div className="table-item"><img src={item.imageUrl||"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200"} alt=""/><span><b>{item.title}</b><small>{item.category} · {item.size}</small></span></div></td><td>{item.owner?.name||"—"}</td><td>{item.type}</td><td><span className={`status-pill ${item.status}`}>{item.status}</span></td><td><div className="table-actions">{item.status!=="approved"&&<button title="Approve" onClick={()=>status(item._id,"approved")} className="icon-action approve"><Check size={16}/></button>}{item.status!=="rejected"&&<button title="Reject" onClick={()=>status(item._id,"rejected")} className="icon-action reject"><X size={16}/></button>}<button title="Delete" onClick={()=>remove(item._id)} className="icon-action reject"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!items.length&&<div className="empty-state">No listings have been submitted yet.</div>}</div>:
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>USER</th><th>EMAIL</th><th>JOINED</th><th>ROLE</th><th>ACTION</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td><b>{u.name}</b></td><td>{u.email}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td><td><span className={`status-pill ${u.role==="admin"?"approved":"pending"}`}>{u.role||"user"}</span></td><td>{u.role==="admin"?<button className="btn btn-outline btn-small" onClick={()=>role(u._id,"user")}>Make user</button>:<button className="btn btn-outline btn-small" onClick={()=>role(u._id,"admin")}>Make admin</button>}</td></tr>)}</tbody></table></div>}
  </div>;
}
