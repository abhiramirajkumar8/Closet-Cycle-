import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, ImagePlus } from "lucide-react";
import api from "../api";

const blank = { title:"", description:"", category:"Women", type:"Buy", price:"", size:"M", condition:"Good", imageUrl:"" };
export default function MyListings() {
  const [items,setItems]=useState([]);
  const [form,setForm]=useState(blank);
  const [editing,setEditing]=useState(null);
  const [show,setShow]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const load=async()=>{try{const {data}=await api.get("/items/mine");setItems(data);}catch(e){setError(e.response?.data?.message||"Could not load your listings.");}};
  useEffect(()=>{load();},[]);
  const openNew=()=>{setEditing(null);setForm(blank);setShow(true);setError("");};
  const edit=(item)=>{setEditing(item._id);setForm({...blank,...item,price:item.price??""});setShow(true);setError("");};
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");setNotice("");try{if(editing)await api.put(`/items/${editing}`,form);else await api.post("/items",form);setShow(false);setNotice("Saved. Your listing is pending admin approval.");await load();}catch(err){setError(err.response?.data?.message||"Could not save listing.");}finally{setBusy(false);}};
  const remove=async(id)=>{if(!window.confirm("Delete this listing?"))return;try{await api.delete(`/items/${id}`);setItems(items.filter(x=>x._id!==id));}catch(e){setError(e.response?.data?.message||"Could not delete listing.");}};
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">YOUR PERSONAL RAIL</span><h1>My listings</h1><p className="muted">Manage the pieces you're sharing with the community.</p></div><button className="btn btn-dark" onClick={openNew}><Plus size={17}/> Add a listing</button></div>
    {notice&&<div className="success-box">{notice}</div>}{error&&!show&&<div className="error-box">{error}</div>}
    {show&&<div className="form-card"><div className="form-card-head"><div><span className="eyebrow">{editing?"UPDATE YOUR PIECE":"ADD TO THE COMMUNITY"}</span><h2>{editing?"Edit listing":"Create a listing"}</h2></div><button className="icon-button" onClick={()=>setShow(false)}><X/></button></div>
      <form onSubmit={submit} className="listing-form">
        <label>Item name<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Floral summer dress" required/></label>
        <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Women","Men","Kids","Accessories","Footwear","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Listing type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value,price:xPrice(e.target.value,form.price)})}><option>Buy</option><option>Rent</option><option>Donate</option></select></label>
        <label>Price (₹)<input type="number" min="0" value={form.type==="Donate"?0:form.price} disabled={form.type==="Donate"} onChange={e=>setForm({...form,price:e.target.value})} placeholder="500"/></label>
        <label>Size<input value={form.size} onChange={e=>setForm({...form,size:e.target.value})} placeholder="S, M, L..."/></label>
        <label>Condition<select value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}>{["New","Like New","Good","Fair"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="full-field">Image URL<input value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})} placeholder="https://..."/></label>
        <label className="full-field">Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Tell people a little about this item..."/></label>
        {error&&<div className="error-box full-field">{error}</div>}
        <div className="full-field form-actions"><button type="button" className="btn btn-outline" onClick={()=>setShow(false)}>Cancel</button><button className="btn btn-dark" disabled={busy}>{busy?"Saving...":editing?"Save changes":"Submit listing"}</button></div>
      </form>
    </div>}
    {items.length?<div className="my-list-grid">{items.map(item=><div className="my-list-card" key={item._id}><img src={item.imageUrl||"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600"} alt={item.title}/><div className="my-list-info"><div className="my-list-top"><span className={`status-pill ${item.status}`}>{item.status}</span><span className="muted">{item.type}</span></div><h3>{item.title}</h3><p>{item.type==="Donate"?"Free":`₹${item.price}`}</p><div className="my-list-actions"><button className="btn btn-outline btn-small" onClick={()=>edit(item)}><Pencil size={14}/> Edit</button><button className="btn btn-danger btn-small" onClick={()=>remove(item._id)}><Trash2 size={14}/> Delete</button></div></div></div>)}</div>:!show&&<div className="empty-state"><ImagePlus size={34}/><h3>Your rail is waiting</h3><p>Add your first piece and give it a new story.</p><button className="btn btn-dark" onClick={openNew}>Add your first listing</button></div>}
  </div>;
}
function xPrice(type,price){return type==="Donate"?0:price;}
